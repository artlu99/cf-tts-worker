# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Cloudflare Workers TTS service using Workers AI (Deepgram Aura). Uses Bun as runtime and package manager.

## Architecture

```
src/index.ts         # Main worker entry point (ExportedHandler<Env>)
scripts/             # generate-openapi.ts, sample-all-voices.ts
wrangler.jsonc       # AI binding, nodejs_compat
```

Bind resources in `wrangler.jsonc`, then run `bun wrangler:types`.

## Bun Usage

Default to Bun instead of Node.js:

- `bun <file>` instead of `node <file>` or `ts-node <file>`
- `bun install` instead of `npm install`
- `bun run <script>` instead of `npm run <script>`
- `bunx <package> <command>` instead of `npx <package> <command>`
- Bun loads .env automatically; don't use dotenv

## Cloudflare Workers

- **Node.js compatibility**: `nodejs_compat` flag in wrangler.jsonc
- **Fetch current docs** before Workers/KV/R2/D1/DO/Queues/Vectorize/AI tasks: https://developers.cloudflare.com/workers/
- **Limits**: Each product's `/platform/limits/` page
- **MCP**: https://docs.mcp.cloudflare.com/mcp
