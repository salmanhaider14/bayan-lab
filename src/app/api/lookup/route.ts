import { NextRequest, NextResponse } from "next/server";
import { arabicToBuckwalter } from "@/lib/arabic/buckwalter";
import { buildDictionaryLinks } from "@/lib/arabic/dictionaries";
import { lookupLexiconByRoot, lookupLexiconByWord } from "@/lib/arabic/lexicon";
import { compactRoot, stripTashkil } from "@/lib/arabic/normalize";

interface WiktionaryDefinition {
  partOfSpeech: string;
  definitions: string[];
}

interface ClassicalLexiconSnippet {
  author: string;
  work: string;
  excerpt: string;
}

interface SemiticCognate {
  language: string;
  form: string;
  gloss: string;
}

interface CorpusStats {
  totalOccurrences: number;
  sampleDerivatives: string[];
  source: string;
}

interface LookupPayload {
  word: string;
  root: string | null;
  lexicon: ReturnType<typeof lookupLexiconByRoot>;
  wiktionary: WiktionaryDefinition[];
  wiktionaryStatus: "ok" | "not_found" | "unavailable";
  classicalEntries: ClassicalLexiconSnippet[];
  cognates: SemiticCognate[];
  corpusStats: CorpusStats | null;
  links: ReturnType<typeof buildDictionaryLinks>;
}

const lookupCache = new Map<string, { payload: LookupPayload; expiresAt: number }>();

function stripHtmlTags(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

async function fetchWiktionary(word: string): Promise<{
  entries: WiktionaryDefinition[];
  status: LookupPayload["wiktionaryStatus"];
}> {
  if (!word) return { entries: [], status: "unavailable" };
  try {
    const apiUrl = `https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(word)}`;
    const res = await fetch(apiUrl, {
      headers: {
        "User-Agent": "BayanLab/0.2 (Arabic Study Studio; https://github.com/salmanhaider14/bayan-lab)",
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
    return {
      status: "ok",
      entries: arabicEntries.slice(0, 4).map((entry) => ({
        partOfSpeech: entry.partOfSpeech || "Term",
        definitions: (entry.definitions || [])
          .map((d) => stripHtmlTags(d.definition || ""))
          .filter(Boolean)
          .slice(0, 4),
      })),
    };
  } catch {
    return { entries: [], status: "unavailable" };
  }
}

async function fetchAlNuqtaDictionaries(root: string): Promise<ClassicalLexiconSnippet[]> {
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
      .slice(0, 4)
      .map((item) => {
        const rawSlug = String(item.dictionary_slug || item.work || "classical-lexicon");
        const prettyWork = rawSlug
          .split("-")
          .slice(-3)
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" ");
        const excerpt = String(item.harmonized_en || item.summary || item.arabic_text || "")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 320);
        const dateNote = item.date_note ? ` (${String(item.date_note)})` : "";
        return {
          author: `${String(item.author || "Classical Lexicon")}${dateNote}`,
          work: prettyWork,
          excerpt: excerpt.length === 320 ? `${excerpt}…` : excerpt,
        };
      })
      .filter((e) => e.excerpt.length > 0);
  } catch {
    return [];
  }
}

async function fetchAlNuqtaCognates(root: string): Promise<SemiticCognate[]> {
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
      .slice(0, 6)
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

async function fetchQuraniRootStats(root: string): Promise<CorpusStats | null> {
  try {
    const res = await fetch(
      `https://api.qurani.ai/gw/qh/v1/morphology/roots/${encodeURIComponent(root)}?limit=8&offset=0`,
      {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(4000),
      }
    );
    if (!res.ok) return null;
    const json = (await res.json()) as {
      data?: {
        root_info?: { total_occurrences?: number };
        derivatives?: Array<{ text?: string }>;
      };
    };
    const total = json.data?.root_info?.total_occurrences;
    const derivatives = Array.from(
      new Set((json.data?.derivatives || []).map((d) => d.text || "").filter(Boolean))
    ).slice(0, 8);
    if (!total && derivatives.length === 0) return null;
    return {
      totalOccurrences: total || derivatives.length,
      sampleDerivatives: derivatives,
      source: "qurani.ai open morphology API",
    };
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest) {
  const rawWord = req.nextUrl.searchParams.get("word")?.trim() || "";
  const rawRoot = req.nextUrl.searchParams.get("root")?.trim() || "";

  if (!rawWord && !rawRoot) {
    return NextResponse.json({ error: "Provide a word or root query." }, { status: 400 });
  }

  const cleanWord = stripTashkil(rawWord);
  const cleanRoot = compactRoot(rawRoot) || null;
  const cacheKey = `${cleanWord}::${cleanRoot || ""}`;

  const cached = lookupCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json(cached.payload);
  }

  const lexicon =
    lookupLexiconByRoot(cleanRoot) || lookupLexiconByWord(cleanWord)?.rootEntry || null;
  const effectiveRoot = cleanRoot || compactRoot(lexicon?.root) || null;

  const links = buildDictionaryLinks({
    word: cleanWord || effectiveRoot || "",
    lemma: cleanWord || undefined,
    root: effectiveRoot || undefined,
  });

  const [wiktRes, classicalRes, cognatesRes, corpusRes] = await Promise.allSettled([
    fetchWiktionary(cleanWord),
    effectiveRoot ? fetchAlNuqtaDictionaries(effectiveRoot) : Promise.resolve([]),
    effectiveRoot ? fetchAlNuqtaCognates(effectiveRoot) : Promise.resolve([]),
    effectiveRoot ? fetchQuraniRootStats(effectiveRoot) : Promise.resolve(null),
  ]);

  const wikt =
    wiktRes.status === "fulfilled"
      ? wiktRes.value
      : { entries: [], status: "unavailable" as const };
  const classicalEntries = classicalRes.status === "fulfilled" ? classicalRes.value : [];
  const cognates = cognatesRes.status === "fulfilled" ? cognatesRes.value : [];
  const corpusStats = corpusRes.status === "fulfilled" ? corpusRes.value : null;

  const payload: LookupPayload = {
    word: cleanWord,
    root: effectiveRoot,
    lexicon,
    wiktionary: wikt.entries,
    wiktionaryStatus: wikt.status,
    classicalEntries,
    cognates,
    corpusStats,
    links,
  };

  lookupCache.set(cacheKey, {
    payload,
    expiresAt: Date.now() + 1000 * 60 * 60, // 1h cache
  });

  return NextResponse.json(payload);
}
