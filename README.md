# Slidecraft — AI Presentation Studio

A browser-based presentation builder that turns a topic, outline, and pasted source material into a structured, editable slide deck. Export a real PowerPoint (.pptx) file with speaker notes. No API key, account, database, or server-side storage is required.

## Live functionality

- Topic, audience, purpose, slide-count and writing-style controls
- Optional source-text and outline input
- Structured slide generation with opening, agenda, body, takeaways and closing slides
- Live 16:9 slide preview and editable titles, subtitles, bullets and speaker notes
- Four presentation themes
- Add, duplicate, delete and reorder-by-selection slide workflow
- PPTX export using PptxGenJS, including presenter notes
- Basic deck validation and responsive layout
- Client-side operation; user content is not sent to a backend

## Important AI transparency

This release uses a deterministic, browser-side content-structuring engine. It does **not** contain a pretrained LLM and does not claim to perform unrestricted AI reasoning, live web research, fact-checking, or source verification. With no model inference service or local model runtime, those capabilities cannot honestly be provided by a static Vercel deployment.

For stronger generative writing, connect a model runtime in a future release. Options include a locally hosted Ollama-compatible endpoint for development or a hosted inference provider behind a server-side adapter. A large pretrained model cannot be hosted as a normal Vercel static frontend; inference requires compute, memory and model weights. Never expose private API keys in browser code.

## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Build and test

```bash
npm run build
npm test
```

## Deploy to Vercel

Import this GitHub repository into Vercel. Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`. No environment variables are needed.

## Project structure

- `src/App.jsx` — editor, preview, slide management and PowerPoint export
- `src/engine.js` — deterministic slide-structure and text distribution engine
- `src/styles.css` — responsive UI and slide themes
- `src/main.jsx` — application entry point

## Quality and responsible use

Generated material is a starting draft. Review factual statements, insert credible references, and check slide readability before presenting. The app does not invent citations or imply that source claims have been verified.

## License

MIT
