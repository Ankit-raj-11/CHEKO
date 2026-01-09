import { pipeline } from '@xenova/transformers';
import { profanityEngine } from './profanity_trie.js';

let classifier;

async function loadClassifier() {
    if (!classifier) {
        classifier = await pipeline('text-classification', 'Xenova/toxic-bert');
    }
    return classifier;
}

/**
 * Check text for toxicity.
 * @param {string} text 
 * @returns {Promise<{safe: boolean, labels: string[], confidence: number}>}
 */
export async function checkText(text) {
    if (!text || typeof text !== 'string') {
        throw new Error('Invalid input: text must be a string');
    }

    // 1. Fast Keyword Check
    const keywordCheck = profanityEngine.hasProfanity(text);
    if (keywordCheck.found) {
        return {
            safe: false,
            labels: ['profanity_keyword', `keyword:${keywordCheck.word}`],
            confidence: 1.0
        };
    }

    const model = await loadClassifier();

    // Get all scores (topk: null returns all labels)
    const results = await model(text, { topk: null });
    // results is an array of objects: [{ label: 'toxic', score: 0.9 }, ...]
    // Note: pipeline might return an array of arrays if batching, but for single text it's usually an array (or array of arrays in newer versions).
    // Let's handle both.

    const predictions = Array.isArray(results[0]) ? results[0] : results;

    const threshold = 0.5; // 50% confidence
    const detectedLabels = [];
    let maxToxicScore = 0;

    predictions.forEach(pred => {
        if (pred.score > threshold) {
            detectedLabels.push(pred.label);
        }
        if (pred.score > maxToxicScore) {
            maxToxicScore = pred.score;
        }
    });

    const isSafe = detectedLabels.length === 0;

    return {
        safe: isSafe,
        labels: detectedLabels,
        confidence: parseFloat((isSafe ? (1 - maxToxicScore) : maxToxicScore).toFixed(4))
    };
}
