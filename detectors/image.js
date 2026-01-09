import fs from "fs";
import path from "path";
import * as tf from "@tensorflow/tfjs-node";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const nsfw = require("nsfwjs");

let model;

async function loadModel() {
    if (!model) {
        model = await nsfw.load();
    }
    return model;
}

export async function checkImage(imagePath) {
    if (!fs.existsSync(imagePath)) {
        throw new Error("Image not found");
    }

    const imageBuffer = fs.readFileSync(imagePath);

    // Auto decode JPG/PNG
    let tensor = tf.node.decodeImage(imageBuffer, 3);

    // Resize for NSFW model
    tensor = tf.image.resizeBilinear(tensor, [224, 224]);
    tensor = tensor.expandDims(0); // shape: [1, 224, 224, 3]

    const model = await loadModel();
    const predictions = await model.classify(tensor);

    tensor.dispose();

    const unsafe = ["Porn", "Hentai", "Sexy"];
    const detected = predictions.filter(p => unsafe.includes(p.className) && p.probability > 0.6);

    const safe = detected.length === 0;
    const maxProb = Math.max(...predictions.map(p => p.probability));

    return {
        safe,
        labels: detected.map(d => d.className),
        confidence: parseFloat(maxProb.toFixed(4)),
        predictions
    };
}
