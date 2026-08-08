const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '../../data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const usersPath = path.join(DATA_DIR, 'users.json');
const chatsPath = path.join(DATA_DIR, 'chats.json');
const messagesPath = path.join(DATA_DIR, 'messages.json');

// Initialize local memory state
let users = [];
let chats = [];
let messages = [];

// Load data helper
function loadData() {
  try {
    if (fs.existsSync(usersPath)) {
      users = JSON.parse(fs.readFileSync(usersPath, 'utf8'));
    }
    if (fs.existsSync(chatsPath)) {
      chats = JSON.parse(fs.readFileSync(chatsPath, 'utf8'));
    }
    if (fs.existsSync(messagesPath)) {
      messages = JSON.parse(fs.readFileSync(messagesPath, 'utf8'));
    }
  } catch (err) {
    console.error('Error loading JSON database:', err.message);
  }
}

// Save data helper
function saveData(file) {
  try {
    if (file === 'users') {
      fs.writeFileSync(usersPath, JSON.stringify(users, null, 2));
    } else if (file === 'chats') {
      fs.writeFileSync(chatsPath, JSON.stringify(chats, null, 2));
    } else if (file === 'messages') {
      fs.writeFileSync(messagesPath, JSON.stringify(messages, null, 2));
    }
  } catch (err) {
    console.error(`Error saving ${file} to JSON database:`, err.message);
  }
}

// Initial load
loadData();
console.log('Connected to Pure-JS JSON Database. Users:', users.length, 'Chats:', chats.length, 'Messages:', messages.length);

/**
 * Executes INSERT / UPDATE / DELETE operations.
 */
async function run(query, params = []) {
  const normalized = query.trim().replace(/\s+/g, ' ');

  // 1. INSERT INTO users (email, password, name) VALUES (?, ?, ?)
  // Or INSERT INTO users (email, password, name, googleId) VALUES (?, ?, ?, ?)
  if (normalized.startsWith('INSERT INTO users')) {
    const nextId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;
    const user = {
      id: nextId,
      email: params[0],
      password: params[1],
      name: params[2],
      googleId: params[3] || null
    };
    users.push(user);
    saveData('users');
    return { id: nextId, changes: 1 };
  }

  // 2. UPDATE users SET googleId = ? WHERE id = ?
  if (normalized.startsWith('UPDATE users SET googleId')) {
    const googleId = params[0];
    const userId = Number(params[1]);
    const user = users.find(u => u.id === userId);
    if (user) {
      user.googleId = googleId;
      saveData('users');
      return { id: userId, changes: 1 };
    }
    return { id: null, changes: 0 };
  }

  // 3. INSERT INTO chats (id, userId, title) VALUES (?, ?, ?)
  if (normalized.startsWith('INSERT INTO chats')) {
    const chat = {
      id: params[0],
      userId: params[1],        // keep as-is (could be string like 'dummy_user_123')
      title: params[2],
      createdAt: new Date().toISOString()
    };
    chats.push(chat);
    saveData('chats');
    return { id: chat.id, changes: 1 };
  }

  // 4. UPDATE chats SET title = ? WHERE id = ?
  if (normalized.startsWith('UPDATE chats SET title')) {
    const title = params[0];
    const chatId = params[1];
    const chat = chats.find(c => c.id === chatId);
    if (chat) {
      chat.title = title;
      saveData('chats');
      return { id: chatId, changes: 1 };
    }
    return { id: null, changes: 0 };
  }

  // 5. DELETE FROM chats WHERE id = ?
  if (normalized.startsWith('DELETE FROM chats')) {
    const chatId = params[0];
    chats = chats.filter(c => c.id !== chatId);
    messages = messages.filter(m => m.chatId !== chatId);
    saveData('chats');
    saveData('messages');
    return { id: chatId, changes: 1 };
  }

  // 6. INSERT INTO messages (chatId, role, content) VALUES (?, ?, ?)
  if (normalized.startsWith('INSERT INTO messages')) {
    const nextId = messages.length > 0 ? Math.max(...messages.map(m => m.id)) + 1 : 1;
    const message = {
      id: nextId,
      chatId: params[0],
      role: params[1],
      content: params[2],
      createdAt: new Date().toISOString()
    };
    messages.push(message);
    saveData('messages');
    return { id: nextId, changes: 1 };
  }

  throw new Error(`Unsupported SQL run statement in offline DB wrapper: "${query}"`);
}

/**
 * Retrieves all rows matching the query.
 */
async function all(query, params = []) {
  const normalized = query.trim().replace(/\s+/g, ' ');

  // 1. SELECT * FROM chats WHERE userId = ? ORDER BY createdAt DESC
  if (normalized.startsWith('SELECT * FROM chats WHERE userId = ?')) {
    const userId = params[0];         // keep as-is — compare with ==
    return chats
      .filter(c => String(c.userId) === String(userId))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  // 2. SELECT * FROM messages WHERE chatId = ? ORDER BY createdAt ASC
  if (normalized.startsWith('SELECT * FROM messages WHERE chatId = ?')) {
    const chatId = params[0];
    return messages
      .filter(m => m.chatId === chatId)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  }

  throw new Error(`Unsupported SQL all statement in offline DB wrapper: "${query}"`);
}

/**
 * Retrieves a single row matching the query.
 */
async function get(query, params = []) {
  const normalized = query.trim().replace(/\s+/g, ' ');

  // 1. SELECT * FROM users WHERE email = ?
  if (normalized.startsWith('SELECT * FROM users WHERE email = ?')) {
    const email = params[0];
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    return user || null;
  }

  // 2. SELECT * FROM chats WHERE id = ? AND userId = ?
  if (normalized.startsWith('SELECT * FROM chats WHERE id = ? AND userId = ?')) {
    const chatId = params[0];
    const userId = params[1];         // keep as-is — compare as strings
    const chat = chats.find(c => c.id === chatId && String(c.userId) === String(userId));
    return chat || null;
  }

  throw new Error(`Unsupported SQL get statement in offline DB wrapper: "${query}"`);
}

module.exports = {
  run,
  all,
  get
};
