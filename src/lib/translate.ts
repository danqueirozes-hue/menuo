/**
 * Pluggable translation with automatic fallback across up to three
 * providers: Azure Translator, DeepL and Google Translate. Texts are sent
 * in lists (one request per language and chunk, not one per text). Only providers
 * with an API key configured are used at all.
 *
 * The target languages are split between the providers (see
 * PREFERRED_PROVIDER) instead of always hitting the same one first, so
 * their free monthly quotas drain evenly and each provider only sees part
 * of the request volume (fewer 429s). If the preferred provider fails
 * (rate-limited, out of quota, down), the next one is tried immediately for
 * that same call. With no provider configured at all, translation is a
 * no-op: the original text is kept and callers mark it `translated: false`
 * so the UI can be honest about it.
 *
 * The menu's source language is always sent: the owner picked it when
 * creating the menu, and short texts like dish names are exactly where
 * auto-detection guesses wrong.
 */

type TranslateResult = { text: string; translated: boolean; provider?: string };

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Publishing translates in small batches that get retried by the caller
 * (see src/lib/translation-progress.ts) — a pair that fails here just stays
 * untranslated and gets picked up again on the next batch a moment later.
 * So it's better to fail fast than to sit in a long backoff: one stubborn
 * call blocking here for 20+s can push a whole batch past Netlify's edge
 * timeout, which used to abort the client's connection mid-publish even
 * though the server-side work was still completing fine underneath it.
 */
async function fetchWithRetry(
  url: string,
  options: RequestInit,
  maxRetries = 1
): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, options);
    if (res.status !== 429 || attempt >= maxRetries) return res;

    const retryAfter = parseFloat(res.headers.get("retry-after") ?? "");
    const backoffMs = Number.isFinite(retryAfter)
      ? Math.min(retryAfter * 1000, 1500)
      : 500 + Math.random() * 500;

    await sleep(backoffMs);
  }
}

/** Same base language (pt vs pt-BR): sending the source would make the
 * providers treat it as a no-op, so let them auto-detect instead. */
function sameBase(a: string, b: string) {
  return a.split("-")[0] === b.split("-")[0];
}

// Azure's language codes mostly match the plain ISO codes used everywhere
// else in this file, with a few exceptions. Plain "pt" defaults to Brazilian
// Portuguese on Azure, so it needs the explicit Portugal variant — MENUO's
// Portuguese output should always be PT-PT.
const AZURE_LANG_OVERRIDES: Record<string, string> = { zh: "zh-Hans", pt: "pt-pt", "pt-BR": "pt" };
const AZURE_SOURCE_OVERRIDES: Record<string, string> = { zh: "zh-Hans", "pt-BR": "pt" };

async function translateWithAzure(
  texts: string[],
  targetLang: string,
  sourceLang: string | undefined,
  apiKeys: string[],
  region: string | undefined,
  html = false
): Promise<string[]> {
  const to = AZURE_LANG_OVERRIDES[targetLang] ?? targetLang;
  const from = sourceLang && !sameBase(sourceLang, targetLang) ? `&from=${AZURE_SOURCE_OVERRIDES[sourceLang] ?? sourceLang}` : "";

  let lastStatus = 0;
  // Key 2 is the same Azure resource's secondary key: only used when key 1
  // is rejected (rotated or revoked), so a key rotation never stops
  // translation.
  for (const apiKey of apiKeys) {
    const res = await fetchWithRetry(
      `https://api.cognitive.microsofttranslator.com/translate?api-version=3.0&to=${to}${from}${html ? "&textType=html" : ""}`,
      {
        method: "POST",
        headers: {
          "Ocp-Apim-Subscription-Key": apiKey,
          ...(region ? { "Ocp-Apim-Subscription-Region": region } : {}),
          "Content-Type": "application/json",
        },
        body: JSON.stringify(texts.map((Text) => ({ Text }))),
      }
    );
    if (res.ok) {
      const data = (await res.json()) as { translations: { text: string }[] }[];
      return texts.map((t, i) => data[i]?.translations[0]?.text ?? t);
    }
    lastStatus = res.status;
    if (res.status !== 401 && res.status !== 403) break;
  }
  throw new Error(`Azure Translator request failed: ${lastStatus}`);
}

// DeepL's plain "PT" is only kept for backward compatibility and is
// documented as an "unspecified variant" — not reliably PT-PT. MENUO's
// Portuguese output should always be the explicit Portugal variant.
const DEEPL_LANG_OVERRIDES: Record<string, string> = { pt: "PT-PT", "pt-BR": "PT-BR" };

async function translateWithDeepL(
  texts: string[],
  targetLang: string,
  sourceLang: string | undefined,
  apiKey: string,
  html = false
): Promise<string[]> {
  const endpoint = apiKey.endsWith(":fx")
    ? "https://api-free.deepl.com/v2/translate"
    : "https://api.deepl.com/v2/translate";

  const body = new URLSearchParams({
    target_lang: (DEEPL_LANG_OVERRIDES[targetLang] ?? targetLang).toUpperCase(),
  });
  // DeepL source codes are base languages only ("PT", not "PT-BR").
  if (sourceLang && !sameBase(sourceLang, targetLang)) body.set("source_lang", sourceLang.split("-")[0].toUpperCase());
  if (html) body.set("tag_handling", "html");
  for (const t of texts) body.append("text", t);

  const res = await fetchWithRetry(endpoint, {
    method: "POST",
    headers: {
      Authorization: `DeepL-Auth-Key ${apiKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });

  if (!res.ok) {
    throw new Error(`DeepL request failed: ${res.status}`);
  }

  const data = (await res.json()) as {
    translations: { text: string }[];
  };
  return texts.map((t, i) => data.translations[i]?.text ?? t);
}

// Google's plain "pt" is trained predominantly on Brazilian Portuguese.
// MENUO's Portuguese output should always be the explicit Portugal variant.
const GOOGLE_LANG_OVERRIDES: Record<string, string> = { pt: "pt-PT", "pt-BR": "pt-BR" };

async function translateWithGoogle(
  texts: string[],
  targetLang: string,
  sourceLang: string | undefined,
  apiKey: string,
  html = false
): Promise<string[]> {
  const res = await fetchWithRetry(
    `https://translation.googleapis.com/language/translate/v2?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        q: texts,
        target: GOOGLE_LANG_OVERRIDES[targetLang] ?? targetLang,
        ...(sourceLang && !sameBase(sourceLang, targetLang) ? { source: sourceLang.split("-")[0] } : {}),
        format: html ? "html" : "text",
      }),
    }
  );

  if (!res.ok) {
    throw new Error(`Google Translate request failed: ${res.status}`);
  }

  const data = (await res.json()) as {
    data: { translations: { translatedText: string }[] };
  };
  return texts.map((t, i) => data.data.translations[i]?.translatedText ?? t);
}

type ProviderName = "Azure" | "DeepL" | "Google";
type Provider = {
  name: ProviderName;
  /** Most texts and characters one request may carry (documented limits:
   * DeepL 50 texts, Google 128, Azure 1,000 texts / 50,000 characters;
   * kept below them for margin). */
  maxTexts: number;
  maxChars: number;
  /** html: texts are HTML; spans marked translate="no" stay as they are (glossary). */
  run: (texts: string[], targetLang: string, sourceLang: string | undefined, html?: boolean) => Promise<string[]>;
};

/** Which provider tries each target language first, so the three free
 * quotas drain evenly: DeepL (1M characters/month) takes the major European
 * languages it is strongest at, Google (500k/month, the smallest) four
 * languages, and Azure (2M/month, the largest) everything else. A preferred
 * provider without a key configured is simply skipped, and every other
 * configured provider remains the fallback for every language. */
const PREFERRED_PROVIDER: Record<string, ProviderName> = {
  fr: "DeepL", de: "DeepL", es: "DeepL", it: "DeepL", pt: "DeepL", "pt-BR": "DeepL", nl: "DeepL", pl: "DeepL",
  hi: "Google", th: "Google", vi: "Google", sw: "Google",
};

/** Built fresh per call so env var changes apply without surprises, and so
 * only providers that actually have a key configured are included. */
function configuredProviders(): Provider[] {
  const providers: Provider[] = [];

  const azureKeys = [process.env.AZURE_TRANSLATOR_KEY, process.env.AZURE_TRANSLATOR_KEY_2].filter(
    (k): k is string => Boolean(k)
  );
  if (azureKeys.length) {
    const region = process.env.AZURE_TRANSLATOR_REGION;
    providers.push({
      name: "Azure",
      maxTexts: 100,
      maxChars: 40_000,
      run: (texts, lang, src, html) => translateWithAzure(texts, lang, src, azureKeys, region, html),
    });
  }

  const deeplKey = process.env.DEEPL_API_KEY;
  if (deeplKey) {
    providers.push({
      name: "DeepL",
      maxTexts: 50,
      maxChars: 40_000,
      run: (texts, lang, src, html) => translateWithDeepL(texts, lang, src, deeplKey, html),
    });
  }

  const googleKey = process.env.GOOGLE_TRANSLATE_API_KEY;
  if (googleKey) {
    providers.push({
      name: "Google",
      maxTexts: 100,
      maxChars: 25_000,
      run: (texts, lang, src, html) => translateWithGoogle(texts, lang, src, googleKey, html),
    });
  }

  return providers;
}

function providersFor(targetLang: string): Provider[] {
  const all = configuredProviders();
  const first = PREFERRED_PROVIDER[targetLang] ?? "Azure";
  return [...all.filter((p) => p.name === first), ...all.filter((p) => p.name !== first)];
}

/** Splits texts into consecutive chunks that respect a provider's limits. */
function chunk(texts: string[], maxTexts: number, maxChars: number): string[][] {
  const chunks: string[][] = [];
  let current: string[] = [];
  let chars = 0;
  for (const t of texts) {
    if (current.length && (current.length >= maxTexts || chars + t.length > maxChars)) {
      chunks.push(current);
      current = [];
      chars = 0;
    }
    current.push(t);
    chars += t.length;
  }
  if (current.length) chunks.push(current);
  return chunks;
}

export type TranslateManyResult = { texts: string[]; translated: boolean; provider?: ProviderName };

/** Translates many texts into one language with as few requests as each
 * provider allows (one request per chunk instead of one per text). All or
 * nothing: if no provider manages the whole list, the originals come back
 * with `translated: false` and the caller retries them on the next batch.
 * Blank texts are passed through untouched and never sent. */
export async function translateMany(
  texts: string[],
  targetLang: string,
  sourceLang?: string,
  options: { html?: boolean } = {}
): Promise<TranslateManyResult> {
  const indexes = texts.map((t, i) => (t.trim() ? i : -1)).filter((i) => i >= 0);
  if (!indexes.length) return { texts, translated: false };
  const toSend = indexes.map((i) => texts[i]);

  for (const provider of providersFor(targetLang)) {
    try {
      const out: string[] = [];
      for (const part of chunk(toSend, provider.maxTexts, provider.maxChars)) {
        out.push(...(await provider.run(part, targetLang, sourceLang, options.html)));
      }
      const result = [...texts];
      indexes.forEach((i, k) => (result[i] = out[k]));
      return { texts: result, translated: true, provider: provider.name };
    } catch (err) {
      console.error(`[translate] ${provider.name} failed for "${targetLang}":`, err);
      // fall through to the next configured provider
    }
  }

  return { texts, translated: false };
}

export async function translateText(
  text: string,
  targetLang: string,
  sourceLang?: string
): Promise<TranslateResult> {
  const r = await translateMany([text], targetLang, sourceLang);
  return { text: r.texts[0], translated: r.translated, provider: r.provider };
}

export function hasTranslationProvider(): boolean {
  return Boolean(
    process.env.AZURE_TRANSLATOR_KEY ||
      process.env.AZURE_TRANSLATOR_KEY_2 ||
      process.env.DEEPL_API_KEY ||
      process.env.GOOGLE_TRANSLATE_API_KEY
  );
}
