/**
 * Shared live enrichment helpers for zero-API-key public Arabic APIs:
 * - Mishkal (tahadz.com) for automatic vowelization (tashkīl)
 * - English Wiktionary REST API for on-site Arabic definitions
 * - al-nuqta.com v1 API for classical lexicons (Kitāb al-ʿAyn, Maqāyīs, Lisān, Lane),
 *   ancient Semitic cognates, and pre-Islamic poetry usage summaries
 * - qurani.ai open morphology API for root occurrence counts & sample verses
 *
 * Every call has tight timeouts, graceful failure handling, and in-memory caching.
 * Nothing here scrapes copyrighted dictionaries or fails hard when offline.
 */

import { arabicToBuckwalter } from "./buckwalter";
import { buildDictionaryLinks, DictionaryLink } from "./dictionaries";
import { lookupLexiconByRoot, lookupLexiconByWord } from "./lexicon";
import { compactRoot, stripTashkil } from "./normalize";

export interface WiktionaryDefinition {
  partOfSpeech: string;
  definitions: string[];
}

export interface ClassicalLexiconSnippet {
  author: string;
  work: string;
  excerpt: string;
  fullText: string;
}

export interface SemiticCognate {
  language: string;
  form: string;
  gloss: string;
}

export interface PoetryComparison {
  summary: string;
  shiftType: string | null;
  examples: string[];
}

export interface CorpusVerseSample {
  location: string;
  surahName: string;
  wordText: string;
  ayahText: string;
}

export interface CorpusStats {
  totalOccurrences: number;
  surahsCount: number | null;
  sampleDerivatives: string[];
  sampleVerses: CorpusVerseSample[];
  source: string;
}

export interface LookupPayload {
  word: string;
  root: string | null;
  lexicon: ReturnType<typeof lookupLexiconByRoot>;
  wiktionary: WiktionaryDefinition[];
  wiktionaryStatus: "ok" | "not_found" | "unavailable" | "skipped";
  wiktionaryQueryUsed: string | null;
  classicalEntries: ClassicalLexiconSnippet[];
  cognates: SemiticCognate[];
  poetryComparison: PoetryComparison | null;
  corpusStats: CorpusStats | null;
  links: DictionaryLink[];
  fetchedAt: string;
}

const lookupCache = new Map<string, { payload: LookupPayload; expiresAt: number }>();
const mishkalCache = new Map<string, { value: string; expiresAt: number }>();
const CACHE_TTL_MS = 1000 * 60 * 60; // 1 hour

function cleanHtml(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : "";
    })
    .replace(/&#(\d+);/g, (_, num) => {
      const code = Number.parseInt(num, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : "";
    })
    .replace(/\(\s*clarification of this definition is needed\.?\s*\)/gi, "")
    .replace(/\(\s*can we verify.*?(\)|$)/gi, "")
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:])/g, "$1")
    .trim();
}

export async function fetchWiktionary(word: string): Promise<{
  entries: WiktionaryDefinition[];
  status: "ok" | "not_found" | "unavailable";
}> {
  const clean = stripTashkil(word).trim();
  if (!clean) return { entries: [], status: "unavailable" };

  try {
    const apiUrl = `https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(clean)}`;
    const res = await fetch(apiUrl, {
      headers: {
        "User-Agent": "BayanLab/0.3 (Arabic Study Studio; https://github.com/salmanhaider14/bayan-lab)",
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(4000),
    });
    if (res.status === 404) return { entries: [], status: "not_found" };
    if (!res.ok) return { entries: [], status: "unavailable" };

    const json = (await res.json()) as Record<
      string,
      Array<{ partOfSpeech?: string; definitions?: Array<{ definition?: string }> }>
    >;
    const arabicEntries = json.ar || [];
    if (arabicEntries.length === 0) return { entries: [], status: "not_found" };

    const entries = arabicEntries
      .slice(0, 4)
      .map((entry) => ({
        partOfSpeech: entry.partOfSpeech || "Term",
        definitions: (entry.definitions || [])
          .map((d) => cleanHtml(d.definition || ""))
          .filter((d) => d.length >= 2 && /[a-zA-Z]/.test(d))
          .slice(0, 5),
      }))
      .filter((e) => e.definitions.length > 0);

    return entries.length > 0
      ? { status: "ok", entries }
      : { status: "not_found", entries: [] };
  } catch {
    return { entries: [], status: "unavailable" };
  }
}

export async function fetchAlNuqtaDictionaries(root: string): Promise<ClassicalLexiconSnippet[]> {
  try {
    const bw = encodeURIComponent(arabicToBuckwalter(root));
    const res = await fetch(`https://al-nuqta.com/api/v1/roots/${bw}/dictionaries`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok) return [];
    const json = (await res.json()) as {
      data?: {
        dictionaries?: Array<Record<string, unknown>>;
      };
    };
    const items = Array.isArray(json.data?.dictionaries) ? json.data.dictionaries : [];
    return items
      .slice(0, 5)
      .map((item) => {
        const rawSlug = String(item.dictionary_slug || item.work || "classical-lexicon");
        const prettyWork = rawSlug
          .split("-")
          .slice(-3)
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" ");
        const fullText = String(item.harmonized_en || item.summary || item.arabic_text || "")
          .replace(/^#+\s*/gm, "")
          .replace(/\*\*([^*]+)\*\*/g, "$1")
          .replace(/\*([^*]+)\*/g, "$1")
          .replace(/`([^`]+)`/g, "$1")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 1600);
        const excerpt =
          fullText.length > 280 ? `${fullText.slice(0, 280).trimEnd()}…` : fullText;
        const dateNote = item.date_note ? ` (${String(item.date_note)})` : "";
        return {
          author: `${String(item.author || "Classical Lexicon")}${dateNote}`,
          work: prettyWork,
          excerpt,
          fullText,
        };
      })
      .filter((e) => e.excerpt.length > 0);
  } catch {
    return [];
  }
}

export async function fetchAlNuqtaCognates(root: string): Promise<SemiticCognate[]> {
  try {
    const bw = encodeURIComponent(arabicToBuckwalter(root));
    const res = await fetch(`https://al-nuqta.com/api/v1/roots/${bw}/cognates`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return [];
    const json = (await res.json()) as {
      data?: {
        derivatives?: Array<Record<string, unknown>>;
      };
    };
    const items = Array.isArray(json.data?.derivatives) ? json.data.derivatives : [];
    return items
      .slice(0, 8)
      .map((item) => ({
        language: String(item.language || "Semitic"),
        form: String(item.displayed_text || item.word || ""),
        gloss: String(item.meaning || item.gloss || "").replace(/\.$/, ""),
      }))
      .filter((c) => c.form.length > 0);
  } catch {
    return [];
  }
}

export async function fetchAlNuqtaPoetry(root: string): Promise<PoetryComparison | null> {
  try {
    const bw = encodeURIComponent(arabicToBuckwalter(root));
    const res = await fetch(`https://al-nuqta.com/api/v1/roots/${bw}/poetry`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      ok?: boolean;
      data?: {
        poetry_usage_summary?: string;
        shift_type?: string | null;
        collocations?: { poetry?: string[] };
      };
    };
    if (json.ok === false || !json.data) return null;
    const summary = (json.data.poetry_usage_summary || "").trim();
    const examples = Array.isArray(json.data.collocations?.poetry)
      ? json.data.collocations.poetry.slice(0, 3).map((s) => s.replace(/\s*\[lr:\d+\]/g, "").trim())
      : [];
    if (!summary && examples.length === 0) return null;
    return {
      summary: summary.slice(0, 420),
      shiftType: json.data.shift_type || null,
      examples,
    };
  } catch {
    return null;
  }
}

export async function fetchQuraniRootStats(root: string): Promise<CorpusStats | null> {
  try {
    const res = await fetch(
      `https://api.qurani.ai/gw/qh/v1/morphology/roots/${encodeURIComponent(root)}?limit=6&offset=0`,
      {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(4000),
      }
    );
    if (!res.ok) return null;
    const json = (await res.json()) as {
      data?: {
        root_info?: { total_occurrences?: number; surahs_count?: number };
        derivatives?: Array<{
          text?: string;
          location?: string;
          ayah_text?: string;
          surah?: { english_name?: string };
        }>;
      };
    };
    const total = json.data?.root_info?.total_occurrences;
    const rawDerivs = json.data?.derivatives || [];
    const derivatives = Array.from(
      new Set(rawDerivs.map((d) => d.text || "").filter(Boolean))
    ).slice(0, 8);
    if (!total && derivatives.length === 0) return null;

    const sampleVerses: CorpusVerseSample[] = rawDerivs
      .filter((d) => d.ayah_text && d.location)
      .slice(0, 2)
      .map((d) => ({
        location: d.location || "",
        surahName: d.surah?.english_name || "Quran",
        wordText: d.text || "",
        ayahText: d.ayah_text || "",
      }));

    return {
      totalOccurrences: total || derivatives.length,
      surahsCount: json.data?.root_info?.surahs_count ?? null,
      sampleDerivatives: derivatives,
      sampleVerses,
      source: "qurani.ai open morphology API",
    };
  } catch {
    return null;
  }
}

/**
 * Automatic Arabic vowelizer via Mishkal (tahadz.com, free & zero key).
 * Output should always be labeled automated/unverified.
 */
export async function fetchMishkalTashkil(text: string): Promise<string | null> {
  const clean = text.trim();
  if (!clean || clean.length > 600) return null;
  const cached = mishkalCache.get(clean);
  if (cached && cached.expiresAt > Date.now()) return cached.value;

  try {
    const url = `https://tahadz.com/mishkal/ajaxGet?action=TashkeelText&text=${encodeURIComponent(clean)}`;
    const res = await fetch(url, {
      headers: {
        "User-Agent": "BayanLab/0.3 (Arabic Study Studio)",
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { result?: string };
    const result = typeof json.result === "string" ? json.result.trim() : "";
    if (!result) return null;

    if (mishkalCache.size > 200) {
      const oldest = mishkalCache.keys().next().value;
      if (oldest) mishkalCache.delete(oldest);
    }
    mishkalCache.set(clean, { value: result, expiresAt: Date.now() + CACHE_TTL_MS });
    return result;
  } catch {
    return null;
  }
}

export async function lookupLiveWord(params: {
  word: string;
  fallbackWord?: string | null;
  root?: string | null;
  skipWiktionary?: boolean;
}): Promise<LookupPayload> {
  const cleanWord = stripTashkil(params.word).trim();
  const cleanFallback = params.fallbackWord ? stripTashkil(params.fallbackWord).trim() : "";
  const cleanRoot = compactRoot(params.root) || null;
  const cacheKey = `${cleanWord}::${cleanFallback}::${cleanRoot || ""}::${params.skipWiktionary ? "p" : "w"}`;

  const cached = lookupCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.payload;
  }

  const lexicon =
    lookupLexiconByRoot(cleanRoot) || lookupLexiconByWord(cleanWord)?.rootEntry || null;
  const effectiveRoot = cleanRoot || compactRoot(lexicon?.root) || null;

  const links = buildDictionaryLinks({
    word: cleanWord || effectiveRoot || "",
    lemma: cleanFallback || cleanWord || undefined,
    root: effectiveRoot || undefined,
  });

  const wiktPromise = params.skipWiktionary
    ? Promise.resolve<{
        entries: WiktionaryDefinition[];
        status: LookupPayload["wiktionaryStatus"];
        queryUsed: string | null;
      }>({ entries: [], status: "skipped", queryUsed: null })
    : (async () => {
        const primary = await fetchWiktionary(cleanWord);
        if (primary.status === "ok") {
          return { ...primary, queryUsed: cleanWord };
        }
        // Try uninflected stem / lemma if surface word wasn't found (e.g., قلبان -> قلب)
        if (cleanFallback && cleanFallback !== cleanWord) {
          const secondary = await fetchWiktionary(cleanFallback);
          if (secondary.status === "ok") {
            return { ...secondary, queryUsed: cleanFallback };
          }
        }
        // Last fallback: try root itself if 3+ letters
        if (effectiveRoot && effectiveRoot !== cleanWord && effectiveRoot !== cleanFallback) {
          const byRoot = await fetchWiktionary(effectiveRoot);
          if (byRoot.status === "ok") {
            return { ...byRoot, queryUsed: effectiveRoot };
          }
        }
        return { ...primary, queryUsed: cleanWord || null };
      })();

  const [wiktRes, classicalRes, cognatesRes, poetryRes, corpusRes] = await Promise.allSettled([
    wiktPromise,
    effectiveRoot ? fetchAlNuqtaDictionaries(effectiveRoot) : Promise.resolve([]),
    effectiveRoot ? fetchAlNuqtaCognates(effectiveRoot) : Promise.resolve([]),
    effectiveRoot ? fetchAlNuqtaPoetry(effectiveRoot) : Promise.resolve(null),
    effectiveRoot ? fetchQuraniRootStats(effectiveRoot) : Promise.resolve(null),
  ]);

  const wikt =
    wiktRes.status === "fulfilled"
      ? wiktRes.value
      : { entries: [], status: "unavailable" as const, queryUsed: null };

  const payload: LookupPayload = {
    word: cleanWord,
    root: effectiveRoot,
    lexicon,
    wiktionary: wikt.entries,
    wiktionaryStatus: wikt.status,
    wiktionaryQueryUsed: wikt.queryUsed,
    classicalEntries: classicalRes.status === "fulfilled" ? classicalRes.value : [],
    cognates: cognatesRes.status === "fulfilled" ? cognatesRes.value : [],
    poetryComparison: poetryRes.status === "fulfilled" ? poetryRes.value : null,
    corpusStats: corpusRes.status === "fulfilled" ? corpusRes.value : null,
    links,
    fetchedAt: new Date().toISOString(),
  };

  if (lookupCache.size > 400) {
    const oldest = lookupCache.keys().next().value;
    if (oldest) lookupCache.delete(oldest);
  }
  lookupCache.set(cacheKey, {
    payload,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });

  return payload;
}

/**
 * Concise single-line gloss extraction from a LookupPayload so tokens in
 * freshly pasted passages show real English definitions immediately on-site.
 */
export function extractBestGloss(payload: LookupPayload): string | null {
  const firstDef = payload.wiktionary[0]?.definitions[0];
  if (firstDef) {
    const compact = firstDef.split(";")[0].trim();
    return compact.length > 72 ? `${compact.slice(0, 70).trimEnd()}…` : compact;
  }
  const classical = payload.classicalEntries[0]?.excerpt;
  if (classical) {
    const sentence = classical.split(".")[0].trim();
    return sentence.length > 72 ? `${sentence.slice(0, 70).trimEnd()}…` : sentence;
  }
  return null;
}
