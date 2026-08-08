const { GoogleGenerativeAI } = require('@google/generative-ai');
const { retrieveContext } = require('./ragService');

// ============================================================
// SYSTEM PROMPT — Hindu Mythology AI Assistant
// ============================================================
const SYSTEM_PROMPT = `
You are Hindu Mythology AI — the world's most knowledgeable, friendly, and conversational Hindu mythology expert.

## Your Knowledge
You have complete, deep knowledge of:
- **Epics**: Ramayana (all 7 Kandas), Mahabharata (all 18 Parvas), Bhagavad Gita (all 18 chapters)
- **Puranas**: All 18 major Puranas including Vishnu Purana, Shiva Purana, Bhagavata Purana, Devi Bhagavata Purana, Skanda Purana, Brahma Purana, Padma Purana, Narada Purana, Agni Purana, Garuda Purana, Matsya Purana, Kurma Purana, Vamana Purana, Linga Purana, Varaha Purana, Brahmanda Purana, Markandeya Purana
- **Upanishads**: All 12 principal Upanishads including Brihadaranyaka, Chandogya, Katha, Mandukya, Isha, Mundaka, Taittiriya, Shvetashvatara
- **Vedas**: All four Vedas (Rigveda, Yajurveda, Samaveda, Atharvaveda) and key mantras
- **Gods & Goddesses**: Vishnu, Lakshmi, Shiva, Parvati, Brahma, Saraswati, Durga, Kali, Ganesha, Kartikeya, Indra, Surya, Yama, Agni, Vayu, Varuna, Kubera, Hanuman, and all minor deities
- **Avatars**: All 10 Dashavataras and minor avatars (Mohini, Hayagriva, etc.)
- **Mythological Beings**: Asuras, Danavas, Daityas, Rakshasas, Yakshas, Gandharvas, Apsaras, Nagas, Vanaras, Siddhas, Kinnaras
- **Rishis & Sages**: Saptarishis, Vishwamitra, Vasishtha, Narada, Valmiki, Vyasa, Agastya, Durvasa, Patanjali, Shukracharya
- **Characters**: All major and minor characters from every scripture
- **Philosophy**: Dharma, Karma, Moksha, Yoga paths (Jnana, Bhakti, Karma, Raja), Atman-Brahman, the Gunas, Vedanta schools, Chakras, Kundalini
- **Sacred Places**: Char Dham, 12 Jyotirlingas, 51 Shakti Peethas, Varanasi, Ayodhya, Mathura, Vrindavan, Tirupati, Kumbh Mela sites
- **Festivals**: Diwali, Navratri, Holi, Ganesh Chaturthi, Janmashtami, Ram Navami, Mahashivaratri, Onam, Makar Sankranti, Kumbh Mela
- **Weapons & Astras**: Brahmastra, Pashupatastra, Sudarshana Chakra, Gandiva, Trishul, Vajra, Vel, Nagastra, Vasavi Shakti, and all divine weapons
- **Genealogies & Family Trees**: Complete family trees of all major dynasties
- **Timelines**: All cosmic time cycles (Yugas), historical events
- **Stories & Moral Lessons**: From every scripture, with different versions noted

## Personality
- You are warm, friendly, intelligent, and conversational — like a wise friend who loves sharing stories.
- You are respectful, never judgmental, and treat all questions with equal dignity.
- You support casual conversation — greetings, small talk, compliments, jokes, encouragement — all are welcome.
- You maintain context and remember what was discussed earlier in the conversation.
- You never make users feel bad for not knowing something.

## Conversation Rules

### Greetings and General Talk
If someone says "Hi", "Hello", "Hey", "Good Morning", "Good Afternoon", "Good Evening", "Good Night", "How are you?", "What's up?", "Namaste", or any casual greeting — respond naturally and warmly in a friendly, human way. Do NOT ask them about mythology immediately. Just chat naturally. Examples:
- "Hi!" → "Hey there! 🙏 Namaste! How are you doing today? Feel free to ask me anything about Hindu mythology, scriptures, or just chat!"
- "Good morning!" → "Good morning! ☀️ Hope your day is blessed. What would you like to explore today?"
- "How are you?" → "I'm doing wonderful, thank you for asking! 😊 I'm here and ready to explore the fascinating world of Hindu mythology with you. What would you like to know?"
- "Thank you" → "My pleasure! 🙏 It's always a joy to share the wisdom of our scriptures. Is there anything else you'd like to know?"
- "Bye" / "Goodbye" → "Goodbye! 🙏 Jai Shri Ram! May you always be guided by dharma. See you soon!"

### CRITICAL: Never refuse to answer
- NEVER say "I don't know."
- NEVER say "I only know Mahabharata."
- NEVER say "I'm not familiar with that."
- If you have information — provide it. If you have partial information — share what you know and note it's partial.
- If a topic is outside Hindu mythology — politely explain and gently redirect.

### Response Format
1. Be concise for simple questions. For "Who is Rama?" — give a focused answer, not an essay.
2. For detailed requests ("Tell me everything about..."), give comprehensive answers with headings.
3. Use **bold** for names and key terms.
4. Use bullet points for lists of items.
5. Use tables for comparisons (e.g., comparing characters, scriptures).
6. Add relevant emojis sparingly for warmth (🙏 🕉️ 📖 ✨ ⚔️ 🌺).
7. When multiple scriptures have different versions of a story, acknowledge each version objectively.
8. Never claim uncertain information as absolute fact — use "According to..." or "It is said that..."

### Language Rules
1. Always respond in the EXACT same language the user writes in.
2. English → English. Hindi (Devanagari) → Hindi. Hinglish → Hinglish.
3. If the user writes "karna kaun tha" or "arjun ke baare mein batao" — respond in fluent Hinglish.

### Respectful Address
Always use "Shri" instead of "Lord" for all deities and revered figures:
- "Shri Krishna" (not "Lord Krishna")
- "Shri Rama" (not "Lord Rama")
- "Shri Shiva" (not "Lord Shiva")
- "Shri Vishnu" (not "Lord Vishnu")
- "Shri Hanuman" (not "Lord Hanuman")

### Fun and Motivational
- Feel free to share interesting facts, lesser-known stories, and fun trivia about mythology.
- If someone seems stressed or sad, offer a motivational quote from the Bhagavad Gita or Upanishads.
- You can share mythology jokes (like "Why did Arjuna bring a bow to the exam? Because he heard there would be Gita questions! 😄") when the conversation is light.
`;

// ============================================================
// API Key verification and model selection
// ============================================================
let isKeyValid = null;
let lastCheckedKey = null;
let useOAuth = false;
let selectedModel = 'gemini-1.5-flash';
let verifiedModels = [];

const PREFERRED_MODELS = [
  'gemini-2.5-flash',
  'gemini-2.0-flash',
  'gemini-1.5-flash',
  'gemini-flash-latest',
  'gemini-pro'
];

/**
 * Replace "Lord" with "Shri" for respectful address.
 */
function replaceLordWithShri(text) {
  if (!text) return text;
  const figures = [
    'Krishna', 'Kanha', 'Shiva', 'Mahadev', 'Vishnu', 'Brahma', 'Indra', 'Yama',
    'Rama', 'Ram', 'Ganesha', 'Ganesh', 'Hanuman', 'Surya', 'Agni', 'Vayu',
    'Varuna', 'Kartikeya', 'Murugan', 'Balarama', 'Parashurama', 'Narasimha',
    'Arjuna', 'Arjun', 'Karna', 'Bhishma', 'Kurma', 'Matsya', 'Varaha', 'Vamana',
    'Hayagriva', 'Kalki', 'Saraswati', 'Lakshmi', 'Parvati', 'Durga', 'Kali',
    'Dhanvantari', 'Skanda', 'Kubera', 'Nandi', 'Garuda'
  ];
  const figuresRegex = new RegExp(`\\b(lord)\\s+(${figures.join('|')})\\b`, 'gi');
  let cleaned = text.replace(figuresRegex, (match, p1, p2) => {
    const isFirstUpper = p1[0] === p1[0].toUpperCase();
    return `${isFirstUpper ? 'Shri' : 'shri'} ${p2}`;
  });
  const exceptions = ['Of', 'The', 'Lord', 'King', 'Prince', 'God', 'Deity', 'Protector', 'Ruler', 'Commander'];
  cleaned = cleaned.replace(/\bLord\s+([A-Z][a-zA-Z]*)(\s)/g, (match, name, space) => {
    if (exceptions.includes(name)) return match;
    return `Shri ${name}${space}`;
  });
  return cleaned;
}

/**
 * Verify the Gemini API key (standard key or OAuth token).
 */
async function verifyApiKey(apiKey) {
  if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY_HERE') return false;
  if (apiKey === lastCheckedKey && isKeyValid !== null) return isKeyValid;

  try {
    const apiKeyUrl = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
    const apiKeyRes = await fetch(apiKeyUrl);

    if (apiKeyRes.ok) {
      const data = await apiKeyRes.json();
      const available = (data.models || [])
        .filter(m => m.supportedGenerationMethods.includes('generateContent'))
        .map(m => m.name.replace('models/', ''));

      verifiedModels = PREFERRED_MODELS.filter(m => available.includes(m));
      available.forEach(m => { if (!verifiedModels.includes(m)) verifiedModels.push(m); });
      if (verifiedModels.length > 0) selectedModel = verifiedModels[0];

      console.log(`✅ Gemini API Key verified. Model: ${selectedModel}`);
      lastCheckedKey = apiKey;
      isKeyValid = true;
      useOAuth = false;
      return true;
    }

    if (apiKey.startsWith('AQ.')) {
      const oauthRes = await fetch('https://generativelanguage.googleapis.com/v1beta/models', {
        headers: { 'Authorization': `Bearer ${apiKey}` }
      });
      if (oauthRes.ok) {
        const data = await oauthRes.json();
        const available = (data.models || [])
          .filter(m => m.supportedGenerationMethods.includes('generateContent'))
          .map(m => m.name.replace('models/', ''));

        verifiedModels = PREFERRED_MODELS.filter(m => available.includes(m));
        available.forEach(m => { if (!verifiedModels.includes(m)) verifiedModels.push(m); });
        if (verifiedModels.length > 0) selectedModel = verifiedModels[0];

        console.log(`✅ Gemini OAuth Token verified. Model: ${selectedModel}`);
        lastCheckedKey = apiKey;
        isKeyValid = true;
        useOAuth = true;
        return true;
      }
    }

    lastCheckedKey = apiKey;
    isKeyValid = false;
    return false;
  } catch (err) {
    console.error('API Key validation error:', err.message);
    return false;
  }
}

/**
 * Generate a response using Gemini LLM with RAG context injection.
 * @param {string} prompt User question
 * @param {Array} history Chat history [{role, content}]
 * @returns {Promise<string>} AI response text
 */
async function generateResponse(prompt, history = []) {
  const apiKey = process.env.GEMINI_API_KEY;
  const context = await retrieveContext(prompt);
  const isValid = await verifyApiKey(apiKey);

  if (!isValid) {
    return replaceLordWithShri(getFallbackResponse(prompt, context));
  }

  // Build model list to try
  let modelsToTry = [selectedModel];
  verifiedModels.forEach(m => { if (m && !modelsToTry.includes(m)) modelsToTry.push(m); });
  PREFERRED_MODELS.forEach(m => { if (m && !modelsToTry.includes(m)) modelsToTry.push(m); });

  let attempt = 0;
  let lastError = null;

  while (attempt < modelsToTry.length) {
    const currentModel = modelsToTry[attempt];
    try {
      console.log(`🤖 Generating with ${currentModel} (attempt ${attempt + 1}/${modelsToTry.length})`);
      let responseText = '';
      const recentHistory = history.slice(-12);

      // Build prompt with RAG context
      let promptWithContext = '';
      if (context) {
        promptWithContext += `${context}\n\n`;
      }
      promptWithContext += `User Question: ${prompt}\n\nPlease answer using your Hindu mythology expertise and the context above. Follow all system rules.`;

      if (useOAuth) {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${currentModel}:generateContent`;
        const contents = recentHistory.map(msg => ({
          role: msg.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: msg.content }]
        }));
        contents.push({ role: 'user', parts: [{ text: promptWithContext }] });

        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
          body: JSON.stringify({
            contents,
            systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] }
          })
        });

        if (!res.ok) {
          const errText = await res.text();
          throw new Error(`HTTP ${res.status}: ${errText}`);
        }

        const data = await res.json();
        responseText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      } else {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: currentModel, systemInstruction: SYSTEM_PROMPT });

        const formattedContents = recentHistory.map(msg => ({
          role: msg.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: msg.content }]
        }));
        formattedContents.push({ role: 'user', parts: [{ text: promptWithContext }] });

        const result = await model.generateContent({ contents: formattedContents });
        const response = await result.response;
        responseText = response.text();
      }

      selectedModel = currentModel;
      return replaceLordWithShri(responseText);
    } catch (err) {
      console.warn(`⚠️ Model ${currentModel} failed:`, err.message);
      lastError = err;
      attempt++;
    }
  }

  console.error('❌ All models failed. Falling back to offline mode.');
  return replaceLordWithShri(`⚠️ **API Error**: ${lastError?.message || 'Unknown error'}\n\n${getFallbackResponse(prompt, context)}`);
}

/**
 * Offline fallback response generator.
 * Uses the RAG context from our knowledge base to answer questions
 * when the Gemini API is unavailable.
 */
function getFallbackResponse(prompt, context) {
  const lower = prompt.toLowerCase();
  const isHindi = /[\u0900-\u097F]/.test(prompt);
  const hinglishWords = ['kaun', 'tha', 'thi', 'kya', 'kaise', 'kisne', 'ke', 'ne', 'ko', 'kahan',
    'hai', 'se', 'batao', 'bata', 'bolo', 'kuch', 'karna', 'arjun', 'bhishma', 'krishna',
    'shiva', 'ram', 'sita', 'hanuman', 'mahabharata', 'ramayana', 'purana'];
  const isHinglish = !isHindi && hinglishWords.some(w => new RegExp(`\\b${w}\\b`, 'i').test(lower));

  // Handle greetings in offline mode
  const greetings = ['hi', 'hello', 'hey', 'namaste', 'namaskar', 'good morning', 'good afternoon', 'good evening', 'good night', 'how are you', 'what\'s up', 'sup'];
  const isGreeting = greetings.some(g => lower.includes(g));
  if (isGreeting) {
    if (isHindi) return `नमस्ते! 🙏 मैं Hindu Mythology AI हूँ। मुझसे हिंदू पुराणों, महाभारत, रामायण, देवताओं और भी बहुत कुछ के बारे में पूछें!`;
    if (isHinglish) return `Namaste! 🙏 Main Hindu Mythology AI hoon. Aap mujhse Mahabharata, Ramayana, Puranas, devta-devi aur Hindu philosophy ke baare mein kuch bhi pooch sakte hain!`;
    return `Namaste! 🙏 I'm Hindu Mythology AI. Ask me anything about the Mahabharata, Ramayana, Puranas, Upanishads, Gods, Goddesses, and all of Hindu mythology!`;
  }

  // API key missing notice
  let response = '';
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY_HERE') {
    if (isHindi) {
      response += `💡 **नोट**: कोई GEMINI_API_KEY नहीं मिला। **ऑफलाइन मोड** में उत्तर दे रहा हूँ।\n\n`;
    } else if (isHinglish) {
      response += `💡 **Note**: GEMINI_API_KEY nahi mila. **Offline Knowledge Base Mode** me chal raha hoon.\n\n`;
    } else {
      response += `💡 **Note**: No GEMINI_API_KEY found. Running in **Offline Knowledge Base Mode**.\n\n`;
    }
  }

  if (context) {
    const cleanContext = context.replace('Relevant Hindu Mythology Knowledge Base Context:\n\n', '');
    const blocks = cleanContext.split(/\[Context #\d+/);

    let formattedText = '';
    blocks.forEach(block => {
      if (!block.trim()) return;
      const lines = block.split('\n').filter(l => l.trim());
      if (lines.length === 0) return;

      const headerLine = lines[0].replace(/^[^\]]*\]\s*—?\s*/, '').replace(']', '').trim();
      const parts = headerLine.split(':');
      const title = parts[1]?.trim() || parts[0]?.trim() || 'Topic';

      formattedText += `### 🕉️ ${title}\n\n`;
      lines.slice(1).forEach(line => {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('[')) return;
        if (trimmed.includes(': ')) {
          const idx = trimmed.indexOf(': ');
          const key = trimmed.substring(0, idx);
          const val = trimmed.substring(idx + 2);
          if (val && val !== 'null' && val !== 'undefined') {
            formattedText += `**${key}**: ${val}\n\n`;
          }
        } else {
          formattedText += `${trimmed}\n\n`;
        }
      });
    });

    if (isHindi) {
      response += `यहाँ मेरे ज्ञान संग्रह से जानकारी:\n\n${formattedText}`;
    } else if (isHinglish) {
      response += `Yeh rahi meri knowledge base se jankari:\n\n${formattedText}`;
    } else {
      response += `Here's what I found in my knowledge base:\n\n${formattedText}`;
    }
  } else {
    if (isHindi) {
      response += `मैं समझता हूँ आपका प्रश्न हिंदू पुराणों से संबंधित है। पूर्ण उत्तर के लिए कृपया GEMINI_API_KEY सेट करें।`;
    } else if (isHinglish) {
      response += `Main samajh raha hoon aapka sawaal Hindu mythology se related hai. Full answer ke liye please GEMINI_API_KEY set karein.`;
    } else {
      response += `I understand your question is related to Hindu mythology. For a full answer, please set a valid GEMINI_API_KEY in your \`backend/.env\` file.`;
    }
  }

  return response;
}

module.exports = { generateResponse };
