const fs = require('fs');
const path = require('path');

/**
 * Hindu Mythology AI — In-Memory Knowledge Base RAG Service
 * Replaces ChromaDB with fast, reliable in-memory keyword search
 * across all 20+ structured JSON knowledge files.
 */

let knowledgeBase = []; // All entries loaded into memory
let isLoaded = false;

/**
 * Recursively find all .json files in a directory tree.
 */
function findJsonFiles(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;

  const list = fs.readdirSync(dir);
  list.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat && stat.isDirectory()) {
      results.push(...findJsonFiles(filePath));
    } else if (file.endsWith('.json')) {
      results.push(filePath);
    }
  });
  return results;
}

/**
 * Load all knowledge base JSON files into memory on startup.
 */
function loadKnowledgeBase() {
  if (isLoaded) return;

  const knowledgeDir = path.join(__dirname, '../../data/knowledge');
  const jsonFiles = findJsonFiles(knowledgeDir);

  let totalEntries = 0;
  jsonFiles.forEach(filePath => {
    try {
      const raw = fs.readFileSync(filePath, 'utf-8');
      const data = JSON.parse(raw);
      if (data.entries && Array.isArray(data.entries)) {
        data.entries.forEach(entry => {
          knowledgeBase.push({
            ...entry,
            sourceFile: path.relative(knowledgeDir, filePath),
            category: data.category || 'general',
            subcategory: data.subcategory || 'general'
          });
        });
        totalEntries += data.entries.length;
      }
    } catch (err) {
      console.warn(`⚠️ Failed to load KB file: ${filePath}`, err.message);
    }
  });

  isLoaded = true;
  console.log(`✅ Hindu Mythology Knowledge Base loaded: ${totalEntries} entries from ${jsonFiles.length} files.`);
}

// Load on startup
loadKnowledgeBase();

/**
 * Tokenize a string into lowercase words, removing punctuation.
 */
function tokenize(text) {
  if (!text) return [];
  return text.toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097F\s]/gi, ' ')
    .split(/\s+/)
    .filter(w => w.length > 1);
}

/**
 * Stop words to ignore in search scoring.
 */
const STOP_WORDS = new Set([
  'the', 'is', 'are', 'was', 'were', 'a', 'an', 'of', 'in', 'on', 'at',
  'to', 'for', 'and', 'or', 'but', 'it', 'its', 'he', 'she', 'they',
  'who', 'what', 'where', 'when', 'how', 'why', 'which', 'that', 'this',
  'with', 'from', 'by', 'as', 'be', 'been', 'has', 'have', 'had', 'do',
  'does', 'did', 'will', 'would', 'could', 'should', 'can', 'may', 'me',
  'my', 'you', 'your', 'we', 'our', 'about', 'tell', 'me', 'please',
  'know', 'want', 'say', 'said', 'also', 'not', 'no', 'yes', 'so', 'if',
  'then', 'than', 'more', 'some', 'any', 'all', 'both', 'each', 'most'
]);

/**
 * Score a single knowledge entry against a query.
 * Returns a numerical relevance score.
 */
function scoreEntry(entry, queryTokens) {
  let score = 0;
  const querySet = queryTokens.filter(t => !STOP_WORDS.has(t));
  
  if (querySet.length === 0) return 0;

  // Prepare searchable text fields
  const titleTokens = tokenize(entry.title);
  const tagsText = (entry.tags || []).join(' ').toLowerCase();
  const contentTokens = tokenize(entry.content || '');
  const allEntryTokens = new Set([...titleTokens, ...tokenize(tagsText), ...contentTokens]);

  // Bonus: category/subcategory match
  const categoryText = (entry.category + ' ' + entry.subcategory).toLowerCase();
  
  querySet.forEach(qToken => {
    // Exact title match (highest weight)
    if (titleTokens.includes(qToken)) {
      score += 15;
    }
    // Title prefix/substring match
    if (entry.title.toLowerCase().includes(qToken)) {
      score += 10;
    }
    // Tags match (high weight)
    if (tagsText.includes(qToken)) {
      score += 8;
    }
    // Content match
    if (allEntryTokens.has(qToken)) {
      score += 3;
    }
    // Category match
    if (categoryText.includes(qToken)) {
      score += 2;
    }
  });

  // Bonus: full phrase match in title or tags
  const queryPhrase = querySet.join(' ');
  if (entry.title.toLowerCase().includes(queryPhrase)) score += 20;
  if (tagsText.includes(queryPhrase)) score += 15;

  // Bonus: Sanskrit name variations (flexible matching)
  const nameVariants = {
    'krishna': ['kanha', 'govinda', 'hari', 'vasudeva', 'madhava'],
    'rama': ['ram', 'raghava', 'raghuvir'],
    'shiva': ['mahadev', 'shankar', 'mahadeva', 'neelkantha'],
    'hanuman': ['maruti', 'bajrangbali', 'anjaneya', 'pavanaputra'],
    'arjun': ['arjuna', 'partha', 'dhananjaya'],
    'bhima': ['bheem', 'vrikodara'],
    'yudhishthira': ['yudhishthir', 'dharmaraja'],
    'draupadi': ['panchali', 'yajnaseni'],
    'karna': ['radheya', 'vasusena'],
    'duryodhana': ['duryodhan', 'suyodhana'],
    'lakshmi': ['laxmi'],
    'ganesha': ['ganesh', 'ganapati', 'vinayaka'],
    'kartikeya': ['murugan', 'skanda', 'subramanya'],
    'parvati': ['gauri', 'uma', 'amba'],
    'saraswati': ['sharada', 'vagdevi'],
    'brahma': ['brahma deva', 'vidhi'],
    'vishnu': ['narayan', 'narayana', 'hari', 'vaikunthanath'],
    'veda': ['vedas', 'vedic']
  };

  Object.entries(nameVariants).forEach(([canonical, variants]) => {
    const isQueryAboutThis = querySet.includes(canonical) || variants.some(v => querySet.includes(v));
    const entryMentionsThis = allEntryTokens.has(canonical) || variants.some(v => allEntryTokens.has(v)) || titleTokens.includes(canonical);
    if (isQueryAboutThis && entryMentionsThis) {
      score += 5;
    }
  });

  return score;
}

/**
 * Retrieve the most relevant knowledge base context for a given query.
 * This is the main RAG function called by the LLM service.
 * 
 * @param {string} query User's question
 * @param {number} topK Number of results to return (default 6)
 * @returns {Promise<string>} Formatted context block
 */
async function retrieveContext(query, topK = 6) {
  if (!isLoaded || knowledgeBase.length === 0) {
    return '';
  }

  const queryTokens = tokenize(query);
  if (queryTokens.length === 0) return '';

  // Score all entries
  const scored = knowledgeBase
    .map(entry => ({ entry, score: scoreEntry(entry, queryTokens) }))
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);

  if (scored.length === 0) return '';

  // Build context block
  let context = `Relevant Hindu Mythology Knowledge Base Context:\n\n`;
  scored.forEach((item, idx) => {
    const e = item.entry;
    context += `[Context #${idx + 1} — ${e.category}/${e.subcategory}: ${e.title}]\n`;
    if (e.content) context += `${e.content}\n`;
    if (e.parents) context += `Parents: ${e.parents}\n`;
    if (e.spouse) context += `Spouse: ${e.spouse}\n`;
    if (e.children) context += `Children: ${e.children}\n`;
    if (e.teacher) context += `Teacher: ${e.teacher}\n`;
    if (e.weapons) context += `Weapons: ${e.weapons}\n`;
    if (e.kingdom) context += `Kingdom: ${e.kingdom}\n`;
    if (e.vehicle) context += `Vehicle: ${e.vehicle}\n`;
    if (e.abode) context += `Abode: ${e.abode}\n`;
    context += `\n`;
  });

  return context;
}

/**
 * Search the knowledge base for a keyword (for the /api/search endpoint).
 */
function searchKnowledgeBase(query, limit = 10) {
  if (!isLoaded || knowledgeBase.length === 0) return [];
  const queryTokens = tokenize(query);
  return knowledgeBase
    .map(entry => ({ entry, score: scoreEntry(entry, queryTokens) }))
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(item => ({
      id: item.entry.id,
      title: item.entry.title,
      type: item.entry.type,
      category: item.entry.category,
      subcategory: item.entry.subcategory,
      snippet: (item.entry.content || '').substring(0, 200) + '...',
      score: item.score
    }));
}

/**
 * Get all top-level categories for the sidebar/topics panel.
 */
function getTopics() {
  const topics = {};
  knowledgeBase.forEach(entry => {
    const cat = entry.category;
    if (!topics[cat]) {
      topics[cat] = { category: cat, subcategories: new Set(), count: 0 };
    }
    topics[cat].subcategories.add(entry.subcategory);
    topics[cat].count++;
  });
  return Object.values(topics).map(t => ({
    ...t,
    subcategories: Array.from(t.subcategories)
  }));
}

module.exports = {
  retrieveContext,
  searchKnowledgeBase,
  getTopics,
  loadKnowledgeBase
};
