/**
 * Grounded LLM analyzer (Gemini 2.5 Flash or OpenAI gpt-4o-mini).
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

export async function analyzeWithGemini(params: {
  text: string;
  apiKey: string;
  title?: string;
  genre?: PassageGenre;
}): Promise<AnalysisResult> {
  const localSeed = analyzeLocally(params.text, { title: params.title, genre: params.genre });
  const endpoint =
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

  const res = await fetch(`${endpoint}?key=${encodeURIComponent(params.apiKey)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: buildSystemPrompt() }] },
      contents: [{ role: "user", parts: [{ text: buildUserPrompt(params.text, localSeed) }] }],
      generationConfig: {
        temperature: 0.15,
        responseMimeType: "application/json",
      },
    }),
    signal: AbortSignal.timeout(25000),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Gemini API returned ${res.status}: ${errText.slice(0, 180)}`);
  }

  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const content = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!content) throw new Error("Gemini returned an empty response.");

  return normalizeLlmResult(content, params.text, "gemini", params.title, params.genre);
}

export async function analyzeWithOpenAI(params: {
  text: string;
  apiKey: string;
  title?: string;
  genre?: PassageGenre;
}): Promise<AnalysisResult> {
  const localSeed = analyzeLocally(params.text, { title: params.title, genre: params.genre });

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${params.apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      temperature: 0.15,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: buildSystemPrompt() },
        { role: "user", content: buildUserPrompt(params.text, localSeed) },
      ],
    }),
    signal: AbortSignal.timeout(25000),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`OpenAI API returned ${res.status}: ${errText.slice(0, 180)}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = data.choices?.[0]?.message?.content;
  if (!content) throw new Error("OpenAI returned an empty response.");

  return normalizeLlmResult(content, params.text, "openai", params.title, params.genre);
}

function normalizeLlmResult(
  rawJsonText: string,
  originalText: string,
  engine: "gemini" | "openai",
  overrideTitle?: string,
  overrideGenre?: PassageGenre
): AnalysisResult {
  const parsedJson = JSON.parse(extractJsonString(rawJsonText));
  const payload = LlmPayloadSchema.parse(parsedJson);
  const hash = stableHash(originalText);

  const normalized: AnalysisResult = {
    id: `${engine}-${hash}`,
    hash,
    title: overrideTitle?.trim() || payload.title,
    author: payload.author ?? null,
    source: engine === "gemini" ? "Analyzed with Gemini 2.5 Flash" : "Analyzed with OpenAI gpt-4o-mini",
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
