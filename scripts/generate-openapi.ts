#!/usr/bin/env bun
/**
 * Generate openapi.json from the Hono app (no server required).
 * Run via: bun run scripts/generate-openapi.ts
 */
import { app } from "../src/index";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";

const doc = app.getOpenAPIDocument({
	openapi: "3.0.0",
	info: {
		title: "cf-tts-worker",
		version: "1.0.0",
		description: "Cloudflare Workers AI Text-to-Speech API. Outputs OGG Opus (Discord-friendly).",
	},
});

const outPath = resolve(import.meta.dir, "..", "openapi.json");
writeFileSync(outPath, JSON.stringify(doc, null, 2), "utf-8");
console.log(`Wrote ${outPath}`);
