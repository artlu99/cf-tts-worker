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

### POST /echo

Convert text to speech.

**Request:**
```json
{
  "text": "Hello from Cloudflare Workers AI!",
  "model": "aura-2-en"
}
```

**Parameters:**
- `text` (required): The text to convert to speech
- `model` (optional): The TTS model to use (defaults to `aura-2-en`)
- `lang` (optional): Language code for MeloTTS (e.g., `"en"`, `"fr"`, `"zh"`)

**Response:**
- Content-Type: `audio/mpeg`
- Headers: `x-model`, `x-input-text`

**Example:**
```bash
curl -X POST http://localhost:8787/echo \
  -H 'Content-Type: application/json' \
  -d '{"text": "Hello world!"}' \
  -o output.mp3
```

## Available Models

| Model | Key | Pricing | Notes |
|-------|-----|---------|-------|
| Deepgram Aura-2 English | `aura-2-en` | $0.03 per 1k characters | Latest English TTS, 40 speakers |
| Deepgram Aura-2 Spanish | `aura-2-es` | $0.03 per 1k characters | Latest Spanish TTS, 10 speakers |
| Deepgram Aura-1 | `aura-1` | $0.015 per 1k characters | Previous generation, 12 speakers |
| MyShell.ai MeloTTS | `melotts` | $0.0002 per audio minute | Multilingual, supports `lang` parameter* |

*Note: MeloTTS supports multiple languages via the `lang` parameter (e.g., `"en"`, `"fr"`, `"zh"`). The API automatically handles the different input format and base64-encoded responses.

## Deepgram Voices

https://deepgram.com/product/text-to-speech

descriptions here

https://playground.deepgram.com/?endpoint=speak&architecture=aura-2&language=en

## Scripts

| Command | Description |
|---------|-------------|
| `bun dev` | Start local development server |
| `bun deploy` | Deploy to Cloudflare |
| `bun run echo` | Test the TTS endpoint (saves to output.mp3) |
| `bun wrangler:types` | Generate TypeScript types |
