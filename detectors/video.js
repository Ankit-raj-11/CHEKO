import { createRequire } from 'module';
import path from 'path';
import fs from 'fs';
import { checkImage } from './image.js';

const require = createRequire(import.meta.url);
const ffmpeg = require('fluent-ffmpeg');
const ffmpegPath = require('ffmpeg-static');

// Set the ffmpeg binary path
ffmpeg.setFfmpegPath(ffmpegPath);

/**
 * Check video for NSFW content by analyzing frames.
 * @param {string} videoPath 
 * @returns {Promise<{safe: boolean, labels: string[], confidence: number}>}
 */
export async function checkVideo(videoPath) {
    if (!videoPath || typeof videoPath !== 'string') {
        throw new Error('Invalid input: videoPath must be a string');
    }

    if (!fs.existsSync(videoPath)) {
        throw new Error(`File not found: ${videoPath}`);
    }

    // Create a temp directory for frames
    const tempDir = path.join(path.dirname(videoPath), 'temp_frames_' + Date.now());
    if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir);
    }

    try {
        // Extract 1 frame every 2 seconds (0.5 fps) to save time, or 1 fps.
        // Let's do 1 frame per second (r: 1) for better accuracy.
        await new Promise((resolve, reject) => {
            ffmpeg(videoPath)
                .on('end', resolve)
                .on('error', reject)
                .outputOptions([
                    '-r 1', // 1 frame per second
                    '-f image2' // force image output
                ])
                .save(path.join(tempDir, 'frame_%03d.jpg'));
        });

        const files = fs.readdirSync(tempDir).filter(f => f.endsWith('.jpg'));

        const allLabels = new Set();
        let minSafeConfidence = 1.0;
        let maxUnsafeConfidence = 0.0;
        let isVideoSafe = true;

        for (const file of files) {
            const framePath = path.join(tempDir, file);
            const result = await checkImage(framePath);

            if (!result.safe) {
                isVideoSafe = false;
                result.labels.forEach(l => allLabels.add(l));
                if (result.confidence > maxUnsafeConfidence) {
                    maxUnsafeConfidence = result.confidence;
                }
            } else {
                // Track lowest confidence of being safe
                if (result.confidence < minSafeConfidence) {
                    minSafeConfidence = result.confidence;
                }
            }
        }

        // Final Confidence Calculation
        // If unsafe, use the highest confidence of the unsafe frames.
        // If safe, use the lowest confidence (weakest link) or average. 
        // Let's use the minimum confidence found across safe frames to be conservative, 
        // or just 1.0 if all are perfect.
        const finalConfidence = isVideoSafe ? minSafeConfidence : maxUnsafeConfidence;

        return {
            safe: isVideoSafe,
            labels: Array.from(allLabels),
            confidence: parseFloat(finalConfidence.toFixed(4))
        };

    } catch (error) {
        console.error("Error processing video:", error);
        throw error;
    } finally {
        // Cleanup: remove temp dir and files
        if (fs.existsSync(tempDir)) {
            fs.readdirSync(tempDir).forEach(f => fs.unlinkSync(path.join(tempDir, f)));
            fs.rmdirSync(tempDir);
        }
    }
}
