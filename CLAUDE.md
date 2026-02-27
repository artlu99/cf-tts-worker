# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a **Cloudflare Workers** project for a Text-to-Speech (TTS) service, deployed to Cloudflare's edge network. Uses Bun as the JavaScript runtime and package manager.

## Development Commands

```bash
bun install          # Install dependencies
bun run dev          # Start local dev server at localhost:8787
bun test             # Run tests with Vitest
bun run deploy       # Deploy to Cloudflare Workers
bun run cf-typegen   # Generate TypeScript types after modifying wrangler.jsonc bindings
```

## Architecture

```
src/index.ts         # Main worker entry point (ExportedHandler<Env>)
test/index.spec.ts   # Tests using @cloudflare/vitest-pool-workers
wrangler.jsonc       # Cloudflare Worker configuration (bindings, compatibility flags)
```

The worker exports a `fetch` handler that receives `(request, env, ctx)`. Bind resources in `wrangler.jsonc` and regenerate types with `bun run cf-typegen`.

## Bun Usage

Default to using Bun instead of Node.js:

- `bun <file>` instead of `node <file>` or `ts-node <file>`
- `bun test` instead of `jest` or `vitest` (note: this project uses `vitest` via `bun test`)
- `bun install` instead of `npm install`
- `bun run <script>` instead of `npm run <script>`
- `bunx <package> <command>` instead of `npx <package> <command>`
- Bun automatically loads .env, so don't use dotenv

## Cloudflare Workers Notes

- **Node.js compatibility**: Enabled via `nodejs_compat` flag
- **Always fetch current docs** before Workers, KV, R2, D1, Durable Objects, Queues, Vectorize, AI, or Agents SDK tasks: https://developers.cloudflare.com/workers/
- **Limits**: Retrieve from each product's `/platform/limits/` page
- **Error 1102**: CPU/memory exceeded - check `/workers/platform/limits/`
- **MCP**: `https://docs.mcp.cloudflare.com/mcp`
