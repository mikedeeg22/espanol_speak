# Español Speak

A localhost web app for practicing spoken Spanish. You get an English prompt, speak your Spanish response into the mic, and Claude evaluates your grammar and naturalness like a patient tutor.

## Setup

**1. Install dependencies**
```bash
npm install
```

**2. Add your API key**

Copy the example config and fill in your key:
```bash
cp src/config.example.js src/config.js
```

Then edit [src/config.js](src/config.js):
```js
export const ANTHROPIC_API_KEY = 'sk-ant-...'
```

Get your key at [console.anthropic.com](https://console.anthropic.com) → API Keys.

**3. Run**
```bash
npm run dev
```

Open the URL in **Chrome** (speech recognition requires Chrome on Mac).

## How it works

1. Select your level (Beginner or Intermediate)
2. An English phrase appears — respond to it in Spanish
3. Click the mic button and speak, or type directly in the text box
4. Claude evaluates your response and gives feedback on grammar, vocabulary, and naturalness
5. Click "Next Prompt" to keep going

## Tech

- **Vite + React** — frontend
- **Web Speech API** — speech-to-text (`lang = 'es-ES'`)
- **Claude Haiku** — fast prompt generation
- **Claude Sonnet** — thoughtful evaluation/feedback
- No backend — API calls go directly from the browser

## Notes

- `src/config.js` is gitignored — your API key never gets committed
- Speech recognition only works reliably in Chrome; there's a text input fallback for other browsers
- Prompts are tracked within a session to avoid repetition
