import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class TrieNode {
    constructor() {
        this.children = {};
        this.isEndOfWord = false;
    }
}

export class ProfanityEngine {
    constructor() {
        this.root = new TrieNode();
        this.dataset = {};
        this.loaded = false;
    }

    loadDataset() {
        if (this.loaded) return;

        try {
            const dataPath = path.join(__dirname, 'dataset.json');
            const rawData = fs.readFileSync(dataPath, 'utf-8');
            const json = JSON.parse(rawData);

            for (const [lang, words] of Object.entries(json)) {
                this.dataset[lang] = [];
                words.forEach(word => {
                    this.dataset[lang].push(word);
                    this.insert(word);
                });
            }
            this.loaded = true;
        } catch (error) {
            console.error("Failed to load profanity dataset:", error);
        }
    }

    insert(word) {
        let node = this.root;
        for (const char of word) {
            if (!node.children[char]) {
                node.children[char] = new TrieNode();
            }
            node = node.children[char];
        }
        node.isEndOfWord = true;
    }

    search(word) {
        return this.searchRecursive(this.root, word, 0);
    }

    searchRecursive(node, word, index) {
        if (index === word.length) {
            return node.isEndOfWord;
        }

        const char = word[index];

        // Check if character is a "wildcard" (not a lowercase letter)
        // We treat any non-a-z character as a potential mask for any letter
        const isWildcard = !/[a-z]/.test(char);

        if (isWildcard) {
            // Try all children
            for (const key in node.children) {
                if (this.searchRecursive(node.children[key], word, index + 1)) {
                    return true;
                }
            }
            return false;
        } else {
            // Standard match
            if (node.children[char]) {
                return this.searchRecursive(node.children[char], word, index + 1);
            }
            return false;
        }
    }

    /**
     * Scans text for any profanity using the Trie.
     * Returns true if found, and the word found.
     */
    hasProfanity(text) {
        if (!this.loaded) this.loadDataset();

        // 1. Normalize to lowercase
        const lowerText = text.toLowerCase();

        // 2. Tokenize by space to get individual "words" (keeping symbols attached)
        // We want "ch#d" to be one token.
        const tokens = lowerText.split(/\s+/);

        for (const token of tokens) {
            // Clean leading/trailing punctuation that usually isn't part of the word
            // e.g. "badword." -> "badword"
            // But keep internal symbols like "b@dword"
            const cleanToken = token.replace(/^[^\w]+|[^\w]+$/g, '');

            if (cleanToken.length === 0) continue;

            if (this.search(cleanToken)) {
                return { found: true, word: cleanToken };
            }
        }
        return { found: false, word: null };
    }

    /**
     * Generates a Regex for a specific language or all languages.
     */
    getRegex(language = 'all') {
        if (!this.loaded) this.loadDataset();

        let words = [];
        if (language === 'all') {
            Object.values(this.dataset).forEach(list => words.push(...list));
        } else if (this.dataset[language]) {
            words = this.dataset[language];
        }

        if (words.length === 0) return null;

        // Escape special regex characters
        const escapedWords = words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
        return new RegExp(`\\b(${escapedWords.join('|')})\\b`, 'i');
    }
}

export const profanityEngine = new ProfanityEngine();
