import React, { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';

const PLACEHOLDERS = [
  'Ask about Mahabharata...',
  'Who is Shri Hanuman?',
  'Tell me about the Bhagavad Gita...',
  'What is Dharma?',
  'Ask about any Purana...',
  'Tell me about Goddess Durga...',
  'What happened in the Kurukshetra War?',
  'Explain Karma in Hindu philosophy...',
  'Who are the Dashavataras?',
  'Ask about sacred places...',
];

const InputArea = ({ onSendMessage, isTyping }) => {
  const [text, setText] = useState('');
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const textareaRef = useRef(null);

  // Cycle through placeholder texts every 3 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIdx(prev => (prev + 1) % PLACEHOLDERS.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 180) + 'px';
  }, [text]);

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;
    onSendMessage(trimmed);
    setText('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const canSend = text.trim().length > 0 && !isTyping;

  return (
    <div className="input-container">
      <div className="input-box">
        <textarea
          ref={textareaRef}
          className="input-textarea"
          id="chat-input"
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={PLACEHOLDERS[placeholderIdx]}
          disabled={isTyping}
          rows={1}
          aria-label="Type your message"
        />
        <div className="input-actions">
          <button
            className="send-btn"
            id="send-btn"
            onClick={handleSend}
            disabled={!canSend}
            aria-label="Send message"
            title="Send (Enter)"
          >
            <Send size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default InputArea;
