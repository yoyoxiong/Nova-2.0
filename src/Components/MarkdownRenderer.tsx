// src/Components/MarkdownRenderer.tsx
import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import hljs from "highlight.js";
import "highlight.js/styles/atom-one-dark.css";

interface MarkdownRendererProps {
  content: string;
}
// 手动提取 React 节点的文本内容
const getChildrenText = (children: any): string => {
  if (typeof children === "string") {
    return children;
  }
  if (Array.isArray(children)) {
    return children.map(getChildrenText).join("");
  }
  if (children && children.props && children.props.children) {
    return getChildrenText(children.props.children);
  }
  return "";
};
const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  // 代码块高亮处理
  const handleCode = ({ inline, className, children }: any) => {
    const match = /language-(\w+)/.exec(className || "");
    const codeContent = getChildrenText(children);
    return !inline && match ? (
      <pre className="hljs">
        <code
          className={className}
          dangerouslySetInnerHTML={{
            __html: hljs.highlight(codeContent, {
              language: match[1],
              ignoreIllegals: true,
            }).value,
          }}
        />
      </pre>
    ) : (
      <code className={className}>{children}</code>
    );
  };
  const processedContent = content.replace(/\n/g, "\n\n"); // 将单个换行转为 Markdown 段落分隔
  return (
    <div className="markdown-content">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code: handleCode,
        }}
      >
        {processedContent}
      </ReactMarkdown>
    </div>
  );
};

export default MarkdownRenderer;
