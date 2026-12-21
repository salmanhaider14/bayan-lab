import { NextRequest, NextResponse } from "next/server";
import { AnalyzeRequestSchema, AnalysisResult } from "@/lib/schemas";
import { analyzeLocally } from "@/lib/arabic/local-analyzer";
import { findCuratedPassageByText } from "@/lib/curated/passages";
import { analyzeWithGemini, analyzeWithOpenAI } from "@/lib/ai/analyze-llm";
import { stableHash } from "@/lib/arabic/normalize";

// Lightweight server-side in-memory cache (avoids duplicate LLM billing for identical passages)
const analysisCache = new Map<string, AnalysisResult>();
const MAX_CACHE_ENTRIES = 100;

function setCache(key: string, value: AnalysisResult) {
  if (analysisCache.size >= MAX_CACHE_ENTRIES) {
    const firstKey = analysisCache.keys().next().value;
    if (firstKey) analysisCache.delete(firstKey);
  }
  analysisCache.set(key, value);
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
    if (provider !== "gemini" && provider !== "openai") {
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
    const openaiKey =
      req.headers.get("x-openai-key")?.trim() || process.env.OPENAI_API_KEY?.trim() || "";

    const useGemini =
      provider === "gemini" || (provider === "auto" && Boolean(geminiKey));
    const useOpenAI =
      provider === "openai" || (provider === "auto" && !geminiKey && Boolean(openaiKey));

    const engineKey = useGemini
      ? "gemini"
      : useOpenAI
      ? "openai"
      : "local";
    const cacheKey = `${engineKey}:${genre || "auto"}:${stableHash(text)}`;

    if (analysisCache.has(cacheKey)) {
      return NextResponse.json({
        result: analysisCache.get(cacheKey),
        cached: true,
      });
    }

    let warning: string | undefined;

    if (engineKey === "gemini") {
      if (!geminiKey) {
        warning = "No Gemini API key configured — using the offline morphological engine instead.";
      } else {
        try {
          const result = await analyzeWithGemini({ text, apiKey: geminiKey, title, genre });
          setCache(cacheKey, result);
          return NextResponse.json({ result, cached: false });
        } catch (err) {
          warning = `Gemini analysis failed (${err instanceof Error ? err.message : "unknown error"}). Showing offline morphological parse.`;
        }
      }
    } else if (engineKey === "openai") {
      if (!openaiKey) {
        warning = "No OpenAI API key configured — using the offline morphological engine instead.";
      } else {
        try {
          const result = await analyzeWithOpenAI({ text, apiKey: openaiKey, title, genre });
          setCache(cacheKey, result);
          return NextResponse.json({ result, cached: false });
        } catch (err) {
          warning = `OpenAI analysis failed (${err instanceof Error ? err.message : "unknown error"}). Showing offline morphological parse.`;
        }
      }
    }

    // 3. Deterministic offline fallback (always succeeds immediately!)
    const localResult = analyzeLocally(text, { title, genre });
    return NextResponse.json({
      result: localResult,
      cached: false,
      notice:
        warning ||
        "Analyzed locally with our deterministic morphological stemmer & classical lexicon. Add a free Gemini API key in Settings for full contextual tashkīl, iʿrāb, and manṭiq trees.",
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
