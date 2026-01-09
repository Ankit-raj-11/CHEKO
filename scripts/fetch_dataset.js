import fs from 'fs';
import path from 'path';
import https from 'https';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const REPO_BASE = "https://raw.githubusercontent.com/LDNOOBW/List-of-Dirty-Naughty-Obscene-and-Otherwise-Bad-Words/master/";

// Map user requested languages to repo filenames (ISO codes usually)
const LANGUAGE_MAP = {
    "english": "en",
    "hindi": "hi",
    "spanish": "es",
    "arabic": "ar",
    "russian": "ru",
    "portuguese": "pt",
    "mandarin": "zh",
    "bengali": "bn", // Might not exist in this specific repo, but we'll try
    "urdu": "ur",   // Might not exist
    // "hinglish": "??", // Not standard, likely not in this repo
};

const DATASET_PATH = path.join(__dirname, '../detectors/dataset.json');

async function fetchWords(langCode) {
    return new Promise((resolve, reject) => {
        const url = `${REPO_BASE}${langCode}`;
        https.get(url, (res) => {
            if (res.statusCode !== 200) {
                console.warn(`⚠️ Could not fetch data for code '${langCode}' (Status: ${res.statusCode})`);
                resolve([]); // Return empty if not found
                return;
            }

            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                // Split by newline, trim, remove empty
                const words = data.split('\n')
                    .map(w => w.trim())
                    .filter(w => w.length > 0);
                resolve(words);
            });
        }).on('error', err => {
            console.error(`Error fetching ${langCode}:`, err.message);
            resolve([]);
        });
    });
}

async function main() {
    console.log("Fetching datasets from GitHub...");

    // Load existing dataset to preserve structure if needed, or start fresh
    let dataset = {};
    if (fs.existsSync(DATASET_PATH)) {
        try {
            dataset = JSON.parse(fs.readFileSync(DATASET_PATH, 'utf-8'));
        } catch (e) {
            console.log("Could not parse existing dataset, starting fresh.");
        }
    }

    for (const [langName, langCode] of Object.entries(LANGUAGE_MAP)) {
        console.log(`Processing ${langName} (${langCode})...`);
        const words = await fetchWords(langCode);

        if (words.length > 0) {
            // Encode to Base64
            const encoded = words.map(w => Buffer.from(w).toString('base64'));
            dataset[langName] = encoded;
            console.log(`✅ Added ${encoded.length} words for ${langName}`);
        } else {
            console.log(`❌ No data found for ${langName}`);
            if (!dataset[langName]) dataset[langName] = [];
        }
    }

    // Hinglish special handling (placeholder or mix)
    if (!dataset['hinglish'] || dataset['hinglish'].length === 0) {
        console.log("ℹ️ Hinglish not found in repo. You may need to add this manually.");
        dataset['hinglish'] = [];
    }

    fs.writeFileSync(DATASET_PATH, JSON.stringify(dataset, null, 2));
    console.log(`\n🎉 Dataset updated at ${DATASET_PATH}`);
}

main();
