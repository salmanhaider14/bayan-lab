import { NextRequest, NextResponse } from "next/server";
import { buildDictionaryLinks } from "@/lib/arabic/dictionaries";
import { lookupLexiconByRoot, lookupLexiconByWord } from "@/lib/arabic/lexicon";
import { stripTashkil } from "@/lib/arabic/normalize";

interface WiktionaryDefinition {
  partOfSpeech: string;
  definitions: string[];
}

interface LookupPayload {
  word: string;
  root: string | null;
  lexicon: ReturnType<typeof lookupLexiconByRoot>;
  wiktionary: WiktionaryDefinition[];
  wiktionaryStatus: "ok" | "not_found" | "unavailable";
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

export async function GET(req: NextRequest) {
  const rawWord = req.nextUrl.searchParams.get("word")?.trim() || "";
  const rawRoot = req.nextUrl.searchParams.get("root")?.trim() || "";

  if (!rawWord && !rawRoot) {
    return NextResponse.json({ error: "Provide a word or root query." }, { status: 400 });
  }

  const cleanWord = stripTashkil(rawWord);
  const cleanRoot = stripTashkil(rawRoot) || null;
  const cacheKey = `${cleanWord}::${cleanRoot || ""}`;

  const cached = lookupCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json(cached.payload);
  }

  const lexicon =
    lookupLexiconByRoot(cleanRoot) || lookupLexiconByWord(cleanWord)?.rootEntry || null;
  const links = buildDictionaryLinks({
    word: cleanWord || cleanRoot || "",
    lemma: cleanWord || undefined,
    root: cleanRoot || lexicon?.root || undefined,
  });

  let wiktionary: WiktionaryDefinition[] = [];
  let wiktionaryStatus: LookupPayload["wiktionaryStatus"] = "unavailable";

  if (cleanWord) {
    try {
      const apiUrl = `https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(cleanWord)}`;
      const res = await fetch(apiUrl, {
        headers: {
          "User-Agent": "BayanLab/0.1 (Arabic Study MVP; https://github.com/salmanhaider14/bayan-lab)",
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(4500),
      });

      if (res.status === 404) {
        wiktionaryStatus = "not_found";
      } else if (res.ok) {
        const json = (await res.json()) as Record<
          string,
          Array<{
            partOfSpeech?: string;
            definitions?: Array<{ definition?: string }>;
          }>
        >;
        const arabicEntries = json.ar || [];
        if (arabicEntries.length > 0) {
          wiktionary = arabicEntries.slice(0, 4).map((entry) => ({
            partOfSpeech: entry.partOfSpeech || "Term",
            definitions: (entry.definitions || [])
              .map((d) => stripHtmlTags(d.definition || ""))
              .filter(Boolean)
              .slice(0, 4),
          }));
          wiktionaryStatus = "ok";
        } else {
          wiktionaryStatus = "not_found";
        }
      }
    } catch {
      wiktionaryStatus = "unavailable";
    }
  }

  const payload: LookupPayload = {
    word: cleanWord,
    root: cleanRoot || lexicon?.root || null,
    lexicon,
    wiktionary,
    wiktionaryStatus,
    links,
  };

  lookupCache.set(cacheKey, {
    payload,
    expiresAt: Date.now() + 1000 * 60 * 30, // 30m cache
  });

  return NextResponse.json(payload);
}
