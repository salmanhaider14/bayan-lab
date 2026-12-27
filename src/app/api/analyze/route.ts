import { NextRequest, NextResponse } from "next/server";
import { AnalyzeRequestSchema, AnalysisResult, ProviderChoice } from "@/lib/schemas";
import { analyzeLocally } from "@/lib/arabic/local-analyzer";
import { findCuratedPassageByText } from "@/lib/curated/passages";
import {
  analyzeWithGemini,
  analyzeWithGroq,
  analyzeWithOpenAI,
  analyzeWithOpenAICompatible,
  analyzeWithOpenRouter,
} from "@/lib/ai/analyze-llm";
import { extractBestGloss, fetchMishkalTashkil, lookupLiveWord } from "@/lib/arabic/live-lookup";
import { stableHash, stripTashkil } from "@/lib/arabic/normalize";

// Lightweight server-side in-memory cache (avoids duplicate LLM/API work for identical passages)
const analysisCache = new Map<string, AnalysisResult>();
const MAX_CACHE_ENTRIES = 100;

function setCache(key: string, value: AnalysisResult) {
  if (analysisCache.size >= MAX_CACHE_ENTRIES) {
    const firstKey = analysisCache.keys().next().value;
    if (firstKey) analysisCache.delete(firstKey);
  }
  analysisCache.set(key, value);
}

/**
 * Enrich a deterministic local parse with free, zero-key public APIs:
 * 1. Mishkal (tahadz.com) for automatic vowelization (only on unvoweled non-particle tokens)
 * 2. Wiktionary + al-nuqta + qurani.ai for up to 10 distinct content tokens
 */
async function enrichLocallyWithOpenApis(base: AnalysisResult): Promise<{
  result: AnalysisResult;
  enrichedCount: number;
  mishkalApplied: boolean;
}> {
  const needsEnrich = new Map<string, { word: string; fallback: string | null; root: string | null }>();
  for (const tok of base.tokens) {
    if (tok.verified) continue; // closed-class particles/compounds already parsed accurately
    const bare = stripTashkil(tok.surface);
    if (!bare) continue;
    const isMissingGloss = tok.gloss === "Fetching live meaning…" || tok.gloss.startsWith("dual of root");
    if (!isMissingGloss && needsEnrich.size >= 6) continue;
    const key = `${bare}::${tok.root || ""}`;
    if (!needsEnrich.has(key) && needsEnrich.size < 10) {
      needsEnrich.set(key, {
        word: tok.lemma || tok.morphology.stem || bare,
        fallback: bare !== (tok.lemma || "") ? bare : tok.morphology.stem,
        root: tok.root,
      });
    }
  }

  const textForMishkal = stripTashkil(
    base.tokens.map((t) => `${t.surface}`).join(" ")
  );

  const [mishkalRes, lookupResults] = await Promise.all([
    fetchMishkalTashkil(textForMishkal),
    Promise.allSettled(
      Array.from(needsEnrich.entries()).map(async ([key, q]) => {
        const payload = await lookupLiveWord({
          word: q.word,
          fallbackWord: q.fallback,
          root: q.root,
          skipWiktionary: false,
        });
        return { key, payload };
      })
    ),
  ]);

  // Apply Mishkal vocalization cautiously when token counts align 1-to-1
  let mishkalApplied = false;
  const mishkalTokens = mishkalRes
    ? mishkalRes.split(/\s+/).filter(Boolean)
    : [];
  const canApplyMishkal = mishkalTokens.length === base.tokens.length;

  const lookupMap = new Map<string, Awaited<ReturnType<typeof lookupLiveWord>>>();
  for (const entry of lookupResults) {
    if (entry.status === "fulfilled") {
      lookupMap.set(entry.value.key, entry.value.payload);
    }
  }

  let enrichedCount = 0;
  const updatedTokens = base.tokens.map((tok, idx) => {
    const bare = stripTashkil(tok.surface);
    const key = `${bare}::${tok.root || ""}`;
    const live = lookupMap.get(key);

    let voweled = tok.voweled;
    const userAlreadyVoweled = tok.surface !== bare;
    if (!userAlreadyVoweled && !tok.verified && canApplyMishkal) {
      const mTok = mishkalTokens[idx];
      if (mTok && stripTashkil(mTok) === bare && mTok !== bare) {
        voweled = mTok;
        mishkalApplied = true;
      }
    }

    let gloss = tok.gloss;
    let explanation = tok.explanation;
    let rootMeaning = tok.rootMeaning;

    if (live) {
      const bestGloss = extractBestGloss(live);
      const isPlaceholder =
        gloss === "Fetching live meaning…" || gloss.startsWith("dual of root");

      if (bestGloss && isPlaceholder) {
        gloss = tok.subPos === "dual" || tok.morphology.suffix === "ان" && tok.pos !== "verb"
          ? `two / dual: ${bestGloss}`
          : bestGloss;
        enrichedCount++;
      } else if (bestGloss && !tok.verified) {
        // Still count live enrichment when classical/corpus info is available
        if (live.classicalEntries.length > 0 || live.wiktionary.length > 0 || live.corpusStats) {
          enrichedCount++;
        }
      }

      if (!rootMeaning && live.classicalEntries[0]?.excerpt) {
        const snippet = live.classicalEntries[0].excerpt.split(".")[0]?.trim();
        if (snippet && snippet.length > 4) {
          rootMeaning = snippet.slice(0, 120);
        }
      }

      if (live.wiktionary[0]?.definitions[0] && explanation.startsWith("Parsed deterministically")) {
        explanation = `${explanation} Live Wiktionary (${live.wiktionaryQueryUsed || bare}): ${live.wiktionary[0].definitions[0]}`;
      }
    }

    // Never leave a stuck "Fetching live meaning…" placeholder
    if (gloss === "Fetching live meaning…") {
      gloss = "No offline entry — click word to retry or add a free AI key";
    }

    return {
      ...tok,
      voweled,
      gloss,
      rootMeaning,
      explanation,
    };
  });

  const sources: string[] = ["Bayān Lab grammar rules"];
  if (mishkalApplied) sources.push("Mishkal auto-tashkīl (unverified)");
  if (enrichedCount > 0) sources.push("Wiktionary · al-nuqta · qurani.ai");

  return {
    result: {
      ...base,
      voweledText: updatedTokens
        .map((t) => `${t.leadingPunct}${t.voweled}${t.trailingPunct}`)
        .join(" "),
      source: sources.join(" + "),
      summaryNote:
        enrichedCount > 0 || mishkalApplied
          ? `Analyzed ${updatedTokens.length} tokens with zero API key (${enrichedCount} enriched live${mishkalApplied ? ", auto-vocalized via Mishkal — verify rare verbs" : ""}). Click any word for full classical lexicons, cognates, and Quranic corpus citations.`
          : `Analyzed ${updatedTokens.length} tokens locally (offline mode). Click any word when online to fetch live classical lexicons.`,
      tokens: updatedTokens,
    },
    enrichedCount,
    mishkalApplied,
  };
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = AnalyzeRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Invalid request payload.",
        },
        { status: 400 }
      );
    }

    const { text, title, genre, provider } = parsed.data;

    // 1. Curated hand-verified classical match always takes priority for accuracy
    if (provider === "auto" || provider === "local") {
      const curated = findCuratedPassageByText(text);
      if (curated) {
        return NextResponse.json({
          result: curated,
          cached: true,
          notice: "Matched hand-verified scholarly passage in the Bayān Lab library.",
        });
      }
    }

    const geminiKey =
      req.headers.get("x-gemini-key")?.trim() || process.env.GEMINI_API_KEY?.trim() || "";
    const geminiModel =
      req.headers.get("x-gemini-model")?.trim() || process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
    const openaiKey =
      req.headers.get("x-openai-key")?.trim() || process.env.OPENAI_API_KEY?.trim() || "";
    const groqKey =
      req.headers.get("x-groq-key")?.trim() || process.env.GROQ_API_KEY?.trim() || "";
    const openrouterKey =
      req.headers.get("x-openrouter-key")?.trim() || process.env.OPENROUTER_API_KEY?.trim() || "";
    const openrouterModel =
      req.headers.get("x-openrouter-model")?.trim() || "meta-llama/llama-3.3-70b-instruct:free";
    const customBaseUrl = req.headers.get("x-custom-base-url")?.trim() || "";
    const customKey = req.headers.get("x-custom-key")?.trim() || "";
    const customModel = req.headers.get("x-custom-model")?.trim() || "qwen2.5:7b";

    const engineKey: ProviderChoice =
      provider === "local"
        ? "local"
        : provider !== "auto"
        ? provider
        : geminiKey
        ? "gemini"
        : groqKey
        ? "groq"
        : openrouterKey
        ? "openrouter"
        : openaiKey
        ? "openai"
        : "auto";

    const modelTag =
      engineKey === "gemini"
        ? geminiModel
        : engineKey === "openrouter"
        ? openrouterModel
        : engineKey === "custom"
        ? customModel
        : "";
    const cacheKey = `${engineKey}:${modelTag}:${genre || "auto"}:${stableHash(text)}`;
    if (engineKey !== "local" && analysisCache.has(cacheKey)) {
      return NextResponse.json({
        result: analysisCache.get(cacheKey),
        cached: true,
      });
    }

    let warning: string | undefined;

    if (engineKey === "gemini") {
      if (!geminiKey) {
        warning = "No Gemini API key configured — using local rules + free live Arabic APIs instead.";
      } else {
        try {
          const result = await analyzeWithGemini({
            text,
            apiKey: geminiKey,
            model: geminiModel,
            title,
            genre,
          });
          setCache(cacheKey, result);
          return NextResponse.json({ result, cached: false });
        } catch (err) {
          warning = `Gemini failed (${err instanceof Error ? err.message : "unknown error"}). Using local rules + live Arabic APIs.`;
        }
      }
    } else if (engineKey === "groq") {
      if (!groqKey) {
        warning = "No Groq API key configured — using local rules + free live Arabic APIs instead.";
      } else {
        try {
          const result = await analyzeWithGroq({ text, apiKey: groqKey, title, genre });
          setCache(cacheKey, result);
          return NextResponse.json({ result, cached: false });
        } catch (err) {
          warning = `Groq failed (${err instanceof Error ? err.message : "unknown error"}). Using local rules + live Arabic APIs.`;
        }
      }
    } else if (engineKey === "openrouter") {
      if (!openrouterKey) {
        warning = "No OpenRouter API key configured — using local rules + free live Arabic APIs instead.";
      } else {
        try {
          const result = await analyzeWithOpenRouter({
            text,
            apiKey: openrouterKey,
            model: openrouterModel,
            title,
            genre,
          });
          setCache(cacheKey, result);
          return NextResponse.json({ result, cached: false });
        } catch (err) {
          warning = `OpenRouter failed (${err instanceof Error ? err.message : "unknown error"}). Using local rules + live Arabic APIs.`;
        }
      }
    } else if (engineKey === "openai") {
      if (!openaiKey) {
        warning = "No OpenAI API key configured — using local rules + free live Arabic APIs instead.";
      } else {
        try {
          const result = await analyzeWithOpenAI({ text, apiKey: openaiKey, title, genre });
          setCache(cacheKey, result);
          return NextResponse.json({ result, cached: false });
        } catch (err) {
          warning = `OpenAI failed (${err instanceof Error ? err.message : "unknown error"}). Using local rules + live Arabic APIs.`;
        }
      }
    } else if (engineKey === "custom") {
      if (!customBaseUrl) {
        warning = "No custom endpoint URL set — using local rules + free live Arabic APIs instead.";
      } else {
        try {
          const result = await analyzeWithOpenAICompatible({
            text,
            baseUrl: customBaseUrl,
            apiKey: customKey,
            model: customModel,
            engine: "custom",
            sourceLabel: `Analyzed with Custom LLM (${customModel})`,
            title,
            genre,
          });
          setCache(cacheKey, result);
          return NextResponse.json({ result, cached: false });
        } catch (err) {
          warning = `Custom endpoint failed (${err instanceof Error ? err.message : "unknown error"}). Using local rules + live Arabic APIs.`;
        }
      }
    }

    // 3. Deterministic local engine (+ zero-key Mishkal & open Arabic API enrichment when not forced offline)
    const localResult = analyzeLocally(text, { title, genre });

    if (provider === "local") {
      const cleanedTokens = localResult.tokens.map((t) =>
        t.gloss === "Fetching live meaning…"
          ? { ...t, gloss: "Offline mode — click word to fetch live lexicon" }
          : t
      );
      return NextResponse.json({
        result: { ...localResult, tokens: cleanedTokens },
        cached: false,
        notice: warning || "Analyzed strictly offline with Bayān Lab's rule-based grammar engine.",
      });
    }

    const { result: enriched, enrichedCount, mishkalApplied } =
      await enrichLocallyWithOpenApis(localResult);

    // Never poison an LLM cacheKey (e.g. gemini:...) with a local-morph fallback!
    if (!warning && engineKey === "auto" && (enrichedCount > 0 || mishkalApplied)) {
      setCache(cacheKey, enriched);
    }

    return NextResponse.json({
      result: enriched,
      cached: false,
      notice:
        warning ||
        (enrichedCount > 0 || mishkalApplied
          ? `Live-enriched with zero API key (${mishkalApplied ? "Mishkal auto-tashkīl · " : ""}${enrichedCount} tokens via Wiktionary / al-nuqta / qurani.ai). Add a free Gemini, Groq, or OpenRouter key in Settings for full contextual iʿrāb & manṭiq trees.`
          : "Analyzed locally with rule-based grammar parsing (live APIs currently unreachable). Click any word to retry online."),
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Unexpected analysis error.",
      },
      { status: 500 }
    );
  }
}
