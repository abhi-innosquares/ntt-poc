import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import './Message.css';

function Message({ message }) {
  const isUser = message.type === 'user';

 // Normalize trace report blocks into bullet-style markdown for readability
  const formatAssistantContent = (text) => {
    if (!text || typeof text !== 'string') return text;
    if (!text.includes('[TRACE][REPORT]')) return text;

    const cleaned = text
      .replace(/\[TRACE\]\[REPORT\]\s*/g, '\n- ')
      .replace(/\n\s*/g, '\n')
      .trim();

    // Ensure list starts with a bullet
    return cleaned.startsWith('- ') ? cleaned : `- ${cleaned}`;
  };

  // Render content as markdown for assistant messages, plain text for user
  const renderContent = () => {
    if (!message.content) return null;
    
    if (message.type === 'user') {
      // User messages are plain text
      return <div>{message.content}</div>;
    }

    const content = formatAssistantContent(message.content);    
    // Assistant messages are rendered as markdown
    return (
      <div className="message-markdown-content">
        <ReactMarkdown 
          remarkPlugins={[remarkGfm]}
          components={{
            h1: ({children}) => <h1 className="markdown-h1">{children}</h1>,
            h2: ({children}) => <h2 className="markdown-h2">{children}</h2>,
            h3: ({children}) => <h3 className="markdown-h3">{children}</h3>,
            h4: ({children}) => <h4 className="markdown-h3">{children}</h4>,
            table: ({children}) => <table className="markdown-table">{children}</table>,
            thead: ({children}) => <thead>{children}</thead>,
            tbody: ({children}) => <tbody>{children}</tbody>,
            th: ({children}) => <th className="markdown-th">{children}</th>,
            td: ({children}) => <td className="markdown-td">{children}</td>,
            tr: ({children}) => <tr className="markdown-tr">{children}</tr>,
            code: ({inline, children}) => 
              inline ? 
                <code className="markdown-code-inline">{children}</code> : 
                <code className="markdown-code-block">{children}</code>,
            pre: ({children}) => <pre className="markdown-pre">{children}</pre>,
            p: ({children}) => <p className="markdown-p">{children}</p>,
            ul: ({children}) => <ul className="markdown-ul">{children}</ul>,
            ol: ({children}) => <ol className="markdown-ol">{children}</ol>,
            li: ({children}) => <li className="markdown-li">{children}</li>,
          }}
        >
          {content}
        </ReactMarkdown>
      </div>
    );
  };

  return (
    <div className={`message ${isUser ? 'user-message' : 'assistant-message'} ${message.isError ? 'error' : ''}`}>
      <div className="message-content">
        <div className="message-avatar">
          {isUser ? '\u{1F464}' : '\u{1F916}'}
        </div>
        <div className="message-body">
          <div className="message-text">
            {renderContent()}
          </div>
          {message.isStreaming && (
            <div className="message-streaming">
              <span className="spinner"></span>
              {message.progress && <span>{message.progress}</span>}
            </div>
          )}
          {message.output && message.output.length > 0 && !message.isStreaming && (
            <details className="output-details">
              <summary>Show Execution Details ({message.output.length} entries)</summary>
              <div className="output-content">
                {message.output.slice(-10).map((item, idx) => (
                  <div key={idx} className={`output-line ${item.type}`}>
                    <span className="type-badge">{item.type}</span>
                    <span className="content">{item.content}</span>
                  </div>
                ))}
              </div>
            </details>
          )}
        </div>
      </div>
      <div className="message-time">
        {new Date(message.timestamp).toLocaleTimeString()}
      </div>
    </div>
  );
}

export default Message;

