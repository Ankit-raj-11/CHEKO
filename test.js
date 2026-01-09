import { checkText, checkImage, checkVideo, checkPDF } from './index.js';

async function runTests() {
    console.log("Running Cheko Detection Tests...");

    try {
        // Text Tests
        const sample = "ediot";
        const safeRes = await checkText(sample);
        console.log("Safe Result:", safeRes, sample);
    } catch (error) {
        console.error("Error during tests:", error);
    }
}

runTests();
