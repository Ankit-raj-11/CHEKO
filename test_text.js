import { checkText } from './detectors/text.js';

async function testTextDetection() {
    console.log("🔍 Testing Cheko Text Detection...\n");

    const testCases = [
        "FUCK",
        "FAK",
        
    ];

    for (const text of testCases) {
        try {
            console.log(`Testing: "${text}"`);
            const result = await checkText(text);
            console.log(`Result:`, result);
            console.log(`Status: ${result.safe ? '✅ SAFE' : '❌ UNSAFE'}`);
            if (!result.safe) {
                console.log(`Labels: ${result.labels.join(', ')}`);
                console.log(`Confidence: ${(result.confidence * 100).toFixed(1)}%`);
            }
            console.log('---');
        } catch (error) {
            console.error(`Error testing "${text}":`, error.message);
            console.log('---');
        }
    }
}

testTextDetection();