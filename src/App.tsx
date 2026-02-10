import "./App.css";
import { useEffect, useState } from "react";
import MessageFooter from "./Components/MessageFooter";
import { Chat, Message, MessageHistory } from "./config/index";
import SideBar from "./Components/SideBar";
import { loadFromStorage, saveToStorage } from "./utils/storage";
import { sendChatRequest } from "./api/chat";
import { generateChatTitle } from "./api/chat";
import { useRef } from "react";
import MarkdownRenderer from "./Components/MarkdownRenderer";
// 防抖处理：延迟 500ms 再保存，避免高频写入
import { debounce } from "lodash";
import { useCallback } from "react";

function App() {
  const [Chats, setChats] = useState<Chat[]>(() => {
    const savedData = loadFromStorage();
    return savedData?.Chats || [{ id: 1, title: "新对话" }];
  });
  const [activeId, setActiveId] = useState<number>(() => {
    const savedData = loadFromStorage();
    return savedData?.activeId || 1;
  });
  const [allMessages, setallMessages] = useState<MessageHistory>(() => {
    const savedData = loadFromStorage();
    return savedData?.allMessages || {};
  });
  const [inputValue, setInputValue] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const [editingTitleId, setEditingTitleId] = useState<number | null>(null); // 正在编辑的对话ID
  const [editingTitleValue, setEditingTitleValue] = useState<string>(""); // 编辑中的标题内容
  const editInputRef = useRef<HTMLInputElement>(null);

  // 新增：开启标题编辑
  const handleStartEditTitle = (chat: Chat) => {
    setEditingTitleId(chat.id);
    setEditingTitleValue(chat.title); // 初始化输入框值为原标题
  };

  // 新增：保存修改后的标题
  const handleSaveEditTitle = () => {
    if (!editingTitleId || !editingTitleValue.trim()) return;
    const newTitle =
      editingTitleValue.trim() ||
      Chats.find((c) => c.id === editingTitleId)?.title ||
      `Chat ${editingTitleId}`;
    // 更新对话标题
    setChats((prev) =>
      prev.map((chat) =>
        chat.id === editingTitleId ? { ...chat, title: newTitle } : chat,
      ),
    );

    // 退出编辑模式
    setEditingTitleId(null);
    setEditingTitleValue("");
  };

  // 新增：取消标题编辑
  const handleCancelEditTitle = () => {
    setEditingTitleId(null);
    setEditingTitleValue("");
  };
  // 核心优化：点击外部区域自动保存修改
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      // 编辑状态且点击不在输入框内
      if (
        editingTitleId &&
        editInputRef.current &&
        !editInputRef.current.contains(e.target as Node)
      ) {
        handleSaveEditTitle(); // 点击外部直接保存（而非取消）
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [editingTitleId, editingTitleValue]); // 依赖编辑状态和输入值

  // 封装防抖的保存函数（用 useCallback 缓存，避免每次渲染重建）
  const debouncedSave = useCallback(
    debounce((data) => saveToStorage(data), 500), // 延迟500ms执行
    [],
  );

  // 替换原有 useEffect，使用防抖保存
  useEffect(() => {
    const dataToSave = { Chats, allMessages, activeId };
    debouncedSave(dataToSave);

    // 组件卸载时清空定时器，避免内存泄漏
    return () => {
      if (debouncedSave.cancel) {
        debouncedSave.cancel(); // 若防抖函数支持取消，可在这里调用
      }
    };
  }, [Chats, allMessages, activeId, debouncedSave]);

  const handleSendMessage = async (content: string) => {
    if (!content.trim() || isLoading) return;
    const newUserMessage: Message = {
      id: Date.now(),
      role: "user",
      content,
    };
    const isFirstMessage = !(
      allMessages[activeId] && allMessages[activeId].length
    );
    setallMessages((prev) => {
      const updatedMessages: Message[] = prev[activeId]
        ? [...prev[activeId], newUserMessage]
        : [newUserMessage];
      return {
        ...prev,
        [activeId]: updatedMessages,
      };
    });
    setInputValue("");
    setIsLoading(true);
    try {
      // 2. 准备发送给 API 的消息
      //useState异步更新，所以这里直接使用 currentMessages 可能还没有包含 newUserMessage，
      // 因此我们手动合并一下
      // 正确写法
      const messagesToSend = [...(allMessages[activeId] || []), newUserMessage];
      // 或者更严谨：先更新状态，再在useEffect中处理API调用（推荐）

      // 3. 转换格式：去掉 id 字段
      const apiMessages = messagesToSend.map(({ id, ...rest }) => rest);

      console.log("准备发送到 API 的消息:", apiMessages);
      console.log("正在调用 DeepSeek API...");

      // 4. 调用真实 API
      const response = await sendChatRequest(apiMessages);
      console.log("API 响应成功:", response);

      // 5. 添加 AI 回复
      const newAiMessage: Message = {
        id: Date.now() + 1,
        role: "assistant",
        content: response.choices[0].message.content,
      };

      setallMessages((prev) => {
        const currentMessages = prev[activeId] || [];
        const updatedMessages = [...currentMessages, newAiMessage];
        return {
          ...prev,
          [activeId]: updatedMessages,
        };
      });
      if (isFirstMessage) {
        // 生成标题（可并行调用，不阻塞主回复）
        const newTitle = await generateChatTitle(content);
        setChats((prev) =>
          prev.map((chat) =>
            chat.id === activeId ? { ...chat, title: newTitle } : chat,
          ),
        );
      }
    } catch (error) {
      console.error("API 调用失败:", error);

      // 6. 错误处理：添加错误提示消息
      const errorMessage: Message = {
        id: Date.now() + 1,
        role: "assistant",
        content: `抱歉，请求失败: ${(error as Error).message}`,
      };

      setallMessages((prev) => {
        const currentMessages = prev[activeId] || [];
        const updatedMessages = [...currentMessages, errorMessage];
        return {
          ...prev,
          [activeId]: updatedMessages,
        };
      });
    } finally {
      setIsLoading(false);
    }
  };
  const handleAddChat = () => {
    const newId = Date.now();
    const newChat: Chat = { id: newId, title: `新对话` };
    setChats((prev) => [...prev, newChat]);
    setallMessages((prev) => ({ ...prev, [newId]: [] }));
    setActiveId(newId);
  };
  const handleDeleteChat = (id: number) => {
    // 1. 如果只剩一个对话，不允许删除（可选逻辑，保护用户体验）
    if (Chats.length <= 1) {
      alert("至少保留一个对话");
      return;
    }

    // 2. 更新对话列表
    const updatedChats = Chats.filter((chat) => chat.id !== id);
    setChats(updatedChats);

    // 3. 删除对应的消息历史
    setallMessages((prev) => {
      const newHistory = { ...prev };
      delete newHistory[id];
      return newHistory;
    });

    // 4. 处理“删除了当前对话”的情况
    if (activeId === id) {
      // 自动切到列表的第一项
      setActiveId(updatedChats[0].id);
    }
  };
  const handleClearAllChats = () => {
    // 确认提示
    if (window.confirm("确定要清空所有对话吗？此操作不可恢复。")) {
      // 重置到初始状态
      const defaultChat = { id: Date.now(), title: "新对话" };
      setChats([defaultChat]);
      setallMessages({ [defaultChat.id]: [] });
      setActiveId(defaultChat.id);
      // 也可以选择完全清空本地存储
      // localStorage.removeItem(STORAGE_KEY);
    }
  };
  return (
    // 最外层：flex 布局，h-screen 确保占满整个浏览器高度，w-full 占满宽度
    <div className="flex h-screen w-full bg-gray-50 overflow-hidden">
      {/* 1. 左侧边栏零件 */}
      <SideBar
        chats={Chats}
        activeId={activeId}
        onSelectChat={setActiveId}
        onAddChat={handleAddChat}
        onDeleteChat={handleDeleteChat}
        onClearAllChats={handleClearAllChats}
        editingTitleId={editingTitleId}
        editingTitleValue={editingTitleValue}
        onStartEditTitle={handleStartEditTitle}
        onSaveEditTitle={handleSaveEditTitle}
        onCancelEditTitle={handleCancelEditTitle}
        setEditingTitleValue={setEditingTitleValue}
        editInputRef={editInputRef} // 传递输入框 ref
      />

      {/* 2. 右侧主聊天区：flex-1 会占据侧边栏剩下的所有空间 */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* 顶部状态栏：显示当前对话的名字 */}
        <header className="h-16 flex items-center px-6 border-b bg-white shadow-sm z-10">
          <h2 className="text-lg font-bold text-gray-800 truncate max-w-md">
            {Chats.find((c) => c.id === activeId)?.title || "未选择对话"}
          </h2>
        </header>

        {/* 中间消息列表：overflow-y-auto 确保内容多了可以滚动 */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 bg-gray-50">
          {/* 这里的 allMessages[activeId] || [] 是为了防止 ID 找不到时报错 */}
          {(allMessages[activeId] || []).map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {/* 消息气泡样式 */}
              <div
                className={`max-w-[85%] md:max-w-[70%] p-3 px-4 rounded-2xl shadow-sm text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-blue-600 text-white rounded-tr-none"
                    : "bg-white border border-gray-200 text-gray-800 rounded-tl-none"
                }`}
              >
                {msg.role === "user" ? (
                  <span>{msg.content}</span>
                ) : (
                  <MarkdownRenderer content={msg.content} />
                )}
              </div>
            </div>
          ))}

          {/* AI 思考时的占位状态 */}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white border border-gray-200 p-3 rounded-2xl rounded-tl-none shadow-sm">
                <div className="flex space-x-2">
                  <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce [animation-delay:-.3s]"></div>
                  <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce [animation-delay:-.5s]"></div>
                </div>
              </div>
            </div>
          )}
        </main>

        {/* 3. 底部输入框零件 */}
        <div className="bg-white border-t">
          <MessageFooter
            inputValue={inputValue}
            onInputValue={setInputValue}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
          />
        </div>
      </div>
    </div>
  );
}

export default App;
