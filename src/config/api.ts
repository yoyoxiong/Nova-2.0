// src/config/api.ts
export const API_CONFIG = {
  BASE_URL: "https://api.deepseek.com/v1",
  DEFAULT_MODEL: "deepseek-chat", // 或其他可用模型
};

export const MODELS = [
  { id: "deepseek-chat", name: "DeepSeek Chat" },
  { id: "deepseek-coder", name: "DeepSeek Coder" },
];
export type ModelType = "deepseek-chat" | "deepseek-coder";
