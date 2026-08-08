import React, { useState } from 'react';
import {
  MessageSquarePlus, Clock, Star, Users,
  Calendar, BookOpen, MapPin, Sword, Settings, X, ChevronRight
} from 'lucide-react';

// Dharma Chakra SVG Logo
const DharmaChakra = ({ size = 34, color = '#1A1A1A' }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <circle cx="50" cy="50" r="42" fill="none" stroke={color} strokeWidth="4"/>
    <circle cx="50" cy="50" r="28" fill="none" stroke={color} strokeWidth="2"/>
    <circle cx="50" cy="50" r="10" fill={color}/>
    <line x1="50" y1="10" x2="50" y2="90" stroke={color} strokeWidth="3"/>
    <line x1="10" y1="50" x2="90" y2="50" stroke={color} strokeWidth="3"/>
    <line x1="21.72" y1="21.72" x2="78.28" y2="78.28" stroke={color} strokeWidth="3"/>
    <line x1="21.72" y1="78.28" x2="78.28" y2="21.72" stroke={color} strokeWidth="3"/>
  </svg>
);

// ── Panel Content Data ─────────────────────────────────
const PANEL_DATA = {
  top: {
    title: '⭐ Top Questions',
    items: [
      'Who is Shri Krishna and what is his significance?',
      'What are the 18 chapters of the Bhagavad Gita?',
      'Tell me about the Kurukshetra War in detail',
      'Who are the 10 Dashavataras of Vishnu?',
      'What is the difference between Dharma and Karma?',
      'Who is Shri Hanuman and why is he worshipped?',
      'Tell me about Goddess Durga and Navratri',
      'What is the Samudra Manthan story?',
      'Who is Karna and what is his story?',
      'What are the 12 Jyotirlingas of Shri Shiva?',
    ]
  },
  characters: {
    title: '👥 Characters',
    items: [
      '🔵 Shri Krishna', '🔴 Shri Rama', '🟡 Arjuna', '🟠 Karna',
      '🟢 Bhima', '⚪ Yudhishthira', '🟣 Draupadi', '🟤 Bhishma',
      '🔶 Duryodhana', '🔷 Abhimanyu', '🟥 Hanuman', '🟦 Ravana',
      '🟩 Sita Devi', '🟫 Lakshmana', '⭐ Dronacharya', '💫 Shakuntala',
    ]
  },
  timeline: {
    title: '📅 Timeline',
    items: [
      '🌟 Satya Yuga — 1,728,000 years (Golden Age)',
      '⚡ Treta Yuga — Ramayana era',
      '🏹 Dvapara Yuga — Mahabharata era',
      '🌑 Kali Yuga — Current age (started ~3102 BCE)',
      '🎯 Ramayana — 7 Kandas, key events',
      '⚔️ Mahabharata — 18 Parvas',
      '🛡️ Kurukshetra War — 18 days breakdown',
      '🌊 Samudra Manthan — Birth of gods & Lakshmi',
      '🔮 Future — Kalki Avatar prophecy',
    ]
  },
  scriptures: {
    title: '📖 Scriptures',
    items: [
      '📜 Rigveda, Yajurveda, Samaveda, Atharvaveda',
      '📕 Mahabharata (18 Parvas + Harivamsa)',
      '📗 Ramayana (7 Kandas by Valmiki)',
      '📘 Bhagavad Gita (18 Chapters)',
      '📙 Bhagavata Purana (12 Skandhas)',
      '📓 Vishnu Purana',
      '📔 Shiva Purana',
      '📒 Devi Bhagavata Purana',
      '📃 Skanda Purana (largest)',
      '📄 108 Upanishads',
      '📑 18 Major Puranas total',
      '📋 Brahma Sutras & Vedanta',
    ]
  },
  places: {
    title: '🏛️ Sacred Places',
    items: [
      '🏔️ Badrinath — Vishnu in Himalayas',
      '🌊 Dwarka — Krishna\'s kingdom',
      '🙏 Puri — Jagannath temple',
      '🌺 Rameswaram — Ram Setu',
      '🔱 Varanasi (Kashi) — Shiva\'s city',
      '🏹 Ayodhya — Ram\'s birthplace',
      '🎭 Mathura & Vrindavan — Krishna\'s land',
      '⛰️ Tirupati — Venkateswara',
      '🌸 Kedarnath — Jyotirlinga',
      '✨ 51 Shakti Peethas (Goddess shrines)',
      '🎪 4 Kumbh Mela sites',
    ]
  },
  weapons: {
    title: '⚔️ Astras & Weapons',
    items: [
      '💥 Brahmastra — Brahma\'s ultimate weapon',
      '🔱 Pashupatastra — Shiva\'s divine weapon',
      '🌀 Sudarshana Chakra — Vishnu\'s discus',
      '🏹 Gandiva — Arjuna\'s divine bow',
      '⚡ Vajra — Indra\'s thunderbolt',
      '🔱 Trishul — Shiva\'s trident',
      '🗡️ Kaumodaki — Vishnu\'s mace',
      '🏹 Pinaka — Shiva\'s bow (Rama\'s test)',
      '🐍 Nagastra — Serpent missile',
      '🌟 Vasavi Shakti — Karna\'s spear',
      '🪓 Parashu — Parashurama\'s axe',
      '✨ Vel — Kartikeya\'s lance',
    ]
  },
  history: {
    title: '🕐 Recent History',
    items: []
  },
  settings: {
    title: '⚙️ Settings',
    items: []
  }
};

const NAV_ITEMS = [
  { id: 'history',    icon: Clock,     label: 'History' },
  { id: 'top',        icon: Star,      label: 'Top Questions' },
  { id: 'characters', icon: Users,     label: 'Characters' },
  { id: 'timeline',   icon: Calendar,  label: 'Timeline' },
  { id: 'scriptures', icon: BookOpen,  label: 'Scriptures' },
  { id: 'places',     icon: MapPin,    label: 'Sacred Places' },
  { id: 'weapons',    icon: Sword,     label: 'Astras & Weapons' },
];

// ── Side Panel Component ────────────────────────────────
const SidePanel = ({ sectionId, onClose, onItemClick, chatHistory }) => {
  const data = PANEL_DATA[sectionId];
  if (!data) return null;

  // For history, use actual chat history
  const items = sectionId === 'history'
    ? (chatHistory.length > 0 ? chatHistory : ['No recent chats yet. Start a conversation!'])
    : sectionId === 'settings'
    ? null
    : data.items;

  return (
    <div style={{
      position: 'fixed', top: 0, left: '260px', height: '100vh', width: '260px',
      background: '#FFFFFF', borderRight: '1px solid #EAEAEA',
      boxShadow: '4px 0 16px rgba(0,0,0,0.08)',
      display: 'flex', flexDirection: 'column',
      zIndex: 50, animation: 'slideInPanel 0.18s ease',
    }}>
      <style>{`
        @keyframes slideInPanel {
          from { opacity: 0; transform: translateX(-10px); }
          to   { opacity: 1; transform: translateX(0); }
        }
      `}</style>

      {/* Panel Header */}
      <div style={{
        padding: '16px 14px', borderBottom: '1px solid #EAEAEA',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: '#F9FAFB',
      }}>
        <span style={{ fontWeight: 700, fontSize: '14px', color: '#1A1A1A' }}>
          {data.title}
        </span>
        <button
          onClick={onClose}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: '#999', borderRadius: '6px', padding: '4px',
            display: 'flex', alignItems: 'center',
            transition: 'all 0.15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = '#F3F4F6'; e.currentTarget.style.color = '#1A1A1A'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'none'; e.currentTarget.style.color = '#999'; }}
        >
          <X size={16} />
        </button>
      </div>

      {/* Panel Body */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
        {sectionId === 'settings' ? (
          <div style={{ padding: '12px' }}>
            <p style={{ fontSize: '13px', color: '#666', marginBottom: '16px' }}>
              Hindu Mythology AI — Version 2.0
            </p>
            <div style={{ background: '#F9FAFB', borderRadius: '8px', padding: '12px', marginBottom: '10px' }}>
              <div style={{ fontSize: '12px', color: '#999', marginBottom: '4px' }}>Knowledge Base</div>
              <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#1A1A1A' }}>205 entries · 15 files</div>
            </div>
            <div style={{ background: '#F9FAFB', borderRadius: '8px', padding: '12px', marginBottom: '10px' }}>
              <div style={{ fontSize: '12px', color: '#999', marginBottom: '4px' }}>Scriptures Covered</div>
              <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#1A1A1A' }}>Mahabharata, Ramayana, 18 Puranas, Upanishads, Vedas</div>
            </div>
            <div style={{ background: '#EFF6FF', borderRadius: '8px', padding: '12px' }}>
              <div style={{ fontSize: '12px', color: '#2563EB', marginBottom: '4px', fontWeight: 600 }}>AI Model</div>
              <div style={{ fontSize: '13px', color: '#1A1A1A' }}>Google Gemini (Fastest available model)</div>
            </div>
          </div>
        ) : items ? (
          items.map((item, i) => (
            <button
              key={i}
              onClick={() => sectionId !== 'history' || item !== 'No recent chats yet. Start a conversation!'
                ? onItemClick(item.replace(/^[\u{1F300}-\u{1FAFF}📖⚔️🕉️🌺🔱🦅🌟📚🌊🙏✨⭐💥🔱🌀🏹⚡🗡️🐍🌟✨🪓🔵🔴🟡🟠🟢⚪🟣🟤🔶🔷🟥🟦🟩🟫💫🏔️🌊🙏🌺🔱🏹🎭⛰️🌸✨🎪🌟⚡📜📕📗📘📙📓📔📒📃📄📑📋🌑🎯⚔️🛡️🔮]\s*/gu, '').trim())
                : null
              }
              style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                width: '100%', padding: '9px 10px', background: 'none',
                border: 'none', borderRadius: '8px', cursor: sectionId === 'history' && item === 'No recent chats yet. Start a conversation!' ? 'default' : 'pointer',
                fontSize: '13px', color: '#444', textAlign: 'left',
                transition: 'background 0.15s', lineHeight: 1.4,
              }}
              onMouseEnter={e => { if (e.currentTarget.style.cursor !== 'default') e.currentTarget.style.background = '#F0F1F3'; }}
              onMouseLeave={e => e.currentTarget.style.background = 'none'}
            >
              <span style={{ flex: 1 }}>{item}</span>
              {sectionId !== 'history' && item !== 'No recent chats yet. Start a conversation!' && (
                <ChevronRight size={13} style={{ color: '#CCC', flexShrink: 0 }} />
              )}
            </button>
          ))
        ) : null}
      </div>
    </div>
  );
};

// ── Main Sidebar ────────────────────────────────────────
const Sidebar = ({ activeSection, onSectionChange, onNewChat, onPanelItemClick, chatHistory = [] }) => {
  return (
    <>
      <aside className="sidebar">
        {/* Header */}
        <div className="sidebar-header">
          <DharmaChakra size={34} color="#1A1A1A" />
          <div>
            <div className="sidebar-title">Hindu Mythology AI</div>
            <div className="sidebar-subtitle">Your Divine Guide 🕉️</div>
          </div>
        </div>

        {/* New Chat Button */}
        <button className="new-chat-btn" id="new-chat-btn" onClick={onNewChat}>
          <MessageSquarePlus size={17} />
          New Chat
        </button>

        {/* Navigation */}
        <ul className="nav-list">
          {NAV_ITEMS.map(item => {
            const Icon = item.icon;
            return (
              <li
                key={item.id}
                className={`nav-item${activeSection === item.id ? ' active' : ''}`}
                onClick={() => onSectionChange(item.id)}
                id={`nav-${item.id}`}
                title={item.label}
              >
                <Icon size={16} />
                {item.label}
              </li>
            );
          })}
          <div className="nav-separator" />

          {/* Settings — above image */}
          <li
            className={`nav-item${activeSection === 'settings' ? ' active' : ''}`}
            onClick={() => onSectionChange('settings')}
            id="nav-settings"
          >
            <Settings size={16} />
            Settings
          </li>

          {/* Chariot Image — bottom decorative */}
          <div style={{
            padding: '12px 8px 4px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            flex: 1,
            alignSelf: 'flex-end',
            width: '100%',
          }}>
            <img
              src="/chariot.png"
              alt="Krishna & Arjuna Chariot"
              style={{
                width: '220px',
                height: '220px',
                objectFit: 'contain',
                mixBlendMode: 'multiply',
                filter: 'brightness(1.08) contrast(0.85) saturate(0)',
                opacity: 0.75,
                userSelect: 'none',
                pointerEvents: 'none',
              }}
              draggable={false}
            />
          </div>
        </ul>
      </aside>

      {/* Side Panel — slides in beside sidebar when a section is active */}
      {activeSection && (
        <SidePanel
          sectionId={activeSection}
          onClose={() => onSectionChange(activeSection)} // toggle off
          onItemClick={onPanelItemClick}
          chatHistory={chatHistory}
        />
      )}
    </>
  );
};

export default Sidebar;
