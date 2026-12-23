/**
 * Pluggable translation with automatic fallback across up to three
 * providers: Azure Translator, DeepL and Google Translate. Only providers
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
  text: string,
  targetLang: string,
  sourceLang: string | undefined,
  apiKeys: string[],
  region: string | undefined
): Promise<string> {
  const to = AZURE_LANG_OVERRIDES[targetLang] ?? targetLang;
  const from = sourceLang && !sameBase(sourceLang, targetLang) ? `&from=${AZURE_SOURCE_OVERRIDES[sourceLang] ?? sourceLang}` : "";

  let lastStatus = 0;
  // Key 2 is the same Azure resource's secondary key: only used when key 1
  // is rejected (rotated or revoked), so a key rotation never stops
  // translation.
  for (const apiKey of apiKeys) {
    const res = await fetchWithRetry(
      `https://api.cognitive.microsofttranslator.com/translate?api-version=3.0&to=${to}${from}`,
      {
        method: "POST",
        headers: {
          "Ocp-Apim-Subscription-Key": apiKey,
          ...(region ? { "Ocp-Apim-Subscription-Region": region } : {}),
          "Content-Type": "application/json",
        },
        body: JSON.stringify([{ Text: text }]),
      }
    );
    if (res.ok) {
      const data = (await res.json()) as { translations: { text: string }[] }[];
      return data[0]?.translations[0]?.text ?? text;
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
  text: string,
  targetLang: string,
  sourceLang: string | undefined,
  apiKey: string
): Promise<string> {
  const endpoint = apiKey.endsWith(":fx")
    ? "https://api-free.deepl.com/v2/translate"
    : "https://api.deepl.com/v2/translate";

  const body = new URLSearchParams({
    text,
    target_lang: (DEEPL_LANG_OVERRIDES[targetLang] ?? targetLang).toUpperCase(),
  });
  // DeepL source codes are base languages only ("PT", not "PT-BR").
  if (sourceLang && !sameBase(sourceLang, targetLang)) body.set("source_lang", sourceLang.split("-")[0].toUpperCase());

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
  return data.translations[0]?.text ?? text;
}

// Google's plain "pt" is trained predominantly on Brazilian Portuguese.
// MENUO's Portuguese output should always be the explicit Portugal variant.
const GOOGLE_LANG_OVERRIDES: Record<string, string> = { pt: "pt-PT", "pt-BR": "pt-BR" };

async function translateWithGoogle(
  text: string,
  targetLang: string,
  sourceLang: string | undefined,
  apiKey: string
): Promise<string> {
  const res = await fetchWithRetry(
    `https://translation.googleapis.com/language/translate/v2?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        q: text,
        target: GOOGLE_LANG_OVERRIDES[targetLang] ?? targetLang,
        ...(sourceLang && !sameBase(sourceLang, targetLang) ? { source: sourceLang.split("-")[0] } : {}),
        format: "text",
      }),
    }
  );

  if (!res.ok) {
    throw new Error(`Google Translate request failed: ${res.status}`);
  }

  const data = (await res.json()) as {
    data: { translations: { translatedText: string }[] };
  };
  return data.data.translations[0]?.translatedText ?? text;
}

type ProviderName = "Azure" | "DeepL" | "Google";
type Provider = {
  name: ProviderName;
  run: (text: string, targetLang: string, sourceLang: string | undefined) => Promise<string>;
};

/** Which provider tries each target language first. DeepL takes the major
 * European languages it is strongest at; Azure (largest free quota, 2M
 * characters/month) takes the rest. Anything not listed starts with Azure.
 * The other configured providers remain the fallback for every language. */
const PREFERRED_PROVIDER: Record<string, ProviderName> = {
  fr: "DeepL", de: "DeepL", es: "DeepL", it: "DeepL", pt: "DeepL", "pt-BR": "DeepL", nl: "DeepL", pl: "DeepL",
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
    providers.push({ name: "Azure", run: (text, lang, src) => translateWithAzure(text, lang, src, azureKeys, region) });
  }

  const deeplKey = process.env.DEEPL_API_KEY;
  if (deeplKey) {
    providers.push({ name: "DeepL", run: (text, lang, src) => translateWithDeepL(text, lang, src, deeplKey) });
  }

  const googleKey = process.env.GOOGLE_TRANSLATE_API_KEY;
  if (googleKey) {
    providers.push({ name: "Google", run: (text, lang, src) => translateWithGoogle(text, lang, src, googleKey) });
  }

  return providers;
}

function providersFor(targetLang: string): Provider[] {
  const all = configuredProviders();
  const first = PREFERRED_PROVIDER[targetLang] ?? "Azure";
  return [...all.filter((p) => p.name === first), ...all.filter((p) => p.name !== first)];
}

export async function translateText(
  text: string,
  targetLang: string,
  sourceLang?: string
): Promise<TranslateResult> {
  if (!text.trim()) return { text, translated: false };

  for (const provider of providersFor(targetLang)) {
    try {
      return { text: await provider.run(text, targetLang, sourceLang), translated: true, provider: provider.name };
    } catch (err) {
      console.error(`[translate] ${provider.name} failed for "${targetLang}":`, err);
      // fall through to the next configured provider
    }
  }

  return { text, translated: false };
}

export function hasTranslationProvider(): boolean {
  return Boolean(
    process.env.AZURE_TRANSLATOR_KEY ||
      process.env.AZURE_TRANSLATOR_KEY_2 ||
      process.env.DEEPL_API_KEY ||
      process.env.GOOGLE_TRANSLATE_API_KEY
  );
}
