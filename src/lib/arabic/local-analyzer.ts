/**
 * Deterministic offline Arabic analyzer.
 * Runs instantaneously with zero API key required:
 * 1. Tokenizes prose or poetry lines (detecting hemistich separators)
 * 2. Matches closed-class particles AND compound preposition/particle+pronoun clitics (لي، لك، له، بها، إنه...)
 * 3. Matches curated classical lexicon entries
 * 4. Runs clitic segmentation + dual/plural + pattern/root heuristics
 * 5. Propagates real syntactic governance rules:
 *    - ḥarf jarr -> majrūr
 *    - ḥarf naṣb -> manṣūb verb
 *    - ḥarf jazm -> majzūm verb
 *    - inna -> ism inna (manṣūb)
 *    - kāna + shibh jumla (لي/له/فيها...) + noun -> preposed khabar kāna + delayed ism kāna (marfūʿ, by alif if dual!)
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
  type SyntacticGovernor = "jarr" | "nasb" | "jazm" | "inna-ism" | "kana-ism" | "kana-delayed-ism" | null;
  let prevGovernor: SyntacticGovernor = null;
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

      // Classic Arabic rule: كان + لي/له/في... -> preposed predicate (خبر كان مقدم) + delayed subject (اسم كان مؤخر)!
      let irabRoleAr = particle.irabRoleAr;
      let irabRoleEn = particle.irabRoleEn;
      let explanation = particle.explanation;
      let nextGov: SyntacticGovernor = particle.governsNext || null;

      if (prevGovernor === "kana-ism" && particle.isPrepositionalPhrase) {
        irabRoleAr = `${particle.irabRoleAr} · خَبَرُ كَانَ مُقَدَّمٌ`;
        irabRoleEn = `${particle.irabRoleEn} · preposed khabar kāna`;
        explanation = `${particle.explanation} Because it follows كَانَ directly, this semi-clause (shibh jumla) sits in the accusative slot as a fronted predicate (فِي مَحَلِّ نَصْبٍ خَبَرُ كَانَ مُقَدَّمٌ) — commonly expressing possession ('had').`;
        nextGov = "kana-delayed-ism";
      }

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
        irabRoleAr,
        irabRoleEn,
        caseOrMood: particle.caseOrMood,
        explanation,
        gloss: particle.gloss,
        balaghaNote: null,
        dialectNote: null,
        morphology: {
          prefix: particle.prefixPart ?? null,
          stem: particle.stemPart ?? bareWord,
          suffix: particle.suffixPart ?? null,
        },
        confidence: "high",
        verified: true,
        alternatives: [],
      });
      prevGovernor = nextGov;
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
    const isDualNom = morph.suffix === "ان" && resolvedPos !== "verb";
    const isSoundMascPlNom = morph.suffix === "ون" && resolvedPos !== "verb";

    // Contextual governance rules
    let irabRoleAr = isDualNom
      ? "اسْمٌ مُثَنًّى مَرْفُوعٌ بِالْأَلِفِ"
      : isSoundMascPlNom
      ? "جَمْعُ مُذَكَّرٍ سَالِمٌ مَرْفُوعٌ بِالْوَاوِ"
      : "تَحْلِيلٌ صَرْفِيٌّ مَحَلِّيٌّ";
    let irabRoleEn = isDualNom
      ? "Dual noun (nominative by alif)"
      : isSoundMascPlNom
      ? "Sound masc. plural (nominative by wāw)"
      : resolvedPos === "verb"
      ? "Verb (morphological parse)"
      : "Noun (morphological parse)";
    let caseOrMood: TokenAnalysis["caseOrMood"] =
      isDualNom || isSoundMascPlNom ? "raf" : "none";
    let explanation = directLex
      ? `Matched in the built-in classical lexicon (${directLex.rootEntry.semanticField}). ${morph.notes.join(" ")}`
      : morph.notes.join(" ") || "Parsed deterministically by the morphological stemmer.";
    let confidence: TokenAnalysis["confidence"] = directLex ? "medium" : morph.confidence;

    if (prevGovernor === "kana-delayed-ism" && resolvedPos !== "verb") {
      irabRoleAr = isDualNom
        ? "اسْمُ كَانَ مُؤَخَّرٌ مَرْفُوعٌ بِالْأَلِفِ لِأَنَّهُ مُثَنًّى"
        : isSoundMascPlNom
        ? "اسْمُ كَانَ مُؤَخَّرٌ مَرْفُوعٌ بِالْوَاوِ"
        : "اسْمُ كَانَ مُؤَخَّرٌ مَرْفُوعٌ";
      irabRoleEn = isDualNom
        ? "Delayed subject of kāna (marfūʿ by alif, dual)"
        : "Delayed subject of kāna (ism kāna muʾakhkhar)";
      caseOrMood = "raf";
      explanation = `Follows كَانَ + fronted prepositional phrase (shibh jumla), so it is the delayed nominative subject (اسْمُ كَانَ مُؤَخَّرٌ).${isDualNom ? " As a dual noun (مُثَنًّى), its nominative sign is the letter alif (-انِ)." : ""}`;
      confidence = "high";
    } else if (prevGovernor === "jarr" && resolvedPos !== "verb") {
      irabRoleAr = morph.suffix === "ين"
        ? "اسْمٌ مَجْرُورٌ بِالْيَاءِ"
        : "اسْمٌ مَجْرُورٌ (بَعْدَ حَرْفِ الْجَرِّ)";
      irabRoleEn = "Genitive noun (majrūr)";
      caseOrMood = "jarr";
      explanation = `Follows a genitive governor (ḥarf jarr / ẓarf), so it takes the genitive case (majrūr). ${explanation}`;
      confidence = "medium";
    } else if (prevGovernor === "nasb" && resolvedPos === "verb") {
      irabRoleAr = "فِعْلٌ مُضَارِعٌ مَنْصُوبٌ (بَعْدَ أَدَاةِ نَصْبٍ)";
      irabRoleEn = "Subjunctive verb (manṣūb)";
      caseOrMood = "nasb";
      explanation = `Follows a subjunctive particle (ḥarf naṣb). ${explanation}`;
      confidence = "medium";
    } else if (prevGovernor === "jazm" && resolvedPos === "verb") {
      irabRoleAr = "فِعْلٌ مُضَارِعٌ مَجْزُومٌ (بَعْدَ أَدَاةِ جَزْمٍ)";
      irabRoleEn = "Jussive verb (majzūm)";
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
      irabRoleAr = isDualNom
        ? "اسْمُ كَانَ مَرْفُوعٌ بِالْأَلِفِ (مُثَنًّى)"
        : "اسْمُ كَانَ مَرْفُوعٌ (تَقْدِيرًا)";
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

    // Build honest, helpful gloss without begging user to leave the site
    const gloss = directLex
      ? isDualNom
        ? `two ${directLex.derivative.gloss.split(",")[0].trim()}s`
        : directLex.derivative.gloss
      : rootLex
      ? isDualNom
        ? `dual of root ${rootLex.root} (${rootLex.coreMeaning.split(",")[0].trim()})`
        : rootLex.coreMeaning.split(",")[0].trim()
      : "Fetching live meaning…";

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
      gloss,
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
    source: "Analyzed locally + live open Arabic APIs",
    era: null,
    genre,
    meter: null,
    rawText: canonicalPassageKey(cleanedText) === cleanedText ? cleanedText : cleanedText,
    voweledText: tokens.map((t) => `${t.leadingPunct}${t.voweled}${t.trailingPunct}`).join(" "),
    translation:
      "Click any word to inspect its live Wiktionary, Kitāb al-ʿAyn / Lisān al-ʿArab, Semitic cognate, and Quranic corpus data right inside this panel.",
    sentenceTypeNote:
      "Analyzed using Bayān Lab's rule-based grammar engine (compound clitics, dual/plural markers, inna/kāna governance, preposed khabar) enriched by open Arabic APIs.",
    summaryNote: `Analyzed ${tokens.length} Arabic tokens with zero API key required.`,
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
