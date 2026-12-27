import { z } from "zod";

export const PartOfSpeechSchema = z.enum(["noun", "verb", "particle", "pronoun", "adverb", "proper"]);
export type PartOfSpeech = z.infer<typeof PartOfSpeechSchema>;

export const CaseOrMoodSchema = z.enum(["raf", "nasb", "jarr", "jazm", "mabni", "none"]);
export type CaseOrMood = z.infer<typeof CaseOrMoodSchema>;

export const ConfidenceSchema = z.enum(["high", "medium", "low"]);
export type Confidence = z.infer<typeof ConfidenceSchema>;

export const PassageGenreSchema = z.enum(["prose", "poetry", "logic", "modern"]);
export type PassageGenre = z.infer<typeof PassageGenreSchema>;

export const LogicNodeTypeSchema = z.enum([
  "claim",
  "premise",
  "evidence",
  "contrast",
  "definition",
  "conclusion",
  "example",
  "imagery",
]);
export type LogicNodeType = z.infer<typeof LogicNodeTypeSchema>;

export const TokenMorphologySchema = z.object({
  prefix: z.string().nullable().optional(),
  stem: z.string(),
  suffix: z.string().nullable().optional(),
});

export const TokenAlternativeSchema = z.object({
  root: z.string().nullable().optional(),
  pos: PartOfSpeechSchema,
  irabRoleEn: z.string(),
  gloss: z.string(),
  note: z.string(),
});

export const TokenAnalysisSchema = z.object({
  id: z.string(),
  position: z.number().int().nonnegative(),
  lineIndex: z.number().int().nonnegative().default(0),
  hemistich: z.enum(["sadr", "ajuz"]).optional(),
  surface: z.string(),
  leadingPunct: z.string().default(""),
  trailingPunct: z.string().default(""),
  voweled: z.string(),
  transliteration: z.string().default(""),
  pos: PartOfSpeechSchema,
  subPos: z.string().optional(),
  lemma: z.string().nullable().default(null),
  root: z.string().nullable().default(null),
  rootMeaning: z.string().nullable().default(null),
  pattern: z.string().nullable().default(null),
  verbForm: z.string().nullable().default(null),
  verbFormNuance: z.string().nullable().default(null),
  irabRoleAr: z.string(),
  irabRoleEn: z.string(),
  caseOrMood: CaseOrMoodSchema.default("none"),
  explanation: z.string(),
  gloss: z.string(),
  balaghaNote: z.string().nullable().default(null),
  dialectNote: z.string().nullable().default(null),
  morphology: TokenMorphologySchema,
  confidence: ConfidenceSchema.default("medium"),
  verified: z.boolean().default(false),
  alternatives: z.array(TokenAlternativeSchema).default([]),
});
export type TokenAnalysis = z.infer<typeof TokenAnalysisSchema>;

export const LogicNodeSchema = z.object({
  id: z.string(),
  type: LogicNodeTypeSchema,
  labelAr: z.string(),
  labelEn: z.string(),
  summary: z.string(),
  tokenStart: z.number().int().nonnegative(),
  tokenEnd: z.number().int().nonnegative(),
});
export type LogicNode = z.infer<typeof LogicNodeSchema>;

export const BalaghaHighlightSchema = z.object({
  deviceAr: z.string(),
  deviceEn: z.string(),
  excerpt: z.string(),
  explanation: z.string(),
});
export type BalaghaHighlight = z.infer<typeof BalaghaHighlightSchema>;

export const AnalysisResultSchema = z.object({
  id: z.string(),
  hash: z.string(),
  title: z.string(),
  author: z.string().nullable().default(null),
  source: z.string().nullable().default(null),
  era: z.string().nullable().default(null),
  genre: PassageGenreSchema.default("prose"),
  meter: z.string().nullable().default(null),
  rawText: z.string(),
  voweledText: z.string(),
  translation: z.string(),
  sentenceTypeNote: z.string().nullable().default(null),
  summaryNote: z.string().nullable().default(null),
  engine: z.enum(["curated", "gemini", "openai", "groq", "openrouter", "custom", "local-morph"]),
  isVerified: z.boolean().default(false),
  tokens: z.array(TokenAnalysisSchema),
  logicNodes: z.array(LogicNodeSchema).default([]),
  balaghaHighlights: z.array(BalaghaHighlightSchema).default([]),
  createdAt: z.string(),
});
export type AnalysisResult = z.infer<typeof AnalysisResultSchema>;

export const ProviderChoiceSchema = z.enum([
  "auto",
  "local",
  "gemini",
  "openai",
  "groq",
  "openrouter",
  "custom",
]);
export type ProviderChoice = z.infer<typeof ProviderChoiceSchema>;

export const AnalyzeRequestSchema = z.object({
  text: z.string().min(2, "Please paste at least one Arabic word.").max(2500, "For the MVP, please keep passages under 2,500 characters (~350 words)."),
  title: z.string().max(120).optional(),
  genre: PassageGenreSchema.optional(),
  provider: ProviderChoiceSchema.optional().default("auto"),
});
export type AnalyzeRequest = z.infer<typeof AnalyzeRequestSchema>;

export type ReviewCardType = "root" | "irab" | "meaning" | "pattern";

export interface ReviewCard {
  id: string;
  cardType: ReviewCardType;
  arabicTarget: string;
  contextLine: string;
  prompt: string;
  answer: string;
  detail: string;
  root: string | null;
  passageTitle: string;
  ease: number;
  intervalDays: number;
  repetitions: number;
  dueAt: string;
  lastReviewedAt?: string;
}

export interface TokenOverride {
  root?: string | null;
  lemma?: string | null;
  pattern?: string | null;
  irabRoleAr?: string;
  irabRoleEn?: string;
  caseOrMood?: CaseOrMood;
  gloss?: string;
  explanation?: string;
  updatedAt: string;
}

export type ArabicFontChoice = "amiri" | "noto-naskh" | "plex-arabic";

export interface UserSettings {
  preferredProvider: ProviderChoice;
  geminiApiKey: string;
  geminiModel: string;
  openaiApiKey: string;
  groqApiKey: string;
  openrouterApiKey: string;
  openrouterModel: string;
  customBaseUrl: string;
  customApiKey: string;
  customModel: string;
  autoLookup: boolean;
  showPosColors: boolean;
  showCaseColors: boolean;
  showInlineRoots: boolean;
  showUrduBridges: boolean;
  tashkilMode: "raw" | "endings" | "full";
  arabicFont: ArabicFontChoice;
  arabicFontSize: number;
  arabicLineHeight: number;
}
