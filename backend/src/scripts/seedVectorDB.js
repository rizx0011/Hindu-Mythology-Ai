require('dotenv').config({ path: path.join(__dirname, '../../.env') });
const fs = require('fs');
const path = require('path');
const { ChromaClient } = require('chromadb');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const CORPUS_FILE = path.join(__dirname, '../../data/mahabharata_corpus.txt');

async function seedVectorDB() {
    console.log('Starting Vector DB Seeding...');
    
    if (!fs.existsSync(CORPUS_FILE)) {
        console.error('Corpus file not found. Please run downloadData.js first.');
        return;
    }

    const corpus = fs.readFileSync(CORPUS_FILE, 'utf8');
    
    // Chunk the corpus into paragraphs
    const chunks = corpus.split('\n\n').filter(chunk => chunk.trim().length > 50);
    console.log(`Split corpus into ${chunks.length} chunks.`);

    // Initialize Gemini
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY_HERE') {
        console.error('Valid GEMINI_API_KEY is required in .env for generating embeddings.');
        return;
    }
    const genAI = new GoogleGenerativeAI(apiKey);
    const embeddingModel = genAI.getGenerativeModel({ model: "text-embedding-004" });

    // Initialize ChromaDB Client
    const client = new ChromaClient();
    
    // Create or get collection
    let collection;
    try {
        await client.deleteCollection({ name: "mahabharata" });
    } catch(e) {} // ignore if not exists
    
    collection = await client.createCollection({ name: "mahabharata" });
    console.log('ChromaDB collection "mahabharata" ready.');

    // Generate embeddings and store
    console.log('Generating embeddings and seeding DB. This may take a few minutes...');
    const batchSize = 10;
    
    for (let i = 0; i < chunks.length; i += batchSize) {
        const batch = chunks.slice(i, i + batchSize);
        const ids = [];
        const embeddings = [];
        const metadatas = [];
        const documents = [];

        for (let j = 0; j < batch.length; j++) {
            const text = batch[j];
            try {
                const result = await embeddingModel.embedContent(text);
                const embedding = result.embedding.values;
                
                ids.push(`chunk_${i + j}`);
                embeddings.push(embedding);
                documents.push(text);
                metadatas.push({ source: 'wikipedia', chunk_index: i + j });
            } catch (err) {
                console.warn(`Failed to embed chunk ${i + j}:`, err.message);
            }
        }

        if (ids.length > 0) {
            await collection.add({
                ids,
                embeddings,
                metadatas,
                documents
            });
            console.log(`Seeded batch ${i / batchSize + 1} (${ids.length} documents)`);
        }
    }

    console.log('✅ Vector DB Seeding Complete!');
}

seedVectorDB();
