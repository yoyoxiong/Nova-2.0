// src/api/chat.ts
import axiosInstance from "./axiosInstance";
import { API_CONFIG } from "../config/api";
import type { ChatRequest, ChatResponse } from "../config/index";
import { APIMessage } from "../config/index";
/**
 * 发送聊天消息到 DeepSeek API
 * @param messages 对话历史
 * @param model 使用的模型，默认用 deepseek-chat
 * @returns Promise<ChatResponse>
 */
export const sendChatRequest = async (
  messages: APIMessage[],
  model: string = API_CONFIG.DEFAULT_MODEL,
): Promise<ChatResponse> => {
  try {
    console.log("发送聊天请求，消息数量:", messages.length);
    // 构造请求数据
    const requestData: ChatRequest = {
      model,
      messages,
      stream: false, // 先不用流式响应
      max_tokens: 2000,
      temperature: 0.7, // 控制回答的创造性，0-1，越大越随机
    };

    // 发送请求
    const response = await axiosInstance.post<ChatResponse>(
      "/chat/completions",
      requestData,
    );

    console.log("收到API响应:", response.data.id);
    return response.data;
  } catch (error) {
    console.error("API调用失败:", error);
    throw error; // 向上抛出错误，让调用者处理
  }
};
// src/api/chat.ts
// ... 保留原有代码 ...

/**
 * 生成对话标题（基于第一条用户消息）
 * @param content 用户第一条消息内容
 * @returns Promise<string> 生成的标题
 */
export const generateChatTitle = async (content: string): Promise<string> => {
  try {
    const titlePrompt: APIMessage[] = [
      {
        role: "system",
        content:
          "你是一个标题生成助手，需要根据用户的提问生成简洁、精准的对话标题，标题长度控制在 4-15 个字，只返回标题本身，不要额外解释。",
      },
      {
        role: "user",
        content: content,
      },
    ];

    const response = await sendChatRequest(
      titlePrompt,
      API_CONFIG.DEFAULT_MODEL,
    );
    const title = response.choices[0]?.message?.content?.trim() || "新对话";

    // 兜底处理：如果生成的标题过长/为空，截断或使用默认值
    return title.length > 20 ? title.slice(0, 20) + "..." : title || "新对话";
  } catch (error) {
    console.error("生成标题失败:", error);
    // 降级方案：直接截取用户消息前15个字作为标题
    return content.slice(0, 15) + (content.length > 15 ? "..." : "");
  }
};

/**
 * 测试 API 连接是否正常
 * @returns Promise<boolean>
 */
export const testConnection = async (): Promise<boolean> => {
  try {
    // 发送一个简单的测试消息
    const testMessages: APIMessage[] = [
      {
        role: "user",
        content: "Hello",
      },
    ];

    const response = await sendChatRequest(testMessages);
    return !!response.choices?.[0]?.message;
  } catch (error) {
    console.error("API连接测试失败:", error);
    return false;
  }
};
