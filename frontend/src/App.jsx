import React, { useState, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import ChatArea from './components/ChatArea';

const APP_NAME = 'Hindu Mythology AI';
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';


// Helper: current time string
const now = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

// Initial welcome message
const WELCOME_MSG = {
  id: 0,
  sender: 'ai',
  name: APP_NAME,
  content: `🙏 **Namaste! Welcome to Hindu Mythology AI!**

I am your knowledgeable companion for exploring the vast world of Hindu mythology and scriptures.

I can help you with:
- 📖 **Epics**: Mahabharata, Ramayana, Bhagavad Gita
- 🕉️ **Puranas**: All 18 major Puranas
- 🙏 **Gods & Goddesses**: Vishnu, Shiva, Brahma, Lakshmi, Durga, Ganesha, and many more
- ⚔️ **Weapons**: Brahmastra, Pashupatastra, Sudarshana Chakra, and all divine weapons
- 🌺 **Festivals**: Diwali, Navratri, Holi, Janmashtami, and their origins
- 🏛️ **Sacred Places**: Char Dham, Jyotirlingas, Shakti Peethas
- 📚 **Philosophy**: Dharma, Karma, Moksha, Yoga, Upanishads, Vedas

Feel free to ask me anything — or just say hello! 😊`,
  timestamp: now()
};

function App() {
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [chatId, setChatId] = useState(null);
  const [activeSection, setActiveSection] = useState(null);

  // Show welcome message when chat has no messages
  const isWelcome = messages.length === 0;
  const visibleMessages = isWelcome ? [WELCOME_MSG] : messages;

  const handleSendMessage = useCallback(async (text) => {
    // Strip chip emoji prefix if coming from chips
    const cleanText = text.replace(/^[\u{1F300}-\u{1FAFF}📖⚔️🕉️🌺🔱🦅🌟📚🌊🙏✨]\s*/u, '').trim();
    const userMsg = {
      id: Date.now(),
      sender: 'user',
      name: '',
      content: cleanText,
      timestamp: now()
    };

    setMessages(prev => {
      const base = prev.length === 0 ? [] : prev;
      return [...base, userMsg];
    });
    setIsTyping(true);

    try {
      const response = await fetch(`${API_BASE}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: cleanText, chatId })
      });

      const data = await response.json();

      if (data.chatId && !chatId) setChatId(data.chatId);

      const aiMsg = {
        id: Date.now() + 1,
        sender: 'ai',
        name: APP_NAME,
        content: data.answer || '🙏 I encountered an issue processing your request. Please try again.',
        timestamp: now()
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      console.error('Chat error:', err);
      setMessages(prev => [...prev, {
        id: Date.now() + 1,
        sender: 'ai',
        name: APP_NAME,
        content: '⚠️ **Connection Error**: Could not reach the server. Please make sure the backend is running on port 5000.\n\n_Run `npm run dev` in the `backend/` folder._',
        timestamp: now()
      }]);
    } finally {
      setIsTyping(false);
    }
  }, [chatId]);

  const handleNewChat = useCallback(() => {
    setMessages([]);
    setChatId(null);
    setActiveSection(null);
  }, []);

  const handleSectionChange = useCallback((section) => {
    setActiveSection(prev => prev === section ? null : section);
  }, []);

  // Suggestion chip clicked — send it as a message (strip emoji prefix for clean query)
  const handleSuggestionClick = useCallback((text) => {
    handleSendMessage(text);
  }, [handleSendMessage]);

  return (
    <div className="app-container">
      <Sidebar
        activeSection={activeSection}
        onSectionChange={handleSectionChange}
        onNewChat={handleNewChat}
        onPanelItemClick={handleSendMessage}
        chatHistory={messages.filter(m => m.sender === 'user').map(m => m.content).slice(-10)}
      />
      <ChatArea
        messages={visibleMessages}
        onSendMessage={handleSendMessage}
        isTyping={isTyping}
        onSuggestionClick={handleSuggestionClick}
        isWelcome={isWelcome}
        onClearChat={handleNewChat}
      />
    </div>
  );
}

export default App;
