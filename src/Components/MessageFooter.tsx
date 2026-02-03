import React from "react";
interface Props {
  inputValue: string;
  onInputValue: (val: string) => void;
  onSendMessage: (content: string) => void;
  isLoading: boolean;
}

const MessageFooter: React.FC<Props> = ({
  inputValue,
  onInputValue,
  onSendMessage,
  isLoading,
}) => {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSendMessage(inputValue);
    }
  };
  return (
    <div className="p-4 border-t border-gray-200 bg-white">
      <div className="flex gap-2 max-w-4xl mx-auto">
        <input
          type="text"
          // flex-1: 自动撑开, p-2: 边距, border: 边框, rounded: 圆角, focus: 聚焦样式
          className="flex-1 p-2 border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50"
          value={inputValue}
          onChange={(e) => onInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isLoading ? "AI 正在思考..." : "请输入消息..."}
          disabled={isLoading}
        />
        <button
          onClick={() => onSendMessage(inputValue)}
          disabled={isLoading || !inputValue.trim()}
          // px-4: 左右边距, py-2: 上下边距, bg-blue-600: 背景色, text-white: 文字白色
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
        >
          {isLoading ? "..." : "发送"}
        </button>
      </div>
    </div>
  );
};
export default MessageFooter;
