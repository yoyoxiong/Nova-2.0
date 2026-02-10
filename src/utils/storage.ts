// src/utils/storage.ts
import { Chat, MessageHistory } from "../config/index";

const STORAGE_KEY = "ai_chat_data";

interface StorageData {
  Chats: Chat[];
  allMessages: MessageHistory;
  activeId: number;
}

export const loadFromStorage = (): StorageData | null => {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : null;
};

export const saveToStorage = (data: StorageData) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};
