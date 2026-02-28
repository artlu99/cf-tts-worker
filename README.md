# cf-tts-worker

Cloudflare Workers TTS (Text-to-Speech) service using Workers AI (Deepgram Aura).

## Setup

```bash
bun install
```

For local development, copy `.dev.vars.example` to `.dev.vars` and set your `SECRET` (Bearer token):

```bash
cp .dev.vars.example .dev.vars
# Edit .dev.vars: SECRET=your-token
```

For production: `wrangler secret put SECRET`

## Development

```bash
bun dev
```

Server runs at http://localhost:8787.

## Deploy

```bash
bun deploy
```

## API

OpenAPI-compliant, end-to-end type-safe.

- **Discovery:** `GET /openapi.json` — OpenAPI 3.0 spec
- **Docs UI:** `GET /docs` — Scalar API reference (interactive, with auth)
- **LLM docs:** `GET /llms.txt` — Markdown API reference for LLMs ([llmstxt.org](https://llmstxt.org))
- **Test UI:** `GET /` — HTML form for manual testing

### POST /echo

Convert text to speech. Outputs OGG Opus (Discord-friendly). **Requires Bearer auth.**

**Request:**
```json
{
  "text": "Hello from Cloudflare Workers AI!",
  "model": "aura-1",
  "speaker": "luna"
}
```

**Parameters:**
- `text` (required): The text to convert to speech
- `model` (optional): `aura-2-en` | `aura-2-es` | `aura-1` (default: `aura-1`)
- `speaker` (optional): Voice ID (model-specific; see `x-speaker-catalog` in OpenAPI or UI at `/`)

**Response:**
- Content-Type: `audio/ogg`
- Headers: `x-model`, `x-input-text`

**Example:**
```bash
curl -X POST http://localhost:8787/echo \
  -H 'Content-Type: application/json' \
  -H 'Authorization: Bearer YOUR_SECRET' \
  -d '{"text": "Hello world!"}' \
  -o output.ogg
```

## Available Models

| Model | Key | Pricing | Notes |
|-------|-----|---------|-------|
| Deepgram Aura-2 English | `aura-2-en` | $0.03 per 1k characters | 40 speakers |
| Deepgram Aura-2 Spanish | `aura-2-es` | $0.03 per 1k characters | 10 speakers |
| Deepgram Aura-1 | `aura-1` | $0.015 per 1k characters | 12 speakers |

Voice catalog (id, gender, accent) is in the OpenAPI spec under `speaker.x-speaker-catalog`. See [Deepgram TTS docs](https://developers.deepgram.com/docs/tts-models#aura-2-all-available-english-voices).

## Scripts

| Command | Description |
|---------|-------------|
| `bun dev` | Start local development server |
| `bun deploy` | Deploy to Cloudflare |
| `bun run echo` | Quick TTS test (saves to `out/`; dev server + Bearer auth required) |
| `bun run sample-all-voices` | Generate sample audio for all voices (dev server must be running) |
| `bun wrangler:types` | Generate Worker TypeScript types |
| `bun run generate` | Regenerate OpenAPI spec (runs on postinstall) |
