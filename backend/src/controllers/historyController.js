const db = require('../models/db');
const crypto = require('crypto');

async function getChats(req, res) {
  const userId = req.user.id;

  try {
    const chats = await db.all('SELECT * FROM chats WHERE userId = ? ORDER BY createdAt DESC', [userId]);
    res.json(chats);
  } catch (error) {
    console.error('Get Chats Error:', error);
    res.status(500).json({ message: 'Error retrieving chats.' });
  }
}

async function createChat(req, res) {
  const userId = req.user.id;
  const { title } = req.body;
  const chatId = crypto.randomUUID();
  const chatTitle = title || 'New Chat';

  try {
    await db.run('INSERT INTO chats (id, userId, title) VALUES (?, ?, ?)', [chatId, userId, chatTitle]);
    res.status(201).json({ id: chatId, title: chatTitle, userId });
  } catch (error) {
    console.error('Create Chat Error:', error);
    res.status(500).json({ message: 'Error creating new chat.' });
  }
}

async function renameChat(req, res) {
  const userId = req.user.id;
  const { chatId } = req.params;
  const { title } = req.body;

  if (!title) {
    return res.status(400).json({ message: 'Title is required.' });
  }

  try {
    const chat = await db.get('SELECT * FROM chats WHERE id = ? AND userId = ?', [chatId, userId]);
    if (!chat) {
      return res.status(404).json({ message: 'Chat not found.' });
    }

    await db.run('UPDATE chats SET title = ? WHERE id = ?', [title, chatId]);
    res.json({ id: chatId, title });
  } catch (error) {
    console.error('Rename Chat Error:', error);
    res.status(500).json({ message: 'Error renaming chat.' });
  }
}

async function deleteChat(req, res) {
  const userId = req.user.id;
  const { chatId } = req.params;

  try {
    const chat = await db.get('SELECT * FROM chats WHERE id = ? AND userId = ?', [chatId, userId]);
    if (!chat) {
      return res.status(404).json({ message: 'Chat not found.' });
    }

    // Delete chat (SQLite cascade deletes the messages automatically due to ON DELETE CASCADE)
    await db.run('DELETE FROM chats WHERE id = ?', [chatId]);
    res.json({ message: 'Chat deleted successfully.', chatId });
  } catch (error) {
    console.error('Delete Chat Error:', error);
    res.status(500).json({ message: 'Error deleting chat.' });
  }
}

async function getChatMessages(req, res) {
  const userId = req.user.id;
  const { chatId } = req.params;

  try {
    const chat = await db.get('SELECT * FROM chats WHERE id = ? AND userId = ?', [chatId, userId]);
    if (!chat) {
      return res.status(404).json({ message: 'Chat not found.' });
    }

    const messages = await db.all('SELECT * FROM messages WHERE chatId = ? ORDER BY createdAt ASC', [chatId]);
    res.json(messages);
  } catch (error) {
    console.error('Get Chat Messages Error:', error);
    res.status(500).json({ message: 'Error retrieving messages.' });
  }
}

module.exports = {
  getChats,
  createChat,
  renameChat,
  deleteChat,
  getChatMessages
};
