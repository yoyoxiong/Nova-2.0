import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import hljs from "highlight.js";
import "highlight.js/styles/atom-one-dark.css";
import { useState } from "react";
import copy from "copy-to-clipboard";

interface MarkdownRendererProps {
  content: string;
}

// 优化：增加异常捕获 + 空值兜底的文本提取逻辑
const getChildrenText = (children: any): string => {
  try {
    if (typeof children === "string") {
      return children;
    }
    if (Array.isArray(children)) {
      return children.map(getChildrenText).filter(Boolean).join("");
    }
    if (children && children.props && children.props.children) {
      return getChildrenText(children.props.children);
    }
    return "";
  } catch (error) {
    console.warn("解析children文本失败:", error);
    return "";
  }
};

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  // 新增：控制复制成功提示的状态（每个代码块独立）
  const [copySuccess, setCopySuccess] = useState<string | null>(null);
  // 新增：整条消息复制的状态
  const [copyAllSuccess, setCopyAllSuccess] = useState(false);

  // 新增：复制整条消息的函数
  const handleCopyAll = () => {
    copy(content); // 复制整个AI回复的内容
    setCopyAllSuccess(true);
    setTimeout(() => setCopyAllSuccess(false), 2000);
  };
  // 核心修复：参数解构加默认值 + 全逻辑 try/catch 兜底
  const handleCode = ({
    inline = false, // 加默认值
    className = "", // 加默认值
    children = [], // 加默认值
  }: any) => {
    try {
      const match = /language-(\w+)/.exec(className);
      const codeContent = getChildrenText(children);

      // 行内代码直接返回（兜底）
      if (inline) {
        return <code className={className}>{codeContent}</code>;
      }
      // 新增：复制代码的函数
      const handleCopyCode = () => {
        copy(codeContent); // 调用复制库
        setCopySuccess(className); // 标记当前代码块复制成功
        setTimeout(() => setCopySuccess(null), 2000); // 2秒后清空提示
      };

      // 代码块处理（高亮失败则返回原文本）
      if (match) {
        let highlightedCode = codeContent;
        try {
          // 高亮逻辑单独捕获，失败则用原文本
          highlightedCode = hljs.highlight(codeContent, {
            language: match[1],
            ignoreIllegals: true,
          }).value;
        } catch (e) {
          console.warn(`语言${match[1]}高亮失败，使用原文本:`, e);
        }
        return (
          <div className="relative group">
            {/* 新增：复制按钮 */}
            <button
              onClick={handleCopyCode}
              className="absolute right-2 top-2 px-2 py-1 text-xs rounded bg-gray-700/80 text-white hover:bg-gray-600/80 opacity-0 group-hover:opacity-100 transition-opacity border-0 cursor-pointer z-10"
            >
              {copySuccess === className ? "✔" : "复制"}
            </button>
            <pre className="hljs rounded-lg p-3 overflow-x-auto pt-8">
              <code
                className={className}
                dangerouslySetInnerHTML={{ __html: highlightedCode }}
              />
            </pre>
          </div>
        );
      }

      // 无匹配语言的代码块，返回纯文本
      return (
        <div className="relative group">
          <button
            onClick={handleCopyCode}
            className="absolute right-2 top-2 px-2 py-1 text-xs rounded bg-gray-700/80 text-white hover:bg-gray-600/80 opacity-0 group-hover:opacity-100 transition-opacity border-0 cursor-pointer z-10"
          >
            {copySuccess === className ? "✔" : "复制"}
          </button>
          <pre className="hljs rounded-lg p-3 overflow-x-auto pt-8">
            <code className={className}>{codeContent}</code>
          </pre>
        </div>
      );
    } catch (error) {
      // 终极兜底：任何错误都返回基础代码渲染
      console.error("handleCode 渲染失败:", error);
      const codeContent = getChildrenText(children);
      return <code className={className}>{codeContent}</code>;
    }
  };

  // 优化：空内容兜底 + 避免连续换行
  const processedContent = content
    ? content.replace(/\n+/g, "\n\n").trim()
    : "";

  return (
    <div className="markdown-content text-sm leading-relaxed relative group">
      {/* 新增：整条消息的复制按钮 */}
      <button
        onClick={handleCopyAll}
        className="absolute top-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs px-2 py-1 rounded mr-1 mt-1 border-0 cursor-pointer z-20"
      >
        {copyAllSuccess ? "复制全部成功 ✔" : "复制全部"}
      </button>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{ code: handleCode }}
        skipHtml={false} // 允许渲染 HTML（如需）
      >
        {processedContent}
      </ReactMarkdown>
    </div>
  );
};

export default MarkdownRenderer;
