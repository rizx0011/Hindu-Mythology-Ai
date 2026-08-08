require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { authenticateToken } = require('./middleware/authMiddleware');
const authController = require('./controllers/authController');
const chatController = require('./controllers/chatController');
const historyController = require('./controllers/historyController');
const db = require('./models/db');
const { searchKnowledgeBase, getTopics } = require('./services/ragService');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// ─────────────────────────────────────────────
// Public Auth Routes
// ─────────────────────────────────────────────
app.post('/api/auth/signup', authController.signup);
app.post('/api/auth/login', authController.login);
app.post('/api/auth/google', authController.googleLogin);

// ─────────────────────────────────────────────
// Protected Chat Routes
// ─────────────────────────────────────────────
app.post('/api/chat', authenticateToken, chatController.handleChat);

// ─────────────────────────────────────────────
// Protected Chat History Routes
// ─────────────────────────────────────────────
app.get('/api/chats', authenticateToken, historyController.getChats);
app.post('/api/chats', authenticateToken, historyController.createChat);
app.put('/api/chats/:chatId', authenticateToken, historyController.renameChat);
app.delete('/api/chats/:chatId', authenticateToken, historyController.deleteChat);
app.get('/api/chats/:chatId/messages', authenticateToken, historyController.getChatMessages);

// ─────────────────────────────────────────────
// Knowledge Base Routes (Public)
// ─────────────────────────────────────────────

// GET /api/topics — Returns all knowledge categories for the sidebar
app.get('/api/topics', (req, res) => {
  try {
    const topics = getTopics();
    res.json({ topics });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load topics.' });
  }
});

// GET /api/search?q=... — Search the knowledge base
app.get('/api/search', (req, res) => {
  const query = req.query.q || '';
  if (!query.trim()) {
    return res.json({ results: [] });
  }
  try {
    const results = searchKnowledgeBase(query, 12);
    res.json({ results });
  } catch (err) {
    res.status(500).json({ message: 'Search failed.' });
  }
});

// ─────────────────────────────────────────────
// Health Check
// ─────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    status: 'online',
    message: 'Hindu Mythology AI API is running.',
    version: '2.0.0'
  });
});

// ─────────────────────────────────────────────
// Start Server
// ─────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n${'═'.repeat(56)}`);
  console.log(`  🕉️  Hindu Mythology AI — Server Running on Port ${PORT}`);
  console.log(`  📚 Knowledge Base: Loaded from /data/knowledge/**`);
  console.log(`  🗄️  Database: SQLite initialized`);
  console.log(`${'═'.repeat(56)}\n`);
});
