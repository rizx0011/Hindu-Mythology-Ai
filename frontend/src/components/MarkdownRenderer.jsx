import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

/**
 * MarkdownRenderer — Renders AI responses as beautiful formatted Markdown.
 * Uses react-markdown + remark-gfm for tables, task lists, etc.
 */
const MarkdownRenderer = ({ content }) => {
  return (
    <div className="markdown-content">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // Custom anchor — open in new tab
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noopener noreferrer"
              style={{ color: '#2563EB', textDecoration: 'underline' }}>
              {children}
            </a>
          ),
          // Custom table wrapper for horizontal scroll on mobile
          table: ({ children }) => (
            <div style={{ overflowX: 'auto', marginTop: 8 }}>
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};

export default MarkdownRenderer;
