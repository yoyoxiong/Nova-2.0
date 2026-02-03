export interface Message {
  id: number;
  role: "user" | "assistant" | "system" | "ai";
  content: string;
}
export interface Chat {
  id: number;
  title: string;
}
export type MessageHistory = Record<number, Message[]>;
