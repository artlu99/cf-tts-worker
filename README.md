# cf-tts-worker

Cloudflare Workers TTS (Text-to-Speech) service using Workers AI.

## Setup

```bash
bun install
```

## Development

```bash
bun dev
```

## Deploy

```bash
bun deploy
```

## API

OpenAPI-compliant, end-to-end type-safe.

- **Discovery:** `GET /openapi.json` — OpenAPI 3.0 spec
- **Docs UI:** `GET /docs` — Scalar API reference (interactive)
- **LLM docs:** `GET /llms.txt` — Markdown API reference for LLMs ([llmstxt.org](https://llmstxt.org))
- **Type-safe client:** Types are generated automatically on `bun install` (no server needed)

### POST /echo

Convert text to speech. Outputs OGG Opus (Discord-friendly).

**Request:**
```json
{
  "text": "Hello from Cloudflare Workers AI!",
  "model": "aura-2-en",
  "speaker": "luna"
}
```

**Parameters:**
- `text` (required): The text to convert to speech
- `model` (optional): `aura-2-en` | `aura-2-es` | `aura-1` (default: `aura-2-en`)
- `speaker` (optional): Voice ID (model-specific, see UI at `/`)

**Response:**
- Content-Type: `audio/ogg`
- Headers: `x-model`, `x-input-text`

**Example:**
```bash
curl -X POST http://localhost:8787/echo \
  -H 'Content-Type: application/json' \
  -d '{"text": "Hello world!"}' \
  -o output.ogg
```

## Available Models

| Model | Key | Pricing | Notes |
|-------|-----|---------|-------|
| Deepgram Aura-2 English | `aura-2-en` | $0.03 per 1k characters | Latest English TTS, 40 speakers |
| Deepgram Aura-2 Spanish | `aura-2-es` | $0.03 per 1k characters | Latest Spanish TTS, 10 speakers |
| Deepgram Aura-1 | `aura-1` | $0.015 per 1k characters | Previous generation, 12 speakers |

## Deepgram Voices

descriptions here

https://developers.deepgram.com/docs/tts-models#aura-2-all-available-english-voices

## Scripts

| Command | Description |
|---------|-------------|
| `bun dev` | Start local development server |
| `bun deploy` | Deploy to Cloudflare |
| `bun run echo` | Test the TTS endpoint (saves to output.ogg) |
| `bun wrangler:types` | Generate Worker TypeScript types |
| `bun run generate` | Regenerate OpenAPI spec + client types (runs on postinstall) |
