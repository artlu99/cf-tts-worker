#!/usr/bin/env bun
/**
 * Sample all known TTS voices. Requires wrangler dev server running (localhost:8787).
 * Outputs: out/<model>-<speaker>.ogg
 */

import { TTS_SPEAKERS } from "../src/index.ts";

const BASE = "http://localhost:8787";
const OUT_DIR = "out";

function article(accent: string): string {
	const c = accent[0]?.toLowerCase() ?? "";
	return /[aeiou]/.test(c) ? "an" : "a";
}

function buildSampleText(speaker: { id: string; gender: string; accent: string }): string {
	const name = speaker.id.charAt(0).toUpperCase() + speaker.id.slice(1);
	const gender = speaker.gender === "feminine" ? "female" : "male";
	const art = article(speaker.accent);
	return `Hello, I am ${name} and I am a ${gender} with ${art} ${speaker.accent} accent`;
}

type ModelKey = keyof typeof TTS_SPEAKERS;

async function main() {
	await import("node:fs/promises").then((fs) => fs.mkdir(OUT_DIR, { recursive: true }));

	const voices: { model: ModelKey; speaker: { id: string; gender: string; accent: string } }[] = [];
	for (const model of Object.keys(TTS_SPEAKERS) as ModelKey[]) {
		const config = TTS_SPEAKERS[model];
		const seen = new Set<string>();
		for (const cat of config.categories) {
			for (const s of cat.speakers) {
				if (!seen.has(s.id)) {
					seen.add(s.id);
					voices.push({ model, speaker: s });
				}
			}
		}
	}

	console.log(`Generating ${voices.length} voice samples...`);

	for (let i = 0; i < voices.length; i++) {
		const { model, speaker } = voices[i];
		const text = buildSampleText(speaker);
		const filename = `${OUT_DIR}/${model}-${speaker.id}.ogg`;

		try {
			const res = await fetch(`${BASE}/echo`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ text, model, speaker: speaker.id }),
			});

			if (!res.ok) {
				const err = await res.json().catch(() => ({}));
				console.error(`[${i + 1}/${voices.length}] ${model}/${speaker.id}: ${res.status} ${(err as { error?: string }).error ?? res.statusText}`);
				continue;
			}

			const buf = await res.arrayBuffer();
			await Bun.write(filename, buf);
			console.log(`[${i + 1}/${voices.length}] ${filename}`);
		} catch (e) {
			console.error(`[${i + 1}/${voices.length}] ${model}/${speaker.id}:`, e);
		}
	}

	console.log("Done.");
}

main();
