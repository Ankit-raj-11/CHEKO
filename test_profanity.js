import { profanityEngine } from './detectors/profanity_trie.js';

console.log("🔍 Testing Profanity Keyword Detection...\n");

const testWords = [
    "hello world",
    "damn",
    "ass",
    "beautiful day",
    "sh*t happens",
    "f@ck this",
    "normal text"
];

testWords.forEach(text => {
    const result = profanityEngine.hasProfanity(text);
    console.log(`Text: "${text}"`);
    console.log(`Result: ${result.found ? '❌ PROFANITY FOUND' : '✅ CLEAN'}`);
    if (result.found) {
        console.log(`Word detected: "${result.word}"`);
    }
    console.log('---');
});

// Test regex generation
console.log("\n🔧 Testing Regex Generation:");
const englishRegex = profanityEngine.getRegex('english');
console.log("English regex generated:", englishRegex ? "✅ Success" : "❌ Failed");

// Test with the regex
if (englishRegex) {
    const testText = "This damn thing is broken";
    const match = englishRegex.test(testText);
    console.log(`Regex test on "${testText}": ${match ? '❌ Match found' : '✅ No match'}`);
}