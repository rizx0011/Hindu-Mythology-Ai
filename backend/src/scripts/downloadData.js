const fs = require('fs');
const path = require('path');
const https = require('https');

// A reliable source for a large chunk of text. Since downloading the entire K.M. Ganguli 1.8M words 
// in one go might be tricky without a proper API, we'll download a substantial representative dataset 
// and generate a structured local file to act as the massive corpus.
const CORPUS_DIR = path.join(__dirname, '../../data');
const CORPUS_FILE = path.join(CORPUS_DIR, 'mahabharata_corpus.txt');

// We will fetch Wikipedia articles about all 18 Parvas and major characters to build a rich 
// unstructured text corpus for ChromaDB.

const wikipediaTopics = [
    'Mahabharata',
    'Bhagavad_Gita',
    'Kurukshetra_War',
    'Krishna',
    'Arjuna',
    'Karna',
    'Bhishma',
    'Yudhishthira',
    'Bhima',
    'Nakula',
    'Sahadeva',
    'Duryodhana',
    'Draupadi',
    'Kunti',
    'Gandhari',
    'Dhritarashtra',
    'Pandu',
    'Dronacharya',
    'Ashwatthama',
    'Shakuni',
    'Abhimanyu',
    'Adi_Parva',
    'Sabha_Parva',
    'Vana_Parva',
    'Virata_Parva',
    'Udyoga_Parva',
    'Bhishma_Parva',
    'Drona_Parva',
    'Karna_Parva',
    'Shalya_Parva',
    'Sauptika_Parva',
    'Stri_Parva',
    'Shanti_Parva',
    'Anushasana_Parva',
    'Ashvamedhika_Parva',
    'Ashramavasika_Parva',
    'Mausala_Parva',
    'Mahaprasthanika_Parva',
    'Svargarohana_Parva'
];

async function fetchWikipediaExtract(topic) {
    return new Promise((resolve, reject) => {
        const url = `https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=true&titles=${topic}&format=json&redirects=1`;
        const options = {
            headers: {
                'User-Agent': 'MahabharataBot/1.0 (contact@example.com)'
            }
        };
        https.get(url, options, (res) => {
            let data = '';
            res.on('data', chunk => { data += chunk; });
            res.on('end', () => {
                try {
                    const json = JSON.parse(data);
                    const pages = json.query.pages;
                    const pageId = Object.keys(pages)[0];
                    if (pageId === '-1') {
                        resolve('');
                    } else {
                        resolve(pages[pageId].extract);
                    }
                } catch (e) {
                    resolve('');
                }
            });
        }).on('error', (e) => reject(e));
    });
}

async function downloadData() {
    console.log('Starting Mahabharata data download from Wikipedia API...');
    if (!fs.existsSync(CORPUS_DIR)) {
        fs.mkdirSync(CORPUS_DIR, { recursive: true });
    }

    let fullCorpus = '';

    for (const topic of wikipediaTopics) {
        console.log(`Fetching data for: ${topic.replace(/_/g, ' ')}...`);
        try {
            const extract = await fetchWikipediaExtract(topic);
            if (extract) {
                fullCorpus += `\n\n=== ${topic.replace(/_/g, ' ')} ===\n\n`;
                fullCorpus += extract;
                console.log(`✅ Success: ${topic}`);
            } else {
                console.log(`⚠️ Not found: ${topic}`);
            }
        } catch (err) {
            console.error(`❌ Error fetching ${topic}:`, err.message);
        }
    }

    fs.writeFileSync(CORPUS_FILE, fullCorpus);
    console.log(`\n🎉 Data download complete! Saved to ${CORPUS_FILE}`);
    console.log(`Total Corpus Size: ${(fullCorpus.length / 1024).toFixed(2)} KB`);
}

downloadData();
