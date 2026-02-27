const MAX_BODY_SIZE = 1024 * 1024; // 1MB limit

const TTS_MODELS = {
	"aura-2-en": "@cf/deepgram/aura-2-en",
	"aura-2-es": "@cf/deepgram/aura-2-es",
	"aura-1": "@cf/deepgram/aura-1",
	melotts: "@cf/myshell-ai/melotts",
} as const;

type TTSModelKey = keyof typeof TTS_MODELS;

interface TTSRequest {
	text: string;
	model?: TTSModelKey;
	lang?: string; // For MeloTTS: language code (e.g., "en", "fr")
}

export default {
	async fetch(request, env, ctx): Promise<Response> {
		const url = new URL(request.url);

		if (url.pathname === "/echo" && request.method === "POST") {
			const contentLength = request.headers.get("content-length");
			if (contentLength && parseInt(contentLength, 10) > MAX_BODY_SIZE) {
				return new Response(
					JSON.stringify({ error: "Request body too large" }),
					{
						status: 413,
						headers: { "content-type": "application/json" },
					},
				);
			}

			let body: TTSRequest;
			try {
				body = await request.json();
			} catch {
				return new Response(JSON.stringify({ error: "Invalid JSON" }), {
					status: 400,
					headers: { "content-type": "application/json" },
				});
			}

			if (!body.text) {
				return new Response(JSON.stringify({ error: 'Missing "text" field' }), {
					status: 400,
					headers: { "content-type": "application/json" },
				});
			}

			const modelKey: TTSModelKey = body.model || "aura-2-en";
			const modelId = TTS_MODELS[modelKey];

			if (!modelId) {
				return new Response(
					JSON.stringify({
						error: `Invalid model. Available models: ${Object.keys(TTS_MODELS).join(", ")}`,
					}),
					{
						status: 400,
						headers: { "content-type": "application/json" },
					},
				);
			}

			// Handle MeloTTS differently (uses `prompt` instead of `text`, may return base64 JSON)
			if (modelKey === "melotts") {
				const result = await env.AI.run(modelId, {
					prompt: body.text,
					lang: body.lang || "en",
				});

				// MeloTTS may return { audio: "base64..." } or binary stream
				if (result && typeof result === "object" && "audio" in result) {
					// Decode base64 and return as binary audio
					const binaryString = atob(result.audio as string);
					const bytes = new Uint8Array(binaryString.length);
					for (let i = 0; i < binaryString.length; i++) {
						bytes[i] = binaryString.charCodeAt(i);
					}
					return new Response(bytes, {
						headers: {
							"content-type": "audio/mpeg",
							"x-model": modelId,
							"x-input-text": body.text,
							"x-lang": body.lang || "en",
						},
					});
				}

				// Fall back to binary stream response
				return new Response(result as unknown as ReadableStream, {
					headers: {
						"content-type": "audio/mpeg",
						"x-model": modelId,
						"x-input-text": body.text,
						"x-lang": body.lang || "en",
					},
				});
			}

			// Deepgram Aura models: output OGG Opus (Discord-friendly, no conversion needed)
			const result = await env.AI.run(modelId, {
				text: body.text,
				encoding: "opus",
				container: "ogg",
			});

			return new Response(result as unknown as ReadableStream, {
				headers: {
					"content-type": "audio/ogg",
					"x-model": modelId,
					"x-input-text": body.text,
				},
			});
		}

		return new Response("Hello World!");
	},
} satisfies ExportedHandler<Env>;
