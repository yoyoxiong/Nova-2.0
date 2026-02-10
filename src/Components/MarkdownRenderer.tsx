import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import hljs from "highlight.js";
import "highlight.js/styles/atom-one-dark.css";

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
          <pre className="hljs rounded-lg p-3 overflow-x-auto">
            <code
              className={className}
              dangerouslySetInnerHTML={{ __html: highlightedCode }}
            />
          </pre>
        );
      }

      // 无匹配语言的代码块，返回纯文本
      return (
        <pre className="hljs rounded-lg p-3 overflow-x-auto">
          <code className={className}>{codeContent}</code>
        </pre>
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
    <div className="markdown-content text-sm leading-relaxed">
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
