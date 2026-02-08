export interface BaseMessage {
  role: "user" | "assistant" | "system";
  content: string;
}
export interface Message extends BaseMessage {
  id: number;
}
export interface Chat {
  id: number;
  title: string;
}
export type MessageHistory = Record<number, Message[]>;

// src/api/types.ts
// 定义 API 相关的类型
// DeepSeek API 要求的消息格式
export type APIMessage = BaseMessage;
// API 请求的参数
export interface ChatRequest {
  model: string;
  messages: APIMessage[];
  stream?: boolean;
  max_tokens?: number;
  temperature?: number;
}

// API 返回的数据结构
export interface ChatResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: Array<{
    index: number;
    message: APIMessage;
    finish_reason: string;
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}
