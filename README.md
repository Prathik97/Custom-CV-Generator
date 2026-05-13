# CV Agent

A CV customisation agent that tailors your CV to any job description using Claude AI.

## What it does

1. Paste a Job Description
2. Agent parses role signals, keywords, and seniority expectations
3. Selects the most relevant projects from your project bank
4. Rewrites bullets using JD language and STAR+Impact format
5. Customises the summary for that specific company and role
6. Downloads a ready-to-use `.docx` file

## Setup

### Prerequisites

- Node.js v18+ (use `nvm use 18` if needed)
- An [Anthropic API key](https://console.anthropic.com)

### Install & run

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) and enter your Anthropic API key when prompted. The key is stored in `localStorage` only — never sent anywhere except the Anthropic API.

Alternatively, create a `.env` file:

```
VITE_ANTHROPIC_API_KEY=sk-ant-...
```

## Tech stack

- React + Vite
- Claude API (`claude-sonnet-4-20250514`)
- `docx` npm package for Word document generation
