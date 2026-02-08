import React from "react";
import { Chat } from "../config/index";

interface Props {
  chats: Chat[];
  activeId: number;
  onSelectChat: (id: number) => void;
  onAddChat: () => void;
  onDeleteChat: (id: number) => void; // 确认这个 Prop 已在接口定义
  onClearAllChats: () => void;
  editingTitleId: number | null;
  editingTitleValue: string;
  onStartEditTitle: (chat: Chat) => void;
  onSaveEditTitle: () => void;
  onCancelEditTitle: () => void;
  setEditingTitleValue: (val: string) => void;
  editInputRef: React.RefObject<HTMLInputElement | null>; // 新增输入框 ref 的 Prop
}

const SideBar: React.FC<Props> = ({
  chats,
  activeId,
  onSelectChat,
  onAddChat,
  onDeleteChat,
  onClearAllChats,
  editingTitleId,
  editingTitleValue,
  onStartEditTitle,
  onSaveEditTitle,
  onCancelEditTitle,
  setEditingTitleValue,
  editInputRef,
}) => {
  return (
    <div className="w-64 h-full bg-gray-900 text-white flex flex-col">
      <header className="p-4">
        <button
          onClick={onAddChat}
          className="w-full py-2 px-4 border border-gray-600 rounded-lg hover:bg-gray-800 transition-colors flex items-center justify-center gap-2 mb-4"
        >
          <span className="text-xl">+</span> 新建对话
        </button>
        {chats.length > 1 && (
          <div className="relative group">
            <button
              onClick={onClearAllChats}
              className="w-full py-2.5 px-4 bg-gray-800/40 hover:bg-red-900/20 backdrop-blur-sm rounded-xl transition-all flex items-center justify-center gap-2 border border-gray-700/50 hover:border-red-700/50 text-gray-400 hover:text-red-300 shadow-md hover:shadow-red-900/20"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                className="w-4 h-4"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
              <span className="text-sm">清空所有对话</span>
            </button>
          </div>
        )}
      </header>
      <main className="flex-1 overflow-y-auto px-2 space-y-1">
        {chats.map((chat) => (
          <div
            key={chat.id}
            onClick={() => onSelectChat(chat.id)}
            className={`group p-3 rounded-lg cursor-pointer transition-colors flex justify-between items-center ${
              activeId === chat.id
                ? "bg-blue-600 text-white"
                : "hover:bg-gray-800 text-gray-400 hover:text-white"
            }`}
          >
            {/* 核心修改：动态渲染标题（编辑模式/查看模式） */}
            {editingTitleId === chat.id ? (
              // 编辑模式：输入框
              <div className="flex-1 pr-2">
                <input
                  type="text"
                  value={editingTitleValue}
                  ref={editInputRef} // 绑定 ref
                  onChange={(e) => setEditingTitleValue(e.target.value)}
                  onBlur={onSaveEditTitle} // 失焦时也保存
                  className="w-full bg-gray-800 border border-blue-500 rounded-md px-2 py-1 text-sm outline-none"
                  placeholder="请输入标题"
                />
              </div>
            ) : (
              // 查看模式：静态文本（双击触发编辑）
              <div
                className="truncate text-sm font-medium pr-2"
                onDoubleClick={(e) => {
                  e.stopPropagation(); // 阻止触发对话选择
                  onStartEditTitle(chat); // 开启编辑
                }}
                title="双击修改标题"
              >
                {chat.title}
              </div>
            )}

            {/* 操作按钮组：删除/保存/取消 */}
            <div className="flex gap-1">
              {/* 编辑模式：显示保存/取消按钮 */}
              {editingTitleId === chat.id ? (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSaveEditTitle();
                    }}
                    className="p-1 hover:text-green-400 transition-colors"
                    title="保存标题"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      className="w-4 h-4"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onCancelEditTitle();
                    }}
                    className="p-1 hover:text-yellow-400 transition-colors"
                    title="取消编辑"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      className="w-4 h-4"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </>
              ) : (
                // 查看模式：显示删除按钮
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteChat(chat.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 transition-opacity"
                  title="删除对话"
                >
                  {/* 保留原有删除按钮的svg代码 ... */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    className="w-4 h-4"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                  </svg>
                </button>
              )}
            </div>
          </div>
        ))}
      </main>

      <div className="p-4 border-t border-gray-800 text-xs text-gray-500">
        DeepSeek TS 2.0 版
      </div>
    </div>
  );
};
export default SideBar;
