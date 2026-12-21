/**
 * Deterministic offline Arabic analyzer.
 * Runs instantaneously with zero API key required:
 * 1. Tokenizes prose or poetry lines (detecting hemistich separators)
 * 2. Matches closed-class particles & governance rules (ḥurūf al-jarr, naṣb, jazm, inna/kāna)
 * 3. Matches curated classical lexicon entries
 * 4. Runs clitic segmentation + pattern/root heuristics
 * 5. Propagates simple contextual i'rāb hints (e.g. noun after ḥarf jarr -> majrūr)
 */

import { AnalysisResult, PassageGenre, TokenAnalysis } from "../schemas";
import { lookupLexiconByRoot, lookupLexiconByWord } from "./lexicon";
import {
  canonicalPassageKey,
  lightNormalize,
  stableHash,
  stripTashkil,
  tokenizeArabicText,
} from "./normalize";
import { lookupParticle } from "./particles";
import { analyzeMorphology, VERB_FORM_NUANCES } from "./patterns";

export function detectGenre(text: string): PassageGenre {
  if (text.includes("...") || text.includes("…") || text.includes("*") || text.includes("|")) {
    return "poetry";
  }
  const norm = lightNormalize(text);
  if (
    norm.includes("مقدمه") ||
    norm.includes("نتيجه") ||
    norm.includes("قياس") ||
    norm.includes("برهان") ||
    norm.includes("قضيه") ||
    norm.includes("كل انسان")
  ) {
    return "logic";
  }
  return "prose";
}

export function analyzeLocally(
  rawText: string,
  options?: { title?: string; genre?: PassageGenre }
): AnalysisResult {
  const cleanedText = rawText.trim();
  const hash = stableHash(cleanedText);
  const genre = options?.genre || detectGenre(cleanedText);
  const rawTokens = tokenizeArabicText(cleanedText);

  const tokens: TokenAnalysis[] = [];
  let prevGovernor: "jarr" | "nasb" | "jazm" | "inna-ism" | "kana-ism" | null = null;
  const seenSeparatorOnLine = new Map<number, boolean>();

  for (const rt of rawTokens) {
    if (rt.isPoetrySeparator) {
      seenSeparatorOnLine.set(rt.lineIndex, true);
      prevGovernor = null;
      continue;
    }

    const hemistich: "sadr" | "ajuz" | undefined =
      genre === "poetry"
        ? seenSeparatorOnLine.get(rt.lineIndex)
          ? "ajuz"
          : "sadr"
        : undefined;

    const bareWord = stripTashkil(rt.core);
    const particle = lookupParticle(bareWord);

    if (particle) {
      const pos =
        particle.category === "pronoun"
          ? "pronoun"
          : particle.category === "kana"
          ? "verb"
          : particle.category === "preposition" && particle.caseOrMood === "nasb"
          ? "adverb"
          : "particle";

      tokens.push({
        id: `tok-${rt.position}`,
        position: rt.position,
        lineIndex: rt.lineIndex,
        hemistich,
        surface: rt.core,
        leadingPunct: rt.leadingPunct,
        trailingPunct: rt.trailingPunct,
        voweled: rt.core !== bareWord ? rt.core : particle.voweled,
        transliteration: particle.transliteration,
        pos,
        subPos: particle.category,
        lemma: stripTashkil(particle.voweled.split("/")[0].trim()),
        root: null,
        rootMeaning: null,
        pattern: null,
        verbForm: null,
        verbFormNuance: null,
        irabRoleAr: particle.irabRoleAr,
        irabRoleEn: particle.irabRoleEn,
        caseOrMood: particle.caseOrMood,
        explanation: particle.explanation,
        gloss: particle.gloss,
        balaghaNote: null,
        dialectNote: null,
        morphology: { prefix: null, stem: bareWord, suffix: null },
        confidence: "high",
        verified: true,
        alternatives: [],
      });
      prevGovernor = particle.governsNext || null;
      continue;
    }

    const morph = analyzeMorphology(rt.core);
    const directLex =
      lookupLexiconByWord(bareWord) || lookupLexiconByWord(morph.stem);
    const rootLex =
      directLex?.rootEntry || lookupLexiconByRoot(morph.candidateRoot);

    const resolvedRoot = directLex?.rootEntry.root || rootLex?.root || morph.candidateRoot;
    const resolvedPattern = directLex?.derivative.pattern || morph.pattern;
    const resolvedForm = directLex?.derivative.form || morph.verbForm;
    const resolvedPos = directLex?.derivative.pos || morph.likelyPos;

    // Contextual governance hint from immediately preceding particle
    let irabRoleAr = "تَحْلِيلٌ صَرْفِيٌّ مَحَلِّيٌّ";
    let irabRoleEn = resolvedPos === "verb" ? "Verb (contextual role needs AI/review)" : "Noun (contextual role needs AI/review)";
    let caseOrMood: TokenAnalysis["caseOrMood"] = "none";
    let explanation =
      directLex
        ? `Matched in the built-in classical lexicon (${directLex.rootEntry.semanticField}). ${morph.notes.join(" ")}`
        : morph.notes.join(" ") || "Parsed deterministically by the offline morphological stemmer. Add a Gemini or OpenAI key in Settings for full contextual iʿrāb.";
    let confidence: TokenAnalysis["confidence"] = directLex ? "medium" : morph.confidence;

    if (prevGovernor === "jarr" && resolvedPos !== "verb") {
      irabRoleAr = "اسْمٌ مَجْرُورٌ (تَقْدِيرًا بَعْدَ حَرْفِ الْجَرِّ)";
      irabRoleEn = "Genitive noun (likely majrūr)";
      caseOrMood = "jarr";
      explanation = `Follows a genitive governor (ḥarf jarr / ẓarf), so it is likely in the genitive case (majrūr). ${explanation}`;
      confidence = "medium";
    } else if (prevGovernor === "nasb" && resolvedPos === "verb") {
      irabRoleAr = "فِعْلٌ مُضَارِعٌ مَنْصُوبٌ (بَعْدَ أَدَاةِ نَصْبٍ)";
      irabRoleEn = "Subjunctive verb (likely manṣūb)";
      caseOrMood = "nasb";
      explanation = `Follows a subjunctive particle (ḥarf naṣb). ${explanation}`;
      confidence = "medium";
    } else if (prevGovernor === "jazm" && resolvedPos === "verb") {
      irabRoleAr = "فِعْلٌ مُضَارِعٌ مَجْزُومٌ (بَعْدَ أَدَاةِ جَزْمٍ)";
      irabRoleEn = "Jussive verb (likely majzūm)";
      caseOrMood = "jazm";
      explanation = `Follows a jussive particle (ḥarf jazm). ${explanation}`;
      confidence = "medium";
    } else if (prevGovernor === "inna-ism" && resolvedPos !== "verb") {
      irabRoleAr = "اسْمُ إِنَّ مَنْصُوبٌ (تَقْدِيرًا)";
      irabRoleEn = "Likely subject of inna/sister (manṣūb)";
      caseOrMood = "nasb";
      explanation = `Follows an inna-class particle, so it is typically its accusative subject (ism inna). ${explanation}`;
      confidence = "medium";
    } else if (prevGovernor === "kana-ism" && resolvedPos !== "verb") {
      irabRoleAr = "اسْمُ كَانَ مَرْفُوعٌ (تَقْدِيرًا)";
      irabRoleEn = "Likely subject of kāna/sister (marfūʿ)";
      caseOrMood = "raf";
      explanation = `Follows a kāna-class verb, so it is typically its nominative subject (ism kāna). ${explanation}`;
      confidence = "medium";
    } else if (morph.prefix?.includes("ب") || morph.prefix?.includes("ك") || morph.prefix?.includes("ل")) {
      if (resolvedPos !== "verb") {
        irabRoleAr = "جَارٌّ وَمَجْرُورٌ (بِحَرْفٍ مُتَّصِلٍ)";
        irabRoleEn = "Attached preposition + genitive noun";
        caseOrMood = "jarr";
        confidence = "medium";
      }
    }

    const canUseLexVoweled =
      rt.core === bareWord &&
      !morph.prefix &&
      !morph.suffix &&
      directLex &&
      caseOrMood === "none";

    tokens.push({
      id: `tok-${rt.position}`,
      position: rt.position,
      lineIndex: rt.lineIndex,
      hemistich,
      surface: rt.core,
      leadingPunct: rt.leadingPunct,
      trailingPunct: rt.trailingPunct,
      voweled: canUseLexVoweled ? directLex.derivative.voweled : rt.core,
      transliteration: "",
      pos: resolvedPos,
      subPos: morph.subPos,
      lemma: directLex?.derivative.lemma || morph.stem,
      root: resolvedRoot,
      rootMeaning: rootLex?.coreMeaning || null,
      pattern: resolvedPattern,
      verbForm: resolvedForm || null,
      verbFormNuance: resolvedForm ? VERB_FORM_NUANCES[resolvedForm] || null : null,
      irabRoleAr,
      irabRoleEn,
      caseOrMood,
      explanation,
      gloss: directLex?.derivative.gloss || (rootLex ? `related to: ${rootLex.coreMeaning}` : "Look up in Doha / Almaany or enable AI"),
      balaghaNote: rootLex?.classicalNote || null,
      dialectNote: rootLex?.dialectBridge || null,
      morphology: {
        prefix: morph.prefix,
        stem: morph.stem,
        suffix: morph.suffix,
      },
      confidence,
      verified: false,
      alternatives: [],
    });

    prevGovernor = null;
  }

  return {
    id: `local-${hash}`,
    hash,
    title: options?.title?.trim() || buildAutoTitle(cleanedText),
    author: null,
    source: "Custom text (Local Morphological Engine)",
    era: null,
    genre,
    meter: null,
    rawText: canonicalPassageKey(cleanedText) === cleanedText ? cleanedText : cleanedText,
    voweledText: tokens.map((t) => `${t.leadingPunct}${t.voweled}${t.trailingPunct}`).join(" "),
    translation:
      "Connect a Gemini or OpenAI API key in Settings for a full contextual English translation, complete tashkīl, and manṭiq argument tree. Meanwhile, click any word to inspect its root, clitics, pattern, lexicon note, and jump straight to Doha Dictionary & Almaany.",
    sentenceTypeNote:
      genre === "poetry"
        ? "Formatted in classical poetry hemistich mode (ṣadr / ʿajuz)."
        : "Offline morphological parse — closed-class particles and curated classical roots are verified; open-class iʿrāb roles are heuristic.",
    summaryNote: `Analyzed ${tokens.length} Arabic tokens offline with zero API calls.`,
    engine: "local-morph",
    isVerified: false,
    tokens,
    logicNodes: [],
    balaghaHighlights: [],
    createdAt: new Date().toISOString(),
  };
}

function buildAutoTitle(text: string): string {
  const words = stripTashkil(text).trim().split(/\s+/).slice(0, 5).join(" ");
  return words.length > 0 ? words + (text.split(/\s+/).length > 5 ? "…" : "") : "Custom Arabic Passage";
}
