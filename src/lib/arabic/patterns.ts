/**
 * Deterministic Arabic clitic segmentation, morphological pattern (wazn)
 * matching, verb form (I-X) identification, and ISRI-inspired root extraction.
 */

import { lightNormalize, stripTashkil } from "./normalize";

export interface MorphologicalGuess {
  prefix: string | null;
  stem: string;
  suffix: string | null;
  candidateRoot: string | null;
  pattern: string | null;
  verbForm: string | null;
  verbFormNuance: string | null;
  likelyPos: "noun" | "verb" | "particle";
  subPos: string;
  confidence: "medium" | "low";
  notes: string[];
}

export const VERB_FORM_NUANCES: Record<string, string> = {
  "Form I": "Base lexical meaning (فَعَلَ).",
  "Form II": "Causative or intensive meaning (فَعَّلَ — 'make someone do' / 'do repeatedly').",
  "Form III": "Associative or reciprocal action toward someone (فَاعَلَ).",
  "Form IV": "Causative / transitive shift (أَفْعَلَ — 'bring about / render').",
  "Form V": "Reflexive of Form II (تَفَعَّلَ — often gradual or acquired state).",
  "Form VI": "Mutual / reciprocal action among multiple parties (تَفَاعَلَ).",
  "Form VII": "Passive / inchoative / reflexive (اِنْفَعَلَ).",
  "Form VIII": "Reflexive or deliberate personal undertaking (اِفْتَعَلَ).",
  "Form IX": "Colors or physical states/defects (اِفْعَلَّ).",
  "Form X": "Seeking, requesting, or deeming something to be (اِسْتَفْعَلَ).",
};

const KNOWN_MULTI_PREFIXES = [
  "وبال", "فبال", "وكال", "فكال", "ولل", "فلل",
  "وس", "فس", "وال", "فال", "بال", "كال", "لل",
];

const SINGLE_PROCLITICS = new Set(["و", "ف", "ب", "ك", "ل", "س"]);

const PRONOUN_AND_INFL_SUFFIXES = [
  "هما", "كما", "تكم", "تهم", "ون", "ين", "ان", "ات", "تم", "تن", "نا", "ني", "ها", "هم", "هن", "كم", "كن", "وا", "ة", "ه", "ك",
];

interface PatternRule {
  length: number;
  check: (s: string) => boolean;
  extractRoot: (s: string) => string;
  pattern: string;
  verbForm: string | null;
  likelyPos: "noun" | "verb";
  subPos: string;
}

const PATTERN_RULES: PatternRule[] = [
  // Form X maṣdar / active participle / verb
  {
    length: 7,
    check: (s) => s.startsWith("است") && s[5] === "ا",
    extractRoot: (s) => s[3] + s[4] + s[6],
    pattern: "اِسْتِفْعَال",
    verbForm: "Form X",
    likelyPos: "noun",
    subPos: "verbal noun (maṣdar)",
  },
  {
    length: 6,
    check: (s) => s.startsWith("مست"),
    extractRoot: (s) => s[3] + s[4] + s[5],
    pattern: "مُسْتَفْعِل / مُسْتَفْعَل",
    verbForm: "Form X",
    likelyPos: "noun",
    subPos: "participle (ism fāʿil / mafʿūl)",
  },
  {
    length: 6,
    check: (s) => s.startsWith("است"),
    extractRoot: (s) => s[3] + s[4] + s[5],
    pattern: "اِسْتَفْعَلَ",
    verbForm: "Form X",
    likelyPos: "verb",
    subPos: "perfect verb (māḍī)",
  },
  {
    length: 6,
    check: (s) => /^[يتنا]ست/.test(s),
    extractRoot: (s) => s[3] + s[4] + s[5],
    pattern: "يَسْتَفْعِلُ",
    verbForm: "Form X",
    likelyPos: "verb",
    subPos: "imperfect verb (muḍāriʿ)",
  },
  // Form VIII maṣdar & verb & participle
  {
    length: 6,
    check: (s) => s.startsWith("ا") && s[2] === "ت" && s[4] === "ا",
    extractRoot: (s) => s[1] + s[3] + s[5],
    pattern: "اِفْتِعَال",
    verbForm: "Form VIII",
    likelyPos: "noun",
    subPos: "verbal noun (maṣdar)",
  },
  {
    length: 5,
    check: (s) => s.startsWith("ا") && s[2] === "ت",
    extractRoot: (s) => s[1] + s[3] + s[4],
    pattern: "اِفْتَعَلَ",
    verbForm: "Form VIII",
    likelyPos: "verb",
    subPos: "perfect verb (māḍī)",
  },
  {
    length: 5,
    check: (s) => s.startsWith("م") && s[2] === "ت",
    extractRoot: (s) => s[1] + s[3] + s[4],
    pattern: "مُفْتَعِل / مُفْتَعَل",
    verbForm: "Form VIII",
    likelyPos: "noun",
    subPos: "participle",
  },
  // Form VII maṣdar & verb
  {
    length: 6,
    check: (s) => s.startsWith("ان") && s[4] === "ا",
    extractRoot: (s) => s[2] + s[3] + s[5],
    pattern: "اِنْفِعَال",
    verbForm: "Form VII",
    likelyPos: "noun",
    subPos: "verbal noun (maṣdar)",
  },
  {
    length: 5,
    check: (s) => s.startsWith("ان"),
    extractRoot: (s) => s[2] + s[3] + s[4],
    pattern: "اِنْفَعَلَ",
    verbForm: "Form VII",
    likelyPos: "verb",
    subPos: "perfect verb (māḍī)",
  },
  // Form II / V maṣdar & participles
  {
    length: 5,
    check: (s) => s.startsWith("ت") && s[3] === "ي",
    extractRoot: (s) => s[1] + s[2] + s[4],
    pattern: "تَفْعِيل",
    verbForm: "Form II",
    likelyPos: "noun",
    subPos: "verbal noun (maṣdar)",
  },
  {
    length: 5,
    check: (s) => s.startsWith("ت") && s[3] === "ا",
    extractRoot: (s) => s[1] + s[2] + s[4],
    pattern: "تَفَاعُل",
    verbForm: "Form VI",
    likelyPos: "noun",
    subPos: "verbal noun (maṣdar)",
  },
  {
    length: 5,
    check: (s) => s.startsWith("مت"),
    extractRoot: (s) => s[2] + s[3] + s[4],
    pattern: "مُتَفَعِّل / مُتَفَعَّل",
    verbForm: "Form V",
    likelyPos: "noun",
    subPos: "participle",
  },
  {
    length: 5,
    check: (s) => s.startsWith("ا") && s[3] === "ا",
    extractRoot: (s) => s[1] + s[2] + s[4],
    pattern: "إِفْعَال",
    verbForm: "Form IV",
    likelyPos: "noun",
    subPos: "verbal noun (maṣdar)",
  },
  {
    length: 5,
    check: (s) => s.startsWith("م") && s[3] === "و",
    extractRoot: (s) => s[1] + s[2] + s[4],
    pattern: "مَفْعُول",
    verbForm: "Form I",
    likelyPos: "noun",
    subPos: "passive participle (ism mafʿūl)",
  },
  {
    length: 5,
    check: (s) => s[1] === "ا" && s[3] === "ي",
    extractRoot: (s) => s[0] + s[2] + s[4],
    pattern: "فَاعِيل (جمع)",
    verbForm: null,
    likelyPos: "noun",
    subPos: "broken plural",
  },
  {
    length: 5,
    check: (s) => s.startsWith("م") && s[2] === "ا",
    extractRoot: (s) => s[1] + s[3] + s[4],
    pattern: "مَفَاعِل / مُفَاعَل",
    verbForm: "Form III",
    likelyPos: "noun",
    subPos: "plural / participle",
  },
  // Length 4 patterns
  {
    length: 4,
    check: (s) => s[1] === "ا",
    extractRoot: (s) => s[0] + s[2] + s[3],
    pattern: "فَاعِل",
    verbForm: "Form I",
    likelyPos: "noun",
    subPos: "active participle (ism fāʿil)",
  },
  {
    length: 4,
    check: (s) => s[2] === "ي",
    extractRoot: (s) => s[0] + s[1] + s[3],
    pattern: "فَعِيل",
    verbForm: "Form I",
    likelyPos: "noun",
    subPos: "adjective (ṣifa mushabbaha)",
  },
  {
    length: 4,
    check: (s) => s[2] === "و",
    extractRoot: (s) => s[0] + s[1] + s[3],
    pattern: "فَعُول",
    verbForm: "Form I",
    likelyPos: "noun",
    subPos: "intensive noun (ṣīghat mubālagha)",
  },
  {
    length: 4,
    check: (s) => s[2] === "ا",
    extractRoot: (s) => s[0] + s[1] + s[3],
    pattern: "فَعَال / فِعَال",
    verbForm: "Form I",
    likelyPos: "noun",
    subPos: "verbal noun / noun",
  },
  {
    length: 4,
    check: (s) => s.startsWith("م"),
    extractRoot: (s) => s[1] + s[2] + s[3],
    pattern: "مَفْعَل / مُفَعِّل",
    verbForm: null,
    likelyPos: "noun",
    subPos: "noun of place/time or participle",
  },
  {
    length: 4,
    check: (s) => s.startsWith("ت"),
    extractRoot: (s) => s[1] + s[2] + s[3],
    pattern: "تَفْعَلُ / تَفَعَّلَ",
    verbForm: "Form V",
    likelyPos: "verb",
    subPos: "verb (t-prefix)",
  },
  {
    length: 4,
    check: (s) => s.startsWith("ي") || s.startsWith("ن"),
    extractRoot: (s) => s[1] + s[2] + s[3],
    pattern: "يَفْعَلُ / يَفْعُلُ",
    verbForm: "Form I",
    likelyPos: "verb",
    subPos: "imperfect verb (muḍāriʿ)",
  },
  {
    length: 4,
    check: (s) => s.startsWith("ا"),
    extractRoot: (s) => s[1] + s[2] + s[3],
    pattern: "أَفْعَلَ / أَفْعَلُ",
    verbForm: "Form IV",
    likelyPos: "verb",
    subPos: "Form IV verb or elative (ism tafḍīl)",
  },
];

/**
 * Strips one probable proclitic bundle and one probable enclitic/inflection suffix.
 * Preserves short words (<=3 chars) intact so core triliteral roots aren't over-stripped.
 */
export function segmentClitics(rawWord: string): {
  prefix: string | null;
  stem: string;
  suffix: string | null;
  hadDefiniteArticle: boolean;
} {
  const clean = stripTashkil(rawWord).trim();
  const norm = lightNormalize(clean);
  if (norm.length <= 2) {
    return { prefix: null, stem: clean, suffix: null, hadDefiniteArticle: false };
  }

  let prefix = "";
  let working = norm;
  let hadDefiniteArticle = false;

  // Check multi-letter proclitics first (وال، بال، لل، فبال...)
  for (const mp of KNOWN_MULTI_PREFIXES) {
    if (working.startsWith(mp) && working.length - mp.length >= 2) {
      prefix = mp;
      if (mp.endsWith("ال") || mp.endsWith("لل")) hadDefiniteArticle = true;
      working = working.slice(mp.length);
      break;
    }
  }

  if (!prefix) {
    if (working.startsWith("ال") && working.length >= 4) {
      prefix = "ال";
      hadDefiniteArticle = true;
      working = working.slice(2);
    } else if (working.length >= 4 && SINGLE_PROCLITICS.has(working[0])) {
      // Avoid stripping core ف / ك / و / ب / ل from 3-letter words (handled by length >= 4)
      // Also avoid stripping س from likely 4-letter nouns like سلام/سؤال? Keep heuristic conservative.
      if (working[0] !== "س" || working.length >= 5) {
        prefix = working[0];
        working = working.slice(1);
      }
    }
  }

  // Handle nested ال after single proclitic if e.g. وب + ال
  if (!hadDefiniteArticle && prefix.length === 1 && working.startsWith("ال") && working.length >= 4) {
    prefix += "ال";
    hadDefiniteArticle = true;
    working = working.slice(2);
  }

  let suffix = "";
  for (const suf of PRONOUN_AND_INFL_SUFFIXES) {
    if (working.endsWith(suf) && working.length - suf.length >= 3) {
      // Do not strip 'ة' if it looks like a very short core word
      suffix = suf;
      working = working.slice(0, working.length - suf.length);
      break;
    }
  }

  return {
    prefix: prefix || null,
    stem: working || clean,
    suffix: suffix || null,
    hadDefiniteArticle,
  };
}

/**
 * Produces a conservative, deterministic morphological hypothesis for an Arabic word.
 */
export function analyzeMorphology(rawWord: string): MorphologicalGuess {
  const seg = segmentClitics(rawWord);
  const stem = seg.stem;
  const notes: string[] = [];

  if (seg.hadDefiniteArticle) {
    notes.push("Definite article (الـ) confirms nominal status (اسم).");
  }
  if (seg.prefix?.includes("ب") || seg.prefix?.includes("ك") || seg.prefix?.includes("ل")) {
    notes.push(`Attached proclitic "${seg.prefix}" often marks prepositional/causal governance.`);
  }
  if (seg.suffix && ["ان", "ين", "ون", "ات", "ة"].includes(seg.suffix)) {
    if (seg.suffix === "ان") {
      notes.push(`Dual nominative ending "-ان" (مُثَنًّى مَرْفُوعٌ بِالْأَلِفِ) attached to singular stem "${seg.stem}".`);
    } else if (seg.suffix === "ون") {
      notes.push(`Sound masculine plural nominative ending "-ون" (مَرْفُوعٌ بِالْوَاوِ).`);
    } else if (seg.suffix === "ين") {
      notes.push(`Dual or sound masculine plural accusative/genitive ending "-ين" (مَنْصُوبٌ / مَجْرُورٌ بِالْيَاءِ).`);
    } else {
      notes.push(`Ending "-${seg.suffix}" marks nominal inflection (gender/number/case).`);
    }
  }

  // Exact triliteral base
  if (stem.length === 3) {
    const isDualNom = seg.suffix === "ان";
    const isSoundMascPl = seg.suffix === "ون";
    const isObliqueDualOrPl = seg.suffix === "ين";
    return {
      prefix: seg.prefix,
      stem,
      suffix: seg.suffix,
      candidateRoot: stem,
      pattern: seg.hadDefiniteArticle ? "فَعْل / فِعْل / فُعْل" : "فَعَلَ / فَعْل",
      verbForm: null,
      verbFormNuance: null,
      likelyPos:
        seg.hadDefiniteArticle || isDualNom || isSoundMascPl || isObliqueDualOrPl || seg.suffix === "ة" || seg.suffix === "ات"
          ? "noun"
          : "noun",
      subPos: isDualNom
        ? "dual noun (مُثَنًّى)"
        : isSoundMascPl
        ? "sound masc. plural"
        : isObliqueDualOrPl
        ? "dual / masc. plural (oblique)"
        : seg.hadDefiniteArticle
        ? "definite noun"
        : "triliteral base",
      confidence: isDualNom || isSoundMascPl || isObliqueDualOrPl ? "medium" : "low",
      notes,
    };
  }

  for (const rule of PATTERN_RULES) {
    if (stem.length === rule.length && rule.check(stem)) {
      const root = rule.extractRoot(stem);
      const isNominalOverride = seg.hadDefiniteArticle || seg.suffix === "ة" || seg.suffix === "ات";
      const pos = isNominalOverride ? "noun" : rule.likelyPos;
      return {
        prefix: seg.prefix,
        stem,
        suffix: seg.suffix,
        candidateRoot: root,
        pattern: rule.pattern,
        verbForm: rule.verbForm,
        verbFormNuance: rule.verbForm ? VERB_FORM_NUANCES[rule.verbForm] || null : null,
        likelyPos: pos,
        subPos: isNominalOverride && rule.likelyPos === "verb" ? "nominalized form" : rule.subPos,
        confidence: "medium",
        notes,
      };
    }
  }

  // Fallback consonant stripping for longer words: drop long vowels ا و ي after length > 3
  let reduced = stem.replace(/[اوي]/g, "");
  if (reduced.length > 3 && reduced.startsWith("م")) {
    reduced = reduced.slice(1);
  }
  const candidateRoot = reduced.length === 3 || reduced.length === 4 ? reduced : stem.slice(0, 3);

  return {
    prefix: seg.prefix,
    stem,
    suffix: seg.suffix,
    candidateRoot,
    pattern: null,
    verbForm: null,
    verbFormNuance: null,
    likelyPos: seg.hadDefiniteArticle || seg.suffix === "ة" ? "noun" : "noun",
    subPos: "unverified stem",
    confidence: "low",
    notes: [...notes, "Heuristic stem only — verify root in Doha Dictionary / Almaany or enable AI analysis."],
  };
}
