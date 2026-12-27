/**
 * Grounded LLM analyzer (Gemini Helium / 3.5 Flash-Lite, Groq, OpenRouter, OpenAI, or Ollama/custom).
 * Pre-computes deterministic candidate roots/clitics in TypeScript first,
 * sends them as grounding context, and strictly validates the output via Zod v4.
 */

import { z } from "zod";
import {
  AnalysisResult,
  AnalysisResultSchema,
  BalaghaHighlightSchema,
  LogicNodeSchema,
  PassageGenre,
  TokenAnalysisSchema,
} from "../schemas";
import { analyzeLocally, detectGenre } from "../arabic/local-analyzer";
import { stableHash } from "../arabic/normalize";

const LlmPayloadSchema = z.object({
  title: z.string(),
  author: z.string().nullable().optional(),
  genre: z.enum(["prose", "poetry", "logic", "modern"]).optional(),
  meter: z.string().nullable().optional(),
  voweledText: z.string(),
  translation: z.string(),
  sentenceTypeNote: z.string().nullable().optional(),
  summaryNote: z.string().nullable().optional(),
  tokens: z.array(
    TokenAnalysisSchema.omit({ id: true }).extend({
      id: z.string().optional(),
    })
  ),
  logicNodes: z.array(LogicNodeSchema).default([]),
  balaghaHighlights: z.array(BalaghaHighlightSchema).default([]),
});

function buildSystemPrompt(): string {
  return `You are Bayān Lab, an exact scholarly assistant for classical Arabic morphology (ṣarf), syntax (naḥw / iʿrāb), rhetoric (balāgha), and classical logic (manṭiq).

RULES:
1. Analyze EVERY Arabic word token in order, preserving the exact token count and surface forms provided in the grounding list.
2. NEVER invent roots for indeclinable particles (حروف) like في, من, هل, إنّ, لا — set root to null for them.
3. Return accurate Arabic tashkīl (including final iʿrāb case endings!) in voweled and voweledText.
4. For verbs, specify verbForm ("Form I" .. "Form X") and a concise verbFormNuance.
5. Be intellectually honest: set confidence to "high", "medium", or "low". If a classical or poetic word has a genuinely debated parse, include 1 entry in alternatives.
6. Provide concise, illuminating logicNodes (claim, premise, evidence, contrast, definition, conclusion, example, imagery) using 0-based tokenStart/tokenEnd indices.
7. Include balaghaHighlights only where real rhetorical devices exist (ṭibāq, jinās, istiʿāra, qaṣr, ījāz, etc.).
8. Output ONLY valid JSON matching the requested schema — no markdown fences or prose outside JSON.`;
}

function buildUserPrompt(rawText: string, localSeed: AnalysisResult): string {
  const tokenHints = localSeed.tokens.map((t) => ({
    position: t.position,
    surface: t.surface,
    lineIndex: t.lineIndex,
    hemistich: t.hemistich ?? null,
    candidatePrefix: t.morphology.prefix,
    candidateStem: t.morphology.stem,
    candidateSuffix: t.morphology.suffix,
    candidateRoot: t.root,
    lexiconGloss: t.rootMeaning ? t.gloss : null,
  }));

  return `Analyze this Arabic passage (${localSeed.genre}):
"""
${rawText.trim()}
"""

Deterministic pre-analysis token list (use as grounding hints, correct any heuristic mistakes):
${JSON.stringify(tokenHints, null, 0)}

Return JSON with exact keys:
{
  "title": "concise English + short Arabic title",
  "author": "string or null",
  "genre": "prose" | "poetry" | "logic" | "modern",
  "meter": "classical poetic meter or null",
  "voweledText": "full passage with accurate tashkil",
  "translation": "faithful, lucid English translation",
  "sentenceTypeNote": "brief note on nominal/verbal clause architecture",
  "summaryNote": "1-2 sentence study tip",
  "tokens": [
    {
      "position": 0,
      "lineIndex": 0,
      "hemistich": "sadr" | "ajuz" (omit if prose),
      "surface": "exact surface word",
      "leadingPunct": "",
      "trailingPunct": "",
      "voweled": "fully vocalized word",
      "transliteration": "ALA-LC style",
      "pos": "noun" | "verb" | "particle" | "pronoun" | "adverb" | "proper",
      "subPos": "optional short label",
      "lemma": "uninflected dictionary form or null",
      "root": "compact arabic letters e.g. كتب or null",
      "rootMeaning": "core semantic meaning or null",
      "pattern": "arabic wazn e.g. فَاعِل or null",
      "verbForm": "Form I..X or null",
      "verbFormNuance": "semantic effect or null",
      "irabRoleAr": "classical Arabic i'rab parse",
      "irabRoleEn": "clear English grammatical role",
      "caseOrMood": "raf" | "nasb" | "jarr" | "jazm" | "mabni" | "none",
      "explanation": "why it takes this exact case/mood/role",
      "gloss": "concise contextual English gloss",
      "balaghaNote": "optional rhetorical note or null",
      "dialectNote": "optional quick dialect bridge or null",
      "morphology": { "prefix": null, "stem": "...", "suffix": null },
      "confidence": "high" | "medium" | "low",
      "verified": false,
      "alternatives": []
    }
  ],
  "logicNodes": [
    { "id": "n-1", "type": "claim|premise|evidence|contrast|definition|conclusion|example|imagery", "labelAr": "...", "labelEn": "...", "summary": "...", "tokenStart": 0, "tokenEnd": 3 }
  ],
  "balaghaHighlights": [
    { "deviceAr": "...", "deviceEn": "...", "excerpt": "...", "explanation": "..." }
  ]
}`;
}

function extractJsonString(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("```")) {
    return trimmed.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  }
  return trimmed;
}

export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
export const FALLBACK_GEMINI_MODEL = "gemini-3.5-flash-lite";

function sanitizeGeminiModel(model?: string): string {
  const cleaned = (model || DEFAULT_GEMINI_MODEL)
    .trim()
    .replace(/^models\//i, "");
  if (!/^[a-z0-9][a-z0-9._-]{1,63}$/i.test(cleaned)) {
    return DEFAULT_GEMINI_MODEL;
  }
  return cleaned;
}

export async function analyzeWithGemini(params: {
  text: string;
  apiKey: string;
  model?: string;
  title?: string;
  genre?: PassageGenre;
}): Promise<AnalysisResult> {
  const localSeed = analyzeLocally(params.text, { title: params.title, genre: params.genre });
  const primaryModel = sanitizeGeminiModel(params.model);
  const candidates =
    primaryModel === FALLBACK_GEMINI_MODEL
      ? [primaryModel]
      : [primaryModel, FALLBACK_GEMINI_MODEL];

  let lastError = "Unknown Gemini error.";
  for (let i = 0; i < candidates.length; i++) {
    const modelName = candidates[i];
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelName)}:generateContent`;

    const generationConfig: Record<string, unknown> = {
      temperature: 0.15,
      responseMimeType: "application/json",
    };
    // Gemini Helium defaults to HIGH thinking which can exceed 30s proxy timeouts -> use LOW for snappy JSON parsing
    if (modelName.toLowerCase().includes("helium")) {
      generationConfig.thinkingConfig = { thinkingLevel: "LOW" };
    }

    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": params.apiKey.trim(),
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: buildSystemPrompt() }] },
        contents: [{ role: "user", parts: [{ text: buildUserPrompt(params.text, localSeed) }] }],
        generationConfig,
      }),
      signal: AbortSignal.timeout(20000),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      lastError = `Gemini API (${modelName}) returned ${res.status}: ${errText.slice(0, 220)}`;
      // Auto-retry with gemini-3.5-flash-lite if the requested model is unavailable/deprecated/over quota
      if ((res.status === 404 || res.status === 429) && i < candidates.length - 1) {
        continue;
      }
      throw new Error(lastError);
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!content) {
      lastError = `Gemini (${modelName}) returned an empty response.`;
      if (i < candidates.length - 1) continue;
      throw new Error(lastError);
    }

    return normalizeLlmResult(
      content,
      params.text,
      "gemini",
      `Analyzed with Gemini (${modelName})`,
      params.title,
      params.genre
    );
  }

  throw new Error(lastError);
}

export type LlmEngine = "gemini" | "openai" | "groq" | "openrouter" | "custom";

export async function analyzeWithOpenAICompatible(params: {
  text: string;
  baseUrl: string;
  apiKey?: string;
  model: string;
  engine: Exclude<LlmEngine, "gemini">;
  sourceLabel: string;
  extraHeaders?: Record<string, string>;
  title?: string;
  genre?: PassageGenre;
}): Promise<AnalysisResult> {
  const localSeed = analyzeLocally(params.text, { title: params.title, genre: params.genre });
  const normalizedBase = params.baseUrl.replace(/\/+$/, "");
  const endpoint = normalizedBase.endsWith("/chat/completions")
    ? normalizedBase
    : `${normalizedBase}/chat/completions`;

  // Safety: allow only https:// endpoints or localhost/127.0.0.1 http:// endpoints (for local Ollama/LM Studio)
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(endpoint);
  } catch {
    throw new Error("Invalid custom base URL.");
  }
  const isLocalHost =
    parsedUrl.hostname === "localhost" ||
    parsedUrl.hostname === "127.0.0.1" ||
    parsedUrl.hostname === "::1";
  if (parsedUrl.protocol !== "https:" && !(parsedUrl.protocol === "http:" && isLocalHost)) {
    throw new Error("Custom base URL must use https:// (or http://localhost for local Ollama/LM Studio).");
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(params.extraHeaders || {}),
  };
  if (params.apiKey?.trim()) {
    headers.Authorization = `Bearer ${params.apiKey.trim()}`;
  }

  const body: Record<string, unknown> = {
    model: params.model,
    temperature: 0.15,
    messages: [
      { role: "system", content: buildSystemPrompt() },
      { role: "user", content: buildUserPrompt(params.text, localSeed) },
    ],
  };
  // OpenAI & Groq support JSON mode reliably; OpenRouter/custom models sometimes reject it.
  if (params.engine === "openai" || params.engine === "groq") {
    body.response_format = { type: "json_object" };
  }

  const res = await fetch(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30000),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`${params.engine} API returned ${res.status}: ${errText.slice(0, 180)}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error(`${params.engine} returned an empty response.`);

  return normalizeLlmResult(
    content,
    params.text,
    params.engine,
    params.sourceLabel,
    params.title,
    params.genre
  );
}

export async function analyzeWithOpenAI(params: {
  text: string;
  apiKey: string;
  title?: string;
  genre?: PassageGenre;
}): Promise<AnalysisResult> {
  return analyzeWithOpenAICompatible({
    text: params.text,
    baseUrl: "https://api.openai.com/v1",
    apiKey: params.apiKey,
    model: "gpt-4o-mini",
    engine: "openai",
    sourceLabel: "Analyzed with OpenAI gpt-4o-mini",
    title: params.title,
    genre: params.genre,
  });
}

export async function analyzeWithGroq(params: {
  text: string;
  apiKey: string;
  model?: string;
  title?: string;
  genre?: PassageGenre;
}): Promise<AnalysisResult> {
  const model = params.model?.trim() || "llama-3.3-70b-versatile";
  return analyzeWithOpenAICompatible({
    text: params.text,
    baseUrl: "https://api.groq.com/openai/v1",
    apiKey: params.apiKey,
    model,
    engine: "groq",
    sourceLabel: `Analyzed with Groq (${model})`,
    title: params.title,
    genre: params.genre,
  });
}

export async function analyzeWithOpenRouter(params: {
  text: string;
  apiKey: string;
  model?: string;
  title?: string;
  genre?: PassageGenre;
}): Promise<AnalysisResult> {
  const model = params.model?.trim() || "meta-llama/llama-3.3-70b-instruct:free";
  return analyzeWithOpenAICompatible({
    text: params.text,
    baseUrl: "https://openrouter.ai/api/v1",
    apiKey: params.apiKey,
    model,
    engine: "openrouter",
    sourceLabel: `Analyzed with OpenRouter (${model})`,
    extraHeaders: {
      "HTTP-Referer": "https://github.com/salmanhaider14/bayan-lab",
      "X-Title": "Bayan Lab",
    },
    title: params.title,
    genre: params.genre,
  });
}

function coerceLlmJson(raw: unknown): unknown {
  if (!raw || typeof raw !== "object") return raw;
  const obj = raw as Record<string, unknown>;
  const validCases = new Set(["raf", "nasb", "jarr", "jazm", "mabni", "none"]);
  const validConf = new Set(["high", "medium", "low"]);
  const validPos = new Set(["noun", "verb", "particle", "pronoun", "adverb", "proper"]);

  const tokens = Array.isArray(obj.tokens)
    ? obj.tokens.map((tokRaw, idx) => {
        if (!tokRaw || typeof tokRaw !== "object") return tokRaw;
        const t = tokRaw as Record<string, unknown>;
        const surface = typeof t.surface === "string" ? t.surface : "";
        const morphRaw =
          t.morphology && typeof t.morphology === "object"
            ? (t.morphology as Record<string, unknown>)
            : {};
        const stem =
          typeof morphRaw.stem === "string" && morphRaw.stem.trim().length > 0
            ? morphRaw.stem
            : surface;
        const pos =
          typeof t.pos === "string" && validPos.has(t.pos) ? t.pos : "noun";
        const caseOrMood =
          typeof t.caseOrMood === "string" && validCases.has(t.caseOrMood)
            ? t.caseOrMood
            : "none";
        const confidence =
          typeof t.confidence === "string" && validConf.has(t.confidence)
            ? t.confidence
            : "medium";
        const hemistich =
          t.hemistich === "sadr" || t.hemistich === "ajuz" ? t.hemistich : undefined;

        return {
          ...t,
          id: typeof t.id === "string" && t.id ? t.id : `tok-${idx}`,
          position: typeof t.position === "number" ? t.position : idx,
          lineIndex: typeof t.lineIndex === "number" ? t.lineIndex : 0,
          hemistich,
          surface,
          leadingPunct: typeof t.leadingPunct === "string" ? t.leadingPunct : "",
          trailingPunct: typeof t.trailingPunct === "string" ? t.trailingPunct : "",
          voweled: typeof t.voweled === "string" && t.voweled ? t.voweled : surface,
          transliteration: typeof t.transliteration === "string" ? t.transliteration : "",
          pos,
          subPos: typeof t.subPos === "string" ? t.subPos : undefined,
          irabRoleAr: typeof t.irabRoleAr === "string" ? t.irabRoleAr : "",
          irabRoleEn: typeof t.irabRoleEn === "string" ? t.irabRoleEn : "",
          caseOrMood,
          explanation: typeof t.explanation === "string" ? t.explanation : "",
          gloss: typeof t.gloss === "string" ? t.gloss : "",
          morphology: {
            prefix: typeof morphRaw.prefix === "string" ? morphRaw.prefix : null,
            stem,
            suffix: typeof morphRaw.suffix === "string" ? morphRaw.suffix : null,
          },
          confidence,
          verified: false,
          alternatives: Array.isArray(t.alternatives) ? t.alternatives : [],
        };
      })
    : [];

  return {
    ...obj,
    title: typeof obj.title === "string" && obj.title ? obj.title : "Analyzed Arabic Passage",
    voweledText: typeof obj.voweledText === "string" ? obj.voweledText : "",
    translation: typeof obj.translation === "string" ? obj.translation : "",
    tokens,
    logicNodes: Array.isArray(obj.logicNodes) ? obj.logicNodes : [],
    balaghaHighlights: Array.isArray(obj.balaghaHighlights) ? obj.balaghaHighlights : [],
  };
}

function normalizeLlmResult(
  rawJsonText: string,
  originalText: string,
  engine: LlmEngine,
  sourceLabel?: string,
  overrideTitle?: string,
  overrideGenre?: PassageGenre
): AnalysisResult {
  const extracted = extractJsonString(rawJsonText);
  // If model wrapped JSON with extra prose, slice first {...} object
  const firstBrace = extracted.indexOf("{");
  const lastBrace = extracted.lastIndexOf("}");
  const candidate =
    firstBrace !== -1 && lastBrace > firstBrace
      ? extracted.slice(firstBrace, lastBrace + 1)
      : extracted;

  const parsedJson = JSON.parse(candidate);
  const payload = LlmPayloadSchema.parse(coerceLlmJson(parsedJson));
  const hash = stableHash(originalText);

  const normalized: AnalysisResult = {
    id: `${engine}-${hash}`,
    hash,
    title: overrideTitle?.trim() || payload.title,
    author: payload.author ?? null,
    source:
      sourceLabel ||
      (engine === "gemini" ? `Analyzed with Gemini (${DEFAULT_GEMINI_MODEL})` : `Analyzed with ${engine}`),
    era: null,
    genre: overrideGenre || payload.genre || detectGenre(originalText),
    meter: payload.meter ?? null,
    rawText: originalText.trim(),
    voweledText: payload.voweledText,
    translation: payload.translation,
    sentenceTypeNote: payload.sentenceTypeNote ?? null,
    summaryNote: payload.summaryNote ?? null,
    engine,
    isVerified: false,
    tokens: payload.tokens.map((t, idx) => ({
      ...t,
      id: t.id || `tok-${idx}`,
      position: idx,
    })),
    logicNodes: payload.logicNodes,
    balaghaHighlights: payload.balaghaHighlights,
    createdAt: new Date().toISOString(),
  };

  return AnalysisResultSchema.parse(normalized);
}
