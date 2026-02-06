# Odyssey Playground+

A developer prompt workbench for the [Odyssey.ml](https://odyssey.ml) API. Save, organize, and A/B test prompts to find what works best.

**Live Demo:** https://odyssey-playground.vercel.app

## Features

- **Prompt Library** — Save reusable prompts with names, tags, bookmarks, search
- **Script Editor** — Build multi-step scripts (start → interact → end) with timing
- **Link Prompts** — Reference library prompts in steps (stays synced, warns if deleted)
- **Live Preview** — Stream any step, send interact commands in real-time
- **Batch Simulate** — Run full scripts, poll for results, play videos inline
- **A/B Compare** — Test 2-4 prompt variations side-by-side, mark winner
- **History** — Browse past simulations and recordings, refresh expired URLs
- **Export/Import** — Save scripts as JSON, share with team, version control

## Tech Stack

- Vite + React 19 + TypeScript
- [@odysseyml/odyssey](https://www.npmjs.com/package/@odysseyml/odyssey) SDK
- Tailwind CSS v4

## Getting Started

```bash
# Install dependencies
npm install --legacy-peer-deps

# Set your API key
echo "VITE_ODYSSEY_API_KEY=your_key_here" > .env

# Start dev server
npm run dev
```

## How It Works

### Script Editor
Build scripts with multiple steps:
- **START** — Initial scene description (can include reference image)
- **INTERACT** — Changes to the scene mid-stream
- **END** — Automatically added at the final timestamp

### A/B Testing
Compare 2-4 prompt variations:
1. Create variants with different phrasings
2. Run test — all variants render in parallel
3. Review side-by-side, mark winner

### Prompt Library
- Prompts persist in localStorage
- Link prompts to script steps (edit once, update everywhere)
- Search by name, text, or tags
- Bookmark favorites

## SDK Methods Used

| Feature | SDK Method |
|---------|-----------|
| Live preview | `connect()` → `startStream({ prompt, portrait })` |
| Interact mid-stream | `interact({ prompt })` |
| Single script | `simulate({ script, portrait })` |
| A/B test (batch) | `simulate({ scripts: [...], portrait })` |
| Poll status | `getSimulateStatus(jobId)` |
| List past jobs | `listSimulations({ limit, offset })` |
| List recordings | `listStreamRecordings({ limit, offset })` |
| Refresh URL | `getRecording(streamId)` |

## Project Structure

```
src/
├── components/
│   ├── layout/      # AppShell, TabBar, StatusBar
│   ├── sidebar/     # PromptLibrary, PromptCard, PromptForm
│   ├── editor/      # EditorTab, StepList, StepCard, ScriptActions
│   ├── ab/          # ABTab, VariantEditor, ABResults
│   ├── history/     # HistoryTab, SimulationCard, RecordingCard
│   └── player/      # LivePreview, VideoPlayer
├── hooks/           # usePromptLibrary, useScript, usePreview, useSimulation, useABTest, useHistory
├── lib/             # storage, script-builder, json-export
├── types/           # TypeScript interfaces
└── constants/       # defaults, factory functions
```

## License

MIT
