/**
 * Core Arabic text normalization, diacritic (tashkil) processing,
 * case-ending isolation, and tokenization utilities.
 */

// Unicode range for Arabic diacritics (harakat, shadda, sukun, tanwin, dagger alif)
const TASHKIL_REGEX = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]/g;
const SINGLE_DIACRITIC_REGEX = /^[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]$/;
const TATWEEL_REGEX = /\u0640/g;
const ARABIC_LETTER_REGEX = /[\u0621-\u064A\u0671]/;
const PUNCTUATION_EDGE_REGEX = /^([^\u0621-\u064A\u0671\u064B-\u065F\u0670]+)([\s\S]*?)([^\u0621-\u064A\u0671\u064B-\u065F\u0670]+)?$/;

export function stripTashkil(text: string): string {
  return text.replace(TASHKIL_REGEX, "");
}

export function stripTatweel(text: string): string {
  return text.replace(TATWEEL_REGEX, "");
}

/**
 * Normalizes hamza carriers, alif maqsura, and ta marbuta strictly for matching / lookup keys.
 * Never display normalized text directly to the reader.
 */
export function normalizeArabic(text: string): string {
  return stripTatweel(stripTashkil(text))
    .replace(/[\u0622\u0623\u0625\u0671]/g, "\u0627") // آ أ إ ٱ -> ا
    .replace(/\u0649/g, "\u064A") // ى -> ي
    .replace(/\u0629/g, "\u0647") // ة -> ه
    .replace(/\u0624/g, "\u0648") // ؤ -> و
    .replace(/\u0626/g, "\u064A") // ئ -> ي
    .trim();
}

/**
 * Light normalization: removes tashkil and tatweel, standardizes alif variants
 * while preserving ta marbuta and alif maqsura for morphological patterns.
 */
export function lightNormalize(text: string): string {
  return stripTatweel(stripTashkil(text))
    .replace(/[\u0622\u0623\u0625\u0671]/g, "\u0627")
    .trim();
}

export function containsArabic(text: string): boolean {
  return ARABIC_LETTER_REGEX.test(text);
}

/**
 * Splits a voweled Arabic word into its base letters paired with trailing diacritics,
 * allowing us to keep only the final i'rab ending for "Case Endings" study mode.
 */
export function keepFinalCaseEnding(voweledWord: string): {
  stem: string;
  ending: string;
} {
  const clusters: Array<{ letter: string; marks: string }> = [];
  for (const ch of voweledWord) {
    if (SINGLE_DIACRITIC_REGEX.test(ch)) {
      if (clusters.length > 0) {
        clusters[clusters.length - 1].marks += ch;
      }
    } else {
      clusters.push({ letter: ch, marks: "" });
    }
  }

  if (clusters.length === 0) {
    return { stem: voweledWord, ending: "" };
  }

  // Locate the last actual Arabic consonant/letter (ignoring trailing punctuation)
  let lastLetterIdx = clusters.length - 1;
  while (lastLetterIdx > 0 && !ARABIC_LETTER_REGEX.test(clusters[lastLetterIdx].letter)) {
    lastLetterIdx--;
  }

  // For words ending in unvoweled alif tanwin (e.g. كتاباً), reveal the preceding letter's tanwin
  const last = clusters[lastLetterIdx];
  const prev = lastLetterIdx > 0 ? clusters[lastLetterIdx - 1] : null;
  if (last.letter === "\u0627" && last.marks === "" && prev && /[\u064B]/.test(prev.marks)) {
    const stem = clusters
      .slice(0, lastLetterIdx - 1)
      .map((c) => c.letter)
      .join("");
    return {
      stem: stem + prev.letter,
      ending: prev.marks + last.letter + clusters.slice(lastLetterIdx + 1).map((c) => c.letter + c.marks).join(""),
    };
  }

  const stem = clusters
    .slice(0, lastLetterIdx)
    .map((c) => c.letter)
    .join("") + last.letter;

  const ending =
    last.marks +
    clusters
      .slice(lastLetterIdx + 1)
      .map((c) => c.letter + c.marks)
      .join("");

  return { stem, ending };
}

/**
 * Formats a root string like "كتب" into spaced display form "ك ت ب".
 */
export function formatRootSpaced(root: string | null | undefined): string {
  if (!root) return "";
  const clean = stripTashkil(root).replace(/[\s\-ـ]/g, "");
  return Array.from(clean).join(" ");
}

/**
 * Strips spaces/hyphens from root string for lookup URLs and equality matching.
 */
export function compactRoot(root: string | null | undefined): string {
  if (!root) return "";
  return stripTashkil(root).replace(/[\s\-ـ]/g, "");
}

export interface RawWordToken {
  surface: string;
  leadingPunct: string;
  core: string;
  trailingPunct: string;
  lineIndex: number;
  position: number;
  isPoetrySeparator?: boolean;
}

/**
 * Tokenizes raw Arabic prose or poetry while preserving line breaks and punctuation.
 * Recognizes poetry hemistich separators like `...`, `…`, `*`, or `|`.
 */
export function tokenizeArabicText(text: string): RawWordToken[] {
  const lines = text.split(/\r?\n/);
  const tokens: RawWordToken[] = [];
  let position = 0;

  for (let lineIndex = 0; lineIndex < lines.length; lineIndex++) {
    const rawLine = lines[lineIndex].trim();
    if (!rawLine) continue;

    const parts = rawLine.split(/\s+/);
    for (const part of parts) {
      if (!part) continue;
      if (part === "..." || part === "…" || part === "*" || part === "|" || part === "؍" || part === "—") {
        tokens.push({
          surface: part,
          leadingPunct: "",
          core: part,
          trailingPunct: "",
          lineIndex,
          position,
          isPoetrySeparator: true,
        });
        continue;
      }

      if (!containsArabic(part)) continue;

      let leadingPunct = "";
      let core = part;
      let trailingPunct = "";

      const leadMatch = core.match(/^[^\u0621-\u064A\u0671\u064B-\u065F\u0670]+/);
      if (leadMatch) {
        leadingPunct = leadMatch[0];
        core = core.slice(leadingPunct.length);
      }

      const trailMatch = core.match(/[^\u0621-\u064A\u0671\u064B-\u065F\u0670]+$/);
      if (trailMatch) {
        trailingPunct = trailMatch[0];
        core = core.slice(0, core.length - trailingPunct.length);
      }

      // Guard fallback if regex edge differed
      if (!core) {
        const edge = part.match(PUNCTUATION_EDGE_REGEX);
        core = edge?.[2] || part;
      }

      tokens.push({
        surface: part,
        leadingPunct,
        core,
        trailingPunct,
        lineIndex,
        position: position++,
      });
    }
  }

  return tokens;
}

/**
 * Normalizes passage text for cache keys.
 */
export function canonicalPassageKey(text: string): string {
  return text.trim().replace(/\s+/g, " ");
}

/**
 * Cross-runtime deterministic FNV-1a hex hash (safe for browser & Node Edge runtimes).
 */
export function stableHash(input: string): string {
  const normalized = canonicalPassageKey(input);
  let h1 = 0xdeadbeef ^ normalized.length;
  let h2 = 0x41c6ce57 ^ normalized.length;
  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, "0") + (h1 >>> 0).toString(16).padStart(8, "0");
}
