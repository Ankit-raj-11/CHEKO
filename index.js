import { checkText } from './detectors/text.js';
import { checkImage } from './detectors/image.js';
import { checkVideo } from './detectors/video.js';
import { checkPDF } from './detectors/pdf.js';
import { profanityEngine } from './detectors/profanity_trie.js';

export default {
    checkText,
    checkImage,
    checkVideo,
    checkPDF,
    profanityEngine
};

export {
    checkText,
    checkImage,
    checkVideo,
    checkPDF,
    profanityEngine
};
