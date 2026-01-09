import fs from 'fs';
import { createRequire } from 'module';
import { checkText } from './text.js';

const require = createRequire(import.meta.url);
const pdf = require('pdf-parse');

/**
 * Check PDF for toxic content (Text only).
 * @param {string} pdfPath 
 * @returns {Promise<{safe: boolean, labels: string[], confidence: number}>}
 */
export async function checkPDF(pdfPath) {
    if (!pdfPath || typeof pdfPath !== 'string') {
        throw new Error('Invalid input: pdfPath must be a string');
    }

    if (!fs.existsSync(pdfPath)) {
        throw new Error(`File not found: ${pdfPath}`);
    }

    try {
        const dataBuffer = fs.readFileSync(pdfPath);
        const data = await pdf(dataBuffer);
        const text = data.text;

        if (!text || text.trim().length === 0) {
            return {
                safe: true,
                labels: [],
                confidence: 1.0,
                message: "No text found in PDF."
            };
        }

        const result = await checkText(text);
        return result;

    } catch (error) {
        console.error("Error processing PDF:", error);
        throw error;
    }
}
