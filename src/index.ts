import { createRoute, OpenAPIHono, z } from "@hono/zod-openapi";
import { apiReference } from "@scalar/hono-api-reference";
import { createMarkdownFromOpenApi } from "@scalar/openapi-to-markdown";

const MAX_BODY_SIZE = 1024 * 1024; // 1MB limit

const TTS_MODELS = {
	"aura-2-en": "@cf/deepgram/aura-2-en",
	"aura-2-es": "@cf/deepgram/aura-2-es",
	"aura-1": "@cf/deepgram/aura-1",
} as const;

type TTSModelKey = keyof typeof TTS_MODELS;

// Speakers per model with categorization (from Deepgram docs)
const TTS_SPEAKERS = {
	"aura-2-en": {
		default: "luna",
		categories: [
			{
				name: "Featured",
				speakers: [
					{ id: "thalia", gender: "feminine", accent: "American", desc: "Clear, Confident, Energetic" },
					{ id: "andromeda", gender: "feminine", accent: "American", desc: "Casual, Expressive" },
					{ id: "helena", gender: "feminine", accent: "American", desc: "Caring, Natural, Friendly" },
					{ id: "apollo", gender: "masculine", accent: "American", desc: "Confident, Casual" },
					{ id: "arcas", gender: "masculine", accent: "American", desc: "Natural, Smooth, Clear" },
					{ id: "aries", gender: "masculine", accent: "American", desc: "Warm, Energetic, Caring" },
				],
			},
			{
				name: "All Voices",
				speakers: [
					{ id: "luna", gender: "feminine", accent: "American", desc: "Friendly, Natural, Engaging" },
					{ id: "stella", gender: "feminine", accent: "American", desc: "Clear, Professional" },
					{ id: "asteria", gender: "feminine", accent: "American", desc: "Clear, Confident, Energetic" },
					{ id: "athena", gender: "feminine", accent: "American", desc: "Calm, Smooth, Professional" },
					{ id: "aurora", gender: "feminine", accent: "American", desc: "Cheerful, Expressive" },
					{ id: "callista", gender: "feminine", accent: "American", desc: "Clear, Energetic, Professional" },
					{ id: "cora", gender: "feminine", accent: "American", desc: "Smooth, Melodic, Caring" },
					{ id: "cordelia", gender: "feminine", accent: "American", desc: "Approachable, Warm" },
					{ id: "delia", gender: "feminine", accent: "American", desc: "Casual, Friendly, Cheerful" },
					{ id: "electra", gender: "feminine", accent: "American", desc: "Professional, Engaging" },
					{ id: "harmonia", gender: "feminine", accent: "American", desc: "Empathetic, Clear, Calm" },
					{ id: "hera", gender: "feminine", accent: "American", desc: "Smooth, Warm, Professional" },
					{ id: "iris", gender: "feminine", accent: "American", desc: "Cheerful, Positive" },
					{ id: "janus", gender: "feminine", accent: "American (Southern)", desc: "Smooth, Trustworthy" },
					{ id: "juno", gender: "feminine", accent: "American", desc: "Natural, Engaging, Melodic" },
					{ id: "minerva", gender: "feminine", accent: "American", desc: "Positive, Friendly, Natural" },
					{ id: "ophelia", gender: "feminine", accent: "American", desc: "Expressive, Enthusiastic" },
					{ id: "pandora", gender: "feminine", accent: "British", desc: "Smooth, Calm, Melodic" },
					{ id: "phoebe", gender: "feminine", accent: "American", desc: "Energetic, Warm, Casual" },
					{ id: "vesta", gender: "feminine", accent: "American", desc: "Natural, Expressive, Patient" },
					{ id: "amalthea", gender: "feminine", accent: "Filipino", desc: "Engaging, Natural, Cheerful" },
					{ id: "theia", gender: "feminine", accent: "Australian", desc: "Expressive, Polite, Sincere" },
					{ id: "hermes", gender: "masculine", accent: "American", desc: "Expressive, Engaging" },
					{ id: "orion", gender: "masculine", accent: "American", desc: "Approachable, Comfortable" },
					{ id: "orpheus", gender: "masculine", accent: "American", desc: "Professional, Clear, Trustworthy" },
					{ id: "perseus", gender: "masculine", accent: "American", desc: "Confident, Professional" },
					{ id: "atlas", gender: "masculine", accent: "American", desc: "Enthusiastic, Confident" },
					{ id: "zeus", gender: "masculine", accent: "American", desc: "Deep, Trustworthy, Smooth" },
					{ id: "draco", gender: "masculine", accent: "British", desc: "Warm, Approachable, Baritone" },
					{ id: "hyperion", gender: "masculine", accent: "Australian", desc: "Caring, Warm, Empathetic" },
					{ id: "jupiter", gender: "masculine", accent: "American", desc: "Expressive, Knowledgeable" },
					{ id: "mars", gender: "masculine", accent: "American", desc: "Smooth, Patient, Baritone" },
					{ id: "neptune", gender: "masculine", accent: "American", desc: "Professional, Patient, Polite" },
					{ id: "odysseus", gender: "masculine", accent: "American", desc: "Calm, Smooth, Professional" },
					{ id: "pluto", gender: "masculine", accent: "American", desc: "Smooth, Calm, Empathetic" },
					{ id: "saturn", gender: "masculine", accent: "American", desc: "Knowledgeable, Confident" },
					{ id: "selene", gender: "feminine", accent: "American", desc: "Expressive, Engaging, Energetic" },
				],
			},
		],
	},
	"aura-2-es": {
		default: "celeste",
		categories: [
			{
				name: "Featured",
				speakers: [
					{ id: "celeste", gender: "feminine", accent: "Colombian", desc: "Clear, Energetic, Friendly" },
					{ id: "estrella", gender: "feminine", accent: "Mexican", desc: "Approachable, Natural, Calm" },
					{ id: "nestor", gender: "masculine", accent: "Peninsular", desc: "Calm, Professional, Clear" },
				],
			},
			{
				name: "All Voices",
				speakers: [
					{ id: "aquila", gender: "masculine", accent: "Latin American", desc: "Expressive, Enthusiastic" },
					{ id: "alvaro", gender: "masculine", accent: "Peninsular", desc: "Calm, Professional, Clear" },
					{ id: "carina", gender: "feminine", accent: "Peninsular", desc: "Professional, Energetic" },
					{ id: "diana", gender: "feminine", accent: "Peninsular", desc: "Professional, Confident" },
					{ id: "selena", gender: "feminine", accent: "Latin American", desc: "Approachable, Casual, Friendly" },
					{ id: "javier", gender: "masculine", accent: "Mexican", desc: "Approachable, Professional" },
					{ id: "sirio", gender: "masculine", accent: "Mexican", desc: "Calm, Professional, Empathetic" },
					{ id: "agustina", gender: "feminine", accent: "Peninsular", desc: "Calm, Clear, Expressive" },
					{ id: "antonia", gender: "feminine", accent: "Argentine", desc: "Approachable, Enthusiastic" },
					{ id: "gloria", gender: "feminine", accent: "Colombian", desc: "Casual, Clear, Natural" },
					{ id: "luciano", gender: "masculine", accent: "Mexican", desc: "Charismatic, Cheerful" },
					{ id: "olivia", gender: "feminine", accent: "Mexican", desc: "Calm, Casual, Warm" },
					{ id: "silvia", gender: "feminine", accent: "Peninsular", desc: "Charismatic, Clear, Warm" },
					{ id: "valerio", gender: "masculine", accent: "Mexican", desc: "Deep, Knowledgeable" },
				],
			},
		],
	},
	"aura-1": {
		default: "angus",
		categories: [
			{
				name: "All Voices",
				speakers: [
					{ id: "angus", gender: "masculine", accent: "Irish", desc: "Warm, Friendly, Natural" },
					{ id: "luna", gender: "feminine", accent: "American", desc: "Friendly, Natural, Engaging" },
					{ id: "stella", gender: "feminine", accent: "American", desc: "Clear, Professional" },
					{ id: "asteria", gender: "feminine", accent: "American", desc: "Clear, Confident, Energetic" },
					{ id: "athena", gender: "feminine", accent: "British", desc: "Calm, Smooth, Professional" },
					{ id: "hera", gender: "feminine", accent: "American", desc: "Smooth, Warm, Professional" },
					{ id: "orion", gender: "masculine", accent: "American", desc: "Approachable, Comfortable" },
					{ id: "arcas", gender: "masculine", accent: "American", desc: "Natural, Smooth, Clear" },
					{ id: "perseus", gender: "masculine", accent: "American", desc: "Confident, Professional" },
					{ id: "orpheus", gender: "masculine", accent: "American", desc: "Professional, Clear, Trustworthy" },
					{ id: "helios", gender: "masculine", accent: "British", desc: "Professional, Clear, Confident" },
					{ id: "zeus", gender: "masculine", accent: "American", desc: "Deep, Trustworthy, Smooth" },
				],
			},
		],
	},
} as const;

export { TTS_SPEAKERS };

// --- OpenAPI schemas ---
const TTSRequestSchema = z
	.object({
		text: z.string().min(1).openapi({ example: "Hello from Cloudflare Workers AI!", description: "Text to convert to speech" }),
		model: z.enum(["aura-2-en", "aura-2-es", "aura-1"]).optional().openapi({ default: "aura-2-en", description: "TTS model" }),
		speaker: z.string().optional().openapi({ description: "Speaker voice ID (model-specific)" }),
	})
	.openapi("TTSRequest");

const ErrorSchema = z.object({ error: z.string() }).openapi("Error");

const ttsRoute = createRoute({
	method: "post",
	path: "/echo",
	request: {
		body: {
			content: {
				"application/json": {
					schema: TTSRequestSchema,
				},
			},
			required: true,
		},
	},
	responses: {
		200: {
			content: {
				"audio/ogg": {
					schema: z.string().openapi({ format: "binary", description: "OGG Opus audio stream" }) as never,
				},
			},
			description: "Generated audio (OGG Opus). Response headers: x-model, x-input-text",
		},
		400: {
			content: { "application/json": { schema: ErrorSchema } },
			description: "Bad request",
		},
		413: {
			content: { "application/json": { schema: ErrorSchema } },
			description: "Request body too large",
		},
	},
});

const app = new OpenAPIHono<{ Bindings: Env }>();

// Body size check middleware
app.use("/echo", async (c, next) => {
	const cl = c.req.header("content-length");
	if (cl && parseInt(cl, 10) > MAX_BODY_SIZE) {
		return c.json({ error: "Request body too large" }, 413);
	}
	await next();
});

app.openapi(ttsRoute, async (c) => {
	const body = c.req.valid("json" as "json");
	const { text, model, speaker } = body;
	const modelKey: TTSModelKey = (model ?? "aura-2-en") as TTSModelKey;
	const modelId = TTS_MODELS[modelKey];

	if (!modelId) {
		return c.json(
			{ error: `Invalid model. Available models: ${Object.keys(TTS_MODELS).join(", ")}` },
			400,
		);
	}

	const speakerConfig = TTS_SPEAKERS[modelKey];
	const speakerId = speaker ?? speakerConfig.default;

	// Worker AI types are strict per-model; we validate modelKey at runtime
	const result = await (c.env.AI.run as (id: string, input: object) => unknown)(modelId, {
		text,
		speaker: speakerId,
		encoding: "opus",
		container: "ogg",
	});

	return new Response(result as unknown as ReadableStream, {
		headers: {
			"content-type": "audio/ogg",
			"x-model": modelId,
			"x-input-text": text,
		},
	});
});

const OPENAPI_DOC_CONFIG = {
	openapi: "3.0.0",
	info: {
		title: "cf-tts-worker",
		version: "1.0.0",
		description: "Cloudflare Workers AI Text-to-Speech API. Outputs OGG Opus (Discord-friendly).",
	},
} as const;

// OpenAPI spec
app.doc("/openapi.json", OPENAPI_DOC_CONFIG);

// Scalar API documentation UI
app.get("/docs", apiReference({ url: "/openapi.json", pageTitle: "cf-tts-worker API" }));

// LLM-friendly API docs (llmstxt.org convention)
app.get("/llms.txt", async (c) => {
	const doc = app.getOpenAPIDocument(OPENAPI_DOC_CONFIG);
	const markdown = await createMarkdownFromOpenApi(doc as unknown as Record<string, unknown>);
	return c.text(markdown, 200, {
		"Content-Type": "text/plain; charset=utf-8",
	});
});

// 404 handler: JSON with path + docs link
app.notFound((c) =>
	c.json(
		{
			error: "Not Found",
			path: new URL(c.req.url).pathname,
			docs: "/docs",
		},
		404,
	),
);

// GET / - HTML form for testing
app.get("/", (c) => {
	const speakersJson = JSON.stringify(TTS_SPEAKERS);
	return c.html(
		`<!DOCTYPE html>
<html lang="en">
<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1.0">
	<title>TTS Worker</title>
	<style>
		body { font-family: system-ui, sans-serif; max-width: 700px; margin: 40px auto; padding: 0 20px; }
		textarea { width: 100%; height: 100px; margin-bottom: 10px; }
		select, button { padding: 10px; margin-bottom: 10px; width: 100%; box-sizing: border-box; }
		button { cursor: pointer; background: #0070f3; color: white; border: none; font-size: 16px; }
		button:hover { background: #0051a8; }
		button:disabled { background: #ccc; cursor: not-allowed; }
		.confirm { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
		.confirm input { width: 20px; height: 20px; }
		.error { color: red; margin-top: 10px; }
		.loading { color: #666; }
		label { font-weight: bold; display: block; margin-bottom: 5px; }
		.form-group { margin-bottom: 15px; }
		.speaker-container { max-height: 350px; overflow-y: auto; border: 1px solid #ccc; border-radius: 5px; }
		.speaker-category { padding: 10px; border-bottom: 1px solid #eee; }
		.speaker-category:last-child { border-bottom: none; }
		.category-header { font-weight: bold; font-size: 14px; color: #333; margin-bottom: 8px; padding-bottom: 5px; border-bottom: 1px solid #ddd; }
		.speaker-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }
		.speaker-option { display: flex; align-items: flex-start; gap: 6px; padding: 6px; border-radius: 4px; cursor: pointer; }
		.speaker-option:hover { background: #f5f5f5; }
		.speaker-option input { width: 16px; height: 16px; margin-top: 2px; flex-shrink: 0; }
		.speaker-info { flex: 1; min-width: 0; }
		.speaker-name { font-weight: 600; font-size: 13px; color: #222; text-transform: capitalize; }
		.speaker-meta { font-size: 11px; color: #666; margin-top: 1px; }
		.speaker-desc { font-size: 11px; color: #888; font-style: italic; margin-top: 1px; }
		.speaker-option.selected { background: #e6f4ff; }
		.help-text { font-size: 12px; color: #666; margin-top: 5px; }
	</style>
</head>
<body>
	<h1>Cloudflare AI TTS Worker</h1>
	<p><a href="/docs">OpenAPI (Scalar)</a></p>
	<form id="tts-form">
		<div class="form-group">
			<label for="text">Text to speech:</label>
			<textarea id="text" name="text" placeholder="Enter text to convert to speech..." required>Hello from Cloudflare Workers AI!</textarea>
		</div>

		<div class="form-group">
			<label for="model">Model:</label>
			<select id="model" name="model">
				<option value="aura-2-en">aura-2-en (English, $0.03/1k chars)</option>
				<option value="aura-2-es">aura-2-es (Spanish, $0.03/1k chars)</option>
				<option value="aura-1">aura-1 (English, $0.015/1k chars)</option>
			</select>
		</div>

		<div class="form-group">
			<label>Speaker:</label>
			<div id="speaker-container" class="speaker-container"></div>
			<p class="help-text">Default speaker is pre-selected. Click to change.</p>
		</div>

		<div class="confirm">
			<input type="checkbox" id="confirm" name="confirm">
			<label for="confirm">dangerously-skip-permissions</label>
		</div>

		<button type="submit" id="submit-btn">Generate Audio</button>
	</form>
	<div id="status"></div>

	<script>
		const SPEAKERS = ${speakersJson};

		const modelSelect = document.getElementById('model');
		const speakerContainer = document.getElementById('speaker-container');
		const form = document.getElementById('tts-form');
		const confirm = document.getElementById('confirm');
		const status = document.getElementById('status');
		const submitBtn = document.getElementById('submit-btn');

		function updateSpeakers() {
			const model = modelSelect.value;
			const config = SPEAKERS[model];
			speakerContainer.innerHTML = '';

			config.categories.forEach(category => {
				const categoryDiv = document.createElement('div');
				categoryDiv.className = 'speaker-category';

				const header = document.createElement('div');
				header.className = 'category-header';
				header.textContent = category.name;
				categoryDiv.appendChild(header);

				const grid = document.createElement('div');
				grid.className = 'speaker-grid';

				category.speakers.forEach(speaker => {
					const optionDiv = document.createElement('div');
					optionDiv.className = 'speaker-option';

					const input = document.createElement('input');
					input.type = 'radio';
					input.name = 'speaker';
					input.id = 'speaker-' + speaker.id;
					input.value = speaker.id;
					if (speaker.id === config.default) {
						input.checked = true;
						optionDiv.classList.add('selected');
					}

					input.addEventListener('change', () => {
						document.querySelectorAll('.speaker-option').forEach(opt => opt.classList.remove('selected'));
						if (input.checked) optionDiv.classList.add('selected');
					});

					const infoDiv = document.createElement('div');
					infoDiv.className = 'speaker-info';

					const nameSpan = document.createElement('div');
					nameSpan.className = 'speaker-name';
					nameSpan.textContent = speaker.id;
					infoDiv.appendChild(nameSpan);

					const metaSpan = document.createElement('div');
					metaSpan.className = 'speaker-meta';
					metaSpan.textContent = speaker.gender + ' · ' + speaker.accent;
					infoDiv.appendChild(metaSpan);

					const descSpan = document.createElement('div');
					descSpan.className = 'speaker-desc';
					descSpan.textContent = speaker.desc;
					infoDiv.appendChild(descSpan);

					optionDiv.appendChild(input);
					optionDiv.appendChild(infoDiv);

					optionDiv.addEventListener('click', (e) => {
						if (e.target !== input) {
							input.checked = true;
							input.dispatchEvent(new Event('change'));
						}
					});

					grid.appendChild(optionDiv);
				});

				categoryDiv.appendChild(grid);
				speakerContainer.appendChild(categoryDiv);
			});
		}

		modelSelect.addEventListener('change', updateSpeakers);
		updateSpeakers();

		form.addEventListener('submit', async (e) => {
			e.preventDefault();

			if (!confirm.checked) {
				status.innerHTML = '<p class="error">Please check the confirmation box to proceed.</p>';
				return;
			}

			const text = document.getElementById('text').value;
			const model = modelSelect.value;
			const speaker = document.querySelector('input[name="speaker"]:checked')?.value;

			if (!text.trim()) {
				status.innerHTML = '<p class="error">Please enter some text.</p>';
				return;
			}

			status.innerHTML = '<p class="loading">Generating audio...</p>';
			submitBtn.disabled = true;

			try {
				const response = await fetch('/echo', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ text, model, speaker })
				});

				if (!response.ok) {
					const err = await response.json();
					throw new Error(err.error || 'Request failed');
				}

				const blob = await response.blob();
				const contentType = response.headers.get('content-type') || 'audio/ogg';
				const ext = contentType.includes('ogg') ? 'ogg' : 'mp3';
				const speakerId = speaker || 'default';
				const filename = \`tts-\${model}-\${speakerId}-\${Date.now()}.\${ext}\`;

				const url = URL.createObjectURL(blob);
				const a = document.createElement('a');
				a.href = url;
				a.download = filename;
				a.click();
				URL.revokeObjectURL(url);

				status.innerHTML = '<p style="color:green">Downloaded: ' + filename + '</p>';
			} catch (err) {
				status.innerHTML = '<p class="error">Error: ' + err.message + '</p>';
			} finally {
				submitBtn.disabled = false;
			}
		});
	</script>
</body>
</html>`,
	);
});

export { app };
export default {
	async fetch(request: Request, env: Env, _ctx: unknown): Promise<Response> {
		return app.fetch(request, env);
	},
} satisfies ExportedHandler<Env>;
