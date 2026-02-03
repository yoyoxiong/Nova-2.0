import "./App.css";
import { useState } from "react";
import MessageFooter from "./Components/MessageFooter";
import { Chat, Message, MessageHistory } from "./types";
function App() {
  const [Chats, setChats] = useState<Chat[]>([{ id: 1, title: "Chat 1" }]);
  const [activeId, setActiveId] = useState<number>(1);
  const [allMessages, setallMessages] = useState<MessageHistory>({
    1: [{ id: 1, role: "user", content: "Hello" }],
  });
  const [inputValue, setInputValue] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const handleSendMessage = (content: string) => {
    if (!content.trim() || isLoading) return;
    const newUserMessage: Message = {
      id: Date.now(),
      role: "user",
      content,
    };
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
    setTimeout(() => {
      const newAiMessage: Message = {
        id: Date.now() + 1,
        role: "ai",
        content: "This is a response from AI.",
      };
      setallMessages((prev) => {
        const updatedMessages: Message[] = [...prev[activeId], newAiMessage];
        return {
          ...prev,
          [activeId]: updatedMessages,
        };
      });
      setIsLoading(false);
    }, 1000);
  };
  return (
    
  );
}

export default App;
