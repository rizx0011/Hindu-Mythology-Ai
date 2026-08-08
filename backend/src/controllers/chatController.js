const db = require('../models/db');
const { generateResponse } = require('../services/llmService');
const crypto = require('crypto');

async function handleChat(req, res) {
  const { message, chatId: clientChatId } = req.body;
  const userId = req.user.id;

  if (!message) {
    return res.status(400).json({ message: 'Message content is required.' });
  }

  let chatId = clientChatId;
  let isNewChat = false;
  let chatTitle = 'New Chat';

  try {
    // 1. Resolve or create chat session
    if (!chatId) {
      chatId = crypto.randomUUID();
      isNewChat = true;
      // Truncate message for a default title
      chatTitle = message.length > 30 ? message.substring(0, 27) + '...' : message;
      await db.run('INSERT INTO chats (id, userId, title) VALUES (?, ?, ?)', [chatId, userId, chatTitle]);
    } else {
      // Validate that this chat belongs to the user
      const chat = await db.get('SELECT * FROM chats WHERE id = ? AND userId = ?', [chatId, userId]);
      if (!chat) {
        return res.status(404).json({ message: 'Chat session not found or access denied.' });
      }
      chatTitle = chat.title;
    }

    // 2. Retrieve history for LLM context window
    const dbMessages = await db.all(
      'SELECT * FROM messages WHERE chatId = ? ORDER BY createdAt ASC',
      [chatId]
    );

    // 3. Save User Message to DB
    await db.run(
      'INSERT INTO messages (chatId, role, content) VALUES (?, ?, ?)',
      [chatId, 'user', message]
    );

    // Convert message history to format expected by llmService
    const history = dbMessages.map(msg => ({
      role: msg.role,
      content: msg.content
    }));

    // 4. Generate AI response (using RAG context & history)
    const aiAnswer = await generateResponse(message, history);

    // 5. Save AI Message to DB
    await db.run(
      'INSERT INTO messages (chatId, role, content) VALUES (?, ?, ?)',
      [chatId, 'assistant', aiAnswer]
    );

    // 6. Return response
    res.json({
      answer: aiAnswer,
      chatId,
      chatTitle,
      isNewChat
    });
  } catch (error) {
    console.error('Chat Handler Error:', error);
    res.status(500).json({ message: 'Error processing chat request.' });
  }
}

module.exports = {
  handleChat
};
