# Cheko - Multilingual Content Moderation Library

Cheko is a powerful, lightweight library for detecting unsafe content in text, images, videos, and PDFs. It combines fast keyword matching with advanced AI models.

## Features

- **Text**: Multilingual profanity detection (Base64 encoded dataset) + AI Toxicity analysis.
- **Images**: NSFW detection using TensorFlow.js.
- **Videos**: Frame-by-frame analysis for unsafe content.
- **PDFs**: Text extraction and analysis.

## Installation

```bash
npm install cheko
```

## Usage

### Text Detection

```javascript
import { checkText } from 'cheko';

const result = await checkText("Your text here");
console.log(result);
// Output: { safe: boolean, labels: string[], confidence: number }
```

### Image Detection

```javascript
import { checkImage } from 'cheko';

const result = await checkImage("./path/to/image.jpg");
```

### Advanced: Regex Generation

You can generate regex patterns for specific languages from the internal dataset.

```javascript
import { profanityEngine } from 'cheko';

const englishRegex = profanityEngine.getRegex('english');
```

## Supported Languages (Keyword Detection)

- English, Hindi, Spanish, Arabic, Russian, Portuguese, Mandarin, and more.
