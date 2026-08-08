import React, { useState, useRef, useEffect } from 'react';
import { MoreVertical, CheckCheck, Copy, Check, X, Trash2, Download } from 'lucide-react';
import InputArea from './InputArea';
import MarkdownRenderer from './MarkdownRenderer';

// Dharma Chakra avatar
const DharmaChakra = () => (
  <svg width="20" height="20" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <circle cx="50" cy="50" r="42" fill="none" stroke="#1A1A1A" strokeWidth="4"/>
    <circle cx="50" cy="50" r="28" fill="none" stroke="#1A1A1A" strokeWidth="2"/>
    <circle cx="50" cy="50" r="10" fill="#1A1A1A"/>
    <line x1="50" y1="10" x2="50" y2="90" stroke="#1A1A1A" strokeWidth="3"/>
    <line x1="10" y1="50" x2="90" y2="50" stroke="#1A1A1A" strokeWidth="3"/>
    <line x1="21.72" y1="21.72" x2="78.28" y2="78.28" stroke="#1A1A1A" strokeWidth="3"/>
    <line x1="21.72" y1="78.28" x2="78.28" y2="21.72" stroke="#1A1A1A" strokeWidth="3"/>
  </svg>
);

// Suggestion chips for welcome screen
const SUGGESTIONS = [
  '🙏 Who is Shri Krishna?',
  '📖 What is Ramayana?',
  '⚔️ What is Brahmastra?',
  '🕉️ Explain Bhagavad Gita',
  '🌺 Who is Goddess Durga?',
  '🔱 Tell me about Shri Shiva',
];

// ── Copy Button ──────────────────────────────────
const CopyButton = ({ text }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = async () => {
    try { await navigator.clipboard.writeText(text); } catch { /* fallback */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button className="copy-btn" onClick={handleCopy} title="Copy message">
      {copied ? <Check size={12} /> : <Copy size={12} />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
};

// ── Three-Dot Dropdown Menu ───────────────────────
const MoreMenu = ({ onClearChat, onDownload }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        className="icon-btn"
        id="more-options-btn"
        title="More options"
        onClick={() => setOpen(o => !o)}
      >
        <MoreVertical size={18} />
      </button>

      {open && (
        <div style={{
          position: 'absolute', right: 0, top: '38px', zIndex: 200,
          background: '#fff', border: '1px solid #EAEAEA',
          borderRadius: '10px', boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
          minWidth: '170px', padding: '6px',
        }}>
          <button
            id="menu-clear"
            onClick={() => { onClearChat(); setOpen(false); }}
            style={{
              display: 'flex', alignItems: 'center', gap: '9px',
              width: '100%', padding: '9px 12px', background: 'none',
              border: 'none', borderRadius: '7px', cursor: 'pointer',
              fontSize: '13.5px', color: '#444', textAlign: 'left',
              transition: 'background 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = '#FEF2F2'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
          >
            <Trash2 size={15} color="#EF4444" />
            <span style={{ color: '#EF4444' }}>Clear Chat</span>
          </button>

          <button
            id="menu-download"
            onClick={() => { onDownload(); setOpen(false); }}
            style={{
              display: 'flex', alignItems: 'center', gap: '9px',
              width: '100%', padding: '9px 12px', background: 'none',
              border: 'none', borderRadius: '7px', cursor: 'pointer',
              fontSize: '13.5px', color: '#444', textAlign: 'left',
              transition: 'background 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = '#F3F4F6'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}
          >
            <Download size={15} color="#2563EB" />
            Download Chat
          </button>
        </div>
      )}
    </div>
  );
};

// ── Main ChatArea ─────────────────────────────────
const ChatArea = ({ messages, onSendMessage, isTyping, onSuggestionClick, isWelcome, onClearChat }) => {
  const bottomRef = useRef(null);
  const showWelcome = isWelcome;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Download chat as text file
  const handleDownload = () => {
    const text = messages
      .map(m => `[${m.sender === 'ai' ? 'Hindu Mythology AI' : 'You'}] ${m.timestamp}\n${m.content}\n`)
      .join('\n---\n\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'hindu-mythology-chat.txt'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="main-area">
      {/* Top Bar */}
      <header className="top-bar">
        <div className="top-bar-left">
          <div className="top-bar-title">Hindu Mythology AI</div>
          <span className="top-bar-badge">🕉️ BETA</span>
        </div>
        <MoreMenu onClearChat={onClearChat} onDownload={handleDownload} />
      </header>

      {/* Chat / Welcome Area */}
      <div className="chat-container">
        {showWelcome ? (
          /* Welcome Screen */
          <div className="welcome-screen">
            <div className="welcome-icon" style={{ fontSize: '40px' }}>🕉️</div>
            <div>
              <h1 className="welcome-title" style={{ fontSize: '22px' }}>Hindu Mythology AI</h1>
              <p className="welcome-subtitle" style={{ fontSize: '13.5px', marginTop: '4px' }}>
                Your guide to Mahabharata, Ramayana, Puranas, Gods, Astras &amp; more!
              </p>
            </div>
            <div className="suggestion-chips">
              {SUGGESTIONS.map((s, i) => (
                <button
                  key={i} className="chip" id={`chip-${i}`}
                  onClick={() => onSuggestionClick(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Messages */
          <div className="messages-wrapper">
            {messages.map((msg) => (
              <div key={msg.id} className={`message-row ${msg.sender}`}>
                {msg.sender === 'ai' && (
                  <div className="avatar" aria-label="Hindu Mythology AI">
                    <DharmaChakra />
                  </div>
                )}
                <div className="message-bubble">
                  {msg.sender === 'ai' && (
                    <div className="message-header">
                      <span className="sender-name">{msg.name}</span>
                    </div>
                  )}
                  <div className="message-content">
                    {msg.sender === 'ai'
                      ? <MarkdownRenderer content={msg.content} />
                      : <div className="user-message-text">{msg.content}</div>
                    }
                  </div>
                  <div className="message-status">
                    {msg.sender === 'ai' && <CopyButton text={msg.content} />}
                    <span className="timestamp">{msg.timestamp}</span>
                    {msg.sender === 'user' && (
                      <CheckCheck size={14} style={{ marginLeft: '3px', color: 'rgba(255,255,255,0.65)' }} />
                    )}
                  </div>
                </div>
              </div>
            ))}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="message-row ai">
                <div className="avatar"><DharmaChakra /></div>
                <div className="message-bubble">
                  <div className="message-header">
                    <span className="sender-name">Hindu Mythology AI</span>
                  </div>
                  <div className="typing-bubble">
                    <div className="typing-dot" />
                    <div className="typing-dot" />
                    <div className="typing-dot" />
                  </div>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <InputArea onSendMessage={onSendMessage} isTyping={isTyping} />
    </main>
  );
};

export default ChatArea;
