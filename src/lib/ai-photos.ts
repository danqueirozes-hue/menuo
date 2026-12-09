// AI-generated illustrative dish photos (Cloudflare Workers AI, FLUX.2
// klein). Shared by the app (/api/ai-photos) and the Netlify background
// function (netlify/functions/ai-photos-background.mts), so no "@/..."
// imports here.
import Anthropic from "@anthropic-ai/sdk";

/** Netlify Blobs store holding the generation jobs. */
export const AI_PHOTO_STORE = "ai-photos";

/** Photos an account can generate before it has an active plan, and with one. */
export const AI_PHOTO_LIMIT_FREE = 40;
export const AI_PHOTO_LIMIT_PAID = 300;

/** Dishes handled per click (keeps one background run well under 15 min). */
export const AI_PHOTO_MAX_PER_JOB = 60;

export type AiPhotoDish = { id: string; name: string; description: string; section: string };

/** Written once by /api/ai-photos; each dish's result goes in its own key
 * (`${jobId}/result-${dishId}`), so the background function and the status
 * route never overwrite each other. */
export type AiPhotoJob = {
  userId: string;
  menuId: string;
  dishes: AiPhotoDish[];
  createdAt: string;
};

export type AiPhotoResult = { status: "done"; url: string } | { status: "failed" };

export function aiPhotosConfigured(): boolean {
  return Boolean(process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_API_TOKEN);
}

// FLUX.1 schnell fits Cloudflare's free daily allowance (10,000 "neurons",
// a few dozen per photo). FLUX.2 klein ("@cf/black-forest-labs/flux-2-klein-9b")
// follows dish descriptions better but costs ~1,500 neurons per photo, so it
// needs the paid Workers plan. Switchable without a code change.
const MODEL = process.env.AI_PHOTO_MODEL || "@cf/black-forest-labs/flux-1-schnell";

const STYLE =
  "Professional food photography for a restaurant menu: the dish alone on a simple white plate, " +
  "rustic wooden table, soft natural daylight, shallow depth of field, appetizing and realistic, " +
  "45-degree angle. Only the ingredients named above are visible; no extra garnish, no text, no people, no hands.";

/** Prompt straight from the menu text, used when no visual description is available. */
export function fallbackPrompt(dish: AiPhotoDish): string {
  const parts = [dish.section && `Menu section: ${dish.section}.`, `Dish: ${dish.name}.`];
  if (dish.description) parts.push(`Ingredients: ${dish.description}.`);
  return `${parts.filter(Boolean).join(" ")} ${STYLE}`;
}

/** Prompt from an English visual description of the dish. */
export function describedPrompt(description: string): string {
  return `${description.trim()} ${STYLE}`;
}

/** Generates one 1024×1024 JPEG (FLUX.1 schnell: 2–4 s; FLUX.2 klein: 7–11 s). */
export async function generateDishImage(prompt: string): Promise<ArrayBuffer> {
  // FLUX.2 models only take multipart input; FLUX.1 takes JSON.
  const headers: Record<string, string> = { Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}` };
  let body: FormData | string;
  if (MODEL.includes("flux-2")) {
    body = new FormData();
    body.append("prompt", prompt.slice(0, 2000));
    body.append("width", "1024");
    body.append("height", "1024");
  } else {
    body = JSON.stringify({ prompt: prompt.slice(0, 2000), steps: 8 });
    headers["Content-Type"] = "application/json";
  }
  const res = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/run/${MODEL}`,
    {
      method: "POST",
      headers,
      body,
      signal: AbortSignal.timeout(60_000),
    }
  );
  const json = (await res.json().catch(() => null)) as { success?: boolean; result?: { image?: string }; errors?: unknown } | null;
  if (!res.ok || !json?.success || !json.result?.image) {
    throw new Error(`Cloudflare ${res.status}: ${JSON.stringify(json?.errors ?? null).slice(0, 300)}`);
  }
  const buf = Buffer.from(json.result.image, "base64");
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
}

/** Asks Claude for one short English visual description per dish (what a
 * photographer would see), which the image model follows much better than
 * raw menu text in Italian, Portuguese, etc. */
const DESCRIBE_SYSTEM_PROMPT = `You write prompts for a food-photography image model.
For each dish you get its menu section, name and listed ingredients (any language).
Write one English sentence (max 45 words) describing what the plated dish looks like: the exact pasta/bread/cut shape, the sauce and its colour, how the named ingredients appear (e.g. "crispy cubes of cured pork cheek"), and the traditional way it is served.
Never add ingredients or garnishes that are not listed or not traditional for that dish (no basil unless listed). Do not mention plates, tables, light or camera — that is added separately.
Drinks: describe the glass or bottle and the drink. Return every dish id exactly once.`;

const DESCRIBE_JSON_SCHEMA = {
  type: "object",
  properties: {
    dishes: {
      type: "array",
      items: {
        type: "object",
        properties: { id: { type: "string" }, description: { type: "string" } },
        required: ["id", "description"],
        additionalProperties: false,
      },
    },
  },
  required: ["dishes"],
  additionalProperties: false,
} as const;

function describeInput(dishes: AiPhotoDish[]): string {
  return JSON.stringify(dishes.map((d) => ({ id: d.id, section: d.section, name: d.name, ingredients: d.description })));
}

const DESCRIBE_MODEL = process.env.AI_PHOTO_DESCRIBE_MODEL || "claude-haiku-5-5";

/** English visual descriptions by dish id; empty when Claude isn't available or fails. */
export async function describeDishes(dishes: AiPhotoDish[]): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  if (!process.env.ANTHROPIC_API_KEY || dishes.length === 0) return out;
  try {
    const response = await new Anthropic().beta.messages.create({
      model: DESCRIBE_MODEL,
      max_tokens: 8000,
      system: DESCRIBE_SYSTEM_PROMPT,
      messages: [{ role: "user", content: describeInput(dishes) }],
      output_config: { format: { type: "json_schema", schema: DESCRIBE_JSON_SCHEMA } },
    });
    const text = response.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
    const parsed = JSON.parse(text) as { dishes: { id: string; description: string }[] };
    for (const d of parsed.dishes) if (d.description?.trim()) out.set(d.id, d.description);
  } catch (err) {
    console.error("[ai-photos] describe failed, using the menu text:", err);
  }
  return out;
}
