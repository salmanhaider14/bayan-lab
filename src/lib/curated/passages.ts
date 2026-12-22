import { AnalysisResult, TokenAnalysis } from "../schemas";
import { stableHash, stripTashkil } from "../arabic/normalize";
import { EXTRA_CURATED_PASSAGES } from "./passages-extra";

type TokenSeed = Omit<
  TokenAnalysis,
  "id" | "position" | "leadingPunct" | "trailingPunct" | "surface" | "alternatives" | "balaghaNote" | "dialectNote" | "verbFormNuance" | "verbForm" | "rootMeaning" | "verified" | "confidence"
> & {
  leadingPunct?: string;
  trailingPunct?: string;
  balaghaNote?: string | null;
  dialectNote?: string | null;
  verbForm?: string | null;
  verbFormNuance?: string | null;
  rootMeaning?: string | null;
  alternatives?: TokenAnalysis["alternatives"];
  confidence?: TokenAnalysis["confidence"];
  verified?: boolean;
};

function makeTokens(seeds: TokenSeed[]): TokenAnalysis[] {
  return seeds.map((s, idx) => ({
    id: `tok-${idx}`,
    position: idx,
    lineIndex: s.lineIndex,
    hemistich: s.hemistich,
    surface: stripTashkil(s.voweled),
    leadingPunct: s.leadingPunct ?? "",
    trailingPunct: s.trailingPunct ?? "",
    voweled: s.voweled,
    transliteration: s.transliteration,
    pos: s.pos,
    subPos: s.subPos,
    lemma: s.lemma,
    root: s.root,
    rootMeaning: s.rootMeaning ?? null,
    pattern: s.pattern,
    verbForm: s.verbForm ?? null,
    verbFormNuance: s.verbFormNuance ?? null,
    irabRoleAr: s.irabRoleAr,
    irabRoleEn: s.irabRoleEn,
    caseOrMood: s.caseOrMood,
    explanation: s.explanation,
    gloss: s.gloss,
    balaghaNote: s.balaghaNote ?? null,
    dialectNote: s.dialectNote ?? null,
    morphology: s.morphology,
    confidence: s.confidence ?? "high",
    verified: s.verified ?? true,
    alternatives: s.alternatives ?? [],
  }));
}

function buildCurated(data: Omit<AnalysisResult, "hash" | "engine" | "isVerified" | "createdAt">): AnalysisResult {
  return {
    ...data,
    hash: stableHash(stripTashkil(data.rawText)),
    engine: "curated",
    isVerified: true,
    createdAt: "2026-12-21T00:00:00.000Z",
  };
}

export const CURATED_PASSAGES: AnalysisResult[] = [
  // 1. Al-Mutanabbi — Classic root-family & muqabala showcase
  buildCurated({
    id: "curated-mutanabbi",
    title: "On Resolve & Greatness (عَلَى قَدْرِ أَهْلِ العَزْمِ)",
    author: "Abū al-Ṭayyib al-Mutanabbī",
    source: "Dīwān al-Mutanabbī (Ode to Sayf al-Dawla)",
    era: "4th c. AH / 10th c. CE",
    genre: "poetry",
    meter: "Al-Ṭawīl (البَحْرُ الطَّوِيلُ)",
    rawText:
      "على قدر أهل العزم تأتي العزائم ... وتأتي على قدر الكرام المكارم\nوتعظم في عين الصغير صغارها ... وتصغر في عين العظيم العظائم",
    voweledText:
      "عَلَى قَدْرِ أَهْلِ الْعَزْمِ تَأْتِي الْعَزَائِمُ ... وَتَأْتِي عَلَى قَدْرِ الْكِرَامِ الْمَكَارِمُ\nوَتَعْظُمُ فِي عَيْنِ الصَّغِيرِ صِغَارُهَا ... وَتَصْغُرُ فِي عَيْنِ الْعَظِيمِ الْعَظَائِمُ",
    translation:
      "To the measure of people of resolve do great resolves come, and to the measure of the noble do noble deeds arrive.\nSmall things loom enormous in the eyes of the petty, while mighty trials appear small in the eyes of the great.",
    sentenceTypeNote:
      "Four symmetric verbal clauses (jumal fiʿliyya) built with fronted prepositional phrases (shibh jumla) for rhetorical emphasis and meter.",
    summaryNote:
      "Click any word like الْعَزْمِ, الْكِرَامِ, الصَّغِيرِ, or الْعَظِيمِ to watch its root siblings illuminate across both verses — a masterclass in Arabic root architecture.",
    tokens: makeTokens([
      {
        lineIndex: 0, hemistich: "sadr", voweled: "عَلَى", transliteration: "ʿalā",
        pos: "particle", lemma: "عَلَى", root: null, pattern: null,
        irabRoleAr: "حَرْفُ جَرٍّ مَبْنِيٌّ عَلَى السُّكُونِ", irabRoleEn: "Preposition (ḥarf jarr)", caseOrMood: "mabni",
        explanation: "Preposition expressing proportionality ('according to the measure of'). Forms a prepositional phrase linked to the verb تَأْتِي.",
        gloss: "according to, upon", morphology: { prefix: null, stem: "على", suffix: null },
      },
      {
        lineIndex: 0, hemistich: "sadr", voweled: "قَدْرِ", transliteration: "qadri",
        pos: "noun", lemma: "قَدْر", root: "قدر", rootMeaning: "measure, capacity, worth, decree", pattern: "فَعْل",
        irabRoleAr: "اسْمٌ مَجْرُورٌ بِعَلَى وَمُضَافٌ", irabRoleEn: "Genitive noun (majrūr) & muḍāf", caseOrMood: "jarr",
        explanation: "Placed in the genitive case (kasra) by عَلَى. It is simultaneously muḍāf, governing the following noun أَهْلِ.",
        gloss: "measure, extent", morphology: { prefix: null, stem: "قدر", suffix: null },
        dialectNote: "Spoken Arabic keeps قِدِر (qidir) as 'to be able to'.",
      },
      {
        lineIndex: 0, hemistich: "sadr", voweled: "أَهْلِ", transliteration: "ahli",
        pos: "noun", lemma: "أَهْل", root: "أهل", rootMeaning: "people of, worthy possessors, family", pattern: "فَعْل",
        irabRoleAr: "مُضَافٌ إِلَيْهِ مَجْرُورٌ وَمُضَافٌ", irabRoleEn: "Muḍāf ilayh (genitive) & muḍāf", caseOrMood: "jarr",
        explanation: "Nested genitive construct (iḍāfa murakkaba): genitive to قَدْرِ and governing الْعَزْمِ.",
        gloss: "people of, possessors of", morphology: { prefix: null, stem: "أهل", suffix: null },
      },
      {
        lineIndex: 0, hemistich: "sadr", voweled: "الْعَزْمِ", transliteration: "al-ʿazmi",
        pos: "noun", lemma: "عَزْم", root: "عزم", rootMeaning: "firm resolve, decisive determination", pattern: "فَعْل",
        irabRoleAr: "مُضَافٌ إِلَيْهِ مَجْرُورٌ بِالْكَسْرَةِ", irabRoleEn: "Muḍāf ilayh (genitive)", caseOrMood: "jarr",
        explanation: "Completes the iḍāfa chain ('measure of the people of resolve'). Shares root ع-ز-م with الْعَزَائِمُ.",
        gloss: "resolve, determination", morphology: { prefix: "ال", stem: "عزم", suffix: null },
        balaghaNote: "Forms jinās ishtiqāqī (derivational paronomasia) with الْعَزَائِمُ.",
      },
      {
        lineIndex: 0, hemistich: "sadr", voweled: "تَأْتِي", transliteration: "taʾtī",
        pos: "verb", lemma: "أَتَى", root: "أتي", rootMeaning: "to come, arrive, bring", pattern: "تَفْعِلُ", verbForm: "Form I",
        irabRoleAr: "فِعْلٌ مُضَارِعٌ مَرْفُوعٌ بِضَمَّةٍ مُقَدَّرَةٍ", irabRoleEn: "Imperfect verb (marfūʿ, implied ḍamma)", caseOrMood: "raf",
        explanation: "Weak-final verb (nāqiṣ yāʾī): the nominative ḍamma is implied (muqaddara) on the final ي due to heaviness (thiql). Feminine singular to agree with the non-human broken plural الْعَزَائِمُ.",
        gloss: "come, arrive", morphology: { prefix: "ت", stem: "أتي", suffix: null },
      },
      {
        lineIndex: 0, hemistich: "sadr", voweled: "الْعَزَائِمُ", transliteration: "al-ʿazāʾimu",
        pos: "noun", lemma: "عَزِيمَة", root: "عزم", rootMeaning: "firm resolve, decisive determination", pattern: "فَعَائِل (جمع)",
        irabRoleAr: "فَاعِلٌ مَرْفُوعٌ بِالضَّمَّةِ الظَّاهِرَةِ", irabRoleEn: "Subject of verb (fāʿil, marfūʿ)", caseOrMood: "raf",
        explanation: "Broken plural of عَزِيمَة. Takes a single ḍamma (no tanwīn due to الـ). Acts as grammatical subject of تَأْتِي.",
        gloss: "great resolves, undertakings", morphology: { prefix: "ال", stem: "عزائم", suffix: null },
      },
      {
        lineIndex: 0, hemistich: "ajuz", voweled: "وَتَأْتِي", transliteration: "wa-taʾtī",
        pos: "verb", lemma: "أَتَى", root: "أتي", rootMeaning: "to come, arrive, bring", pattern: "تَفْعِلُ", verbForm: "Form I",
        irabRoleAr: "الْوَاوُ عَاطِفَةٌ + فِعْلٌ مُضَارِعٌ مَرْفُوعٌ", irabRoleEn: "Conjunction + imperfect verb (marfūʿ)", caseOrMood: "raf",
        explanation: "Mirrors the first hemistich with reversed word order (verb before prepositional phrase) for poetic symmetry.",
        gloss: "and come", morphology: { prefix: "وت", stem: "أتي", suffix: null },
      },
      {
        lineIndex: 0, hemistich: "ajuz", voweled: "عَلَى", transliteration: "ʿalā",
        pos: "particle", lemma: "عَلَى", root: null, pattern: null,
        irabRoleAr: "حَرْفُ جَرٍّ مَبْنِيٌّ عَلَى السُّكُونِ", irabRoleEn: "Preposition (ḥarf jarr)", caseOrMood: "mabni",
        explanation: "Indeclinable preposition governing قَدْرِ.",
        gloss: "according to", morphology: { prefix: null, stem: "على", suffix: null },
      },
      {
        lineIndex: 0, hemistich: "ajuz", voweled: "قَدْرِ", transliteration: "qadri",
        pos: "noun", lemma: "قَدْر", root: "قدر", rootMeaning: "measure, capacity, worth, decree", pattern: "فَعْل",
        irabRoleAr: "اسْمٌ مَجْرُورٌ بِعَلَى وَمُضَافٌ", irabRoleEn: "Genitive noun (majrūr) & muḍāf", caseOrMood: "jarr",
        explanation: "Genitive after عَلَى and first term of iḍāfa with الْكِرَامِ.",
        gloss: "measure, worth", morphology: { prefix: null, stem: "قدر", suffix: null },
      },
      {
        lineIndex: 0, hemistich: "ajuz", voweled: "الْكِرَامِ", transliteration: "al-kirāmi",
        pos: "noun", lemma: "كَرِيم", root: "كرم", rootMeaning: "nobility, generosity, honor", pattern: "فِعَال (جمع)",
        irabRoleAr: "مُضَافٌ إِلَيْهِ مَجْرُورٌ بِالْكَسْرَةِ", irabRoleEn: "Muḍāf ilayh (genitive)", caseOrMood: "jarr",
        explanation: "Broken plural of كَرِيم. Paired directly with its root sibling الْمَكَارِمُ.",
        gloss: "the noble, generous", morphology: { prefix: "ال", stem: "كرام", suffix: null },
        balaghaNote: "Derivational pairing (jinās ishtiqāqī) with الْمَكَارِمُ.",
      },
      {
        lineIndex: 0, hemistich: "ajuz", voweled: "الْمَكَارِمُ", transliteration: "al-makārimu",
        pos: "noun", lemma: "مَكْرُمَة", root: "كرم", rootMeaning: "nobility, generosity, honor", pattern: "مَفَاعِل (جمع)",
        irabRoleAr: "فَاعِلٌ مَرْفُوعٌ بِالضَّمَّةِ الظَّاهِرَةِ", irabRoleEn: "Subject (fāʿil, marfūʿ)", caseOrMood: "raf",
        explanation: "Delayed subject (fāʿil muʾakhkhar) of تَأْتِي; rhyme word (qāfiya) ending in ḍamma (rawiyy mīm maḍmūma).",
        gloss: "noble deeds, honors", morphology: { prefix: "ال", stem: "مكارم", suffix: null },
      },
      {
        lineIndex: 1, hemistich: "sadr", voweled: "وَتَعْظُمُ", transliteration: "wa-taʿẓumu",
        pos: "verb", lemma: "عَظُمَ", root: "عظم", rootMeaning: "greatness, enormity, majesty", pattern: "تَفْعُلُ", verbForm: "Form I",
        irabRoleAr: "الْوَاوُ عَاطِفَةٌ + فِعْلٌ مُضَارِعٌ مَرْفُوعٌ", irabRoleEn: "Conjunction + imperfect verb (marfūʿ)", caseOrMood: "raf",
        explanation: "Form I stative verb (bāb كَرُمَ يَكْرُمُ) meaning 'to seem/become great'. Takes nominative ḍamma.",
        gloss: "and loom great", morphology: { prefix: "وت", stem: "عظم", suffix: null },
        balaghaNote: "Opens a grand antithesis (muqābala) across the entire second verse: تَعْظُمُ ↔ تَصْغُرُ.",
      },
      {
        lineIndex: 1, hemistich: "sadr", voweled: "فِي", transliteration: "fī",
        pos: "particle", lemma: "فِي", root: null, pattern: null,
        irabRoleAr: "حَرْفُ جَرٍّ مَبْنِيٌّ", irabRoleEn: "Preposition (ḥarf jarr)", caseOrMood: "mabni",
        explanation: "Expresses metaphorical location ('in the perspective/eye of').",
        gloss: "in", morphology: { prefix: null, stem: "في", suffix: null },
      },
      {
        lineIndex: 1, hemistich: "sadr", voweled: "عَيْنِ", transliteration: "ʿayni",
        pos: "noun", lemma: "عَيْن", root: "عين", rootMeaning: "eye, spring, essence, source", pattern: "فَعْل",
        irabRoleAr: "اسْمٌ مَجْرُورٌ بِفِي وَمُضَافٌ", irabRoleEn: "Genitive noun (majrūr) & muḍāf", caseOrMood: "jarr",
        explanation: "Genitive after فِي; singular eye stands metonymically for one's entire perception and judgment.",
        gloss: "eye, sight", morphology: { prefix: null, stem: "عين", suffix: null },
      },
      {
        lineIndex: 1, hemistich: "sadr", voweled: "الصَّغِيرِ", transliteration: "al-ṣaghīri",
        pos: "noun", lemma: "صَغِير", root: "صغر", rootMeaning: "smallness, pettiness, insignificance", pattern: "فَعِيل",
        irabRoleAr: "مُضَافٌ إِلَيْهِ مَجْرُورٌ بِالْكَسْرَةِ", irabRoleEn: "Muḍāf ilayh (genitive)", caseOrMood: "jarr",
        explanation: "Adjectival noun (ṣifa mushabbaha) meaning 'small-minded / petty person'. Contrasts directly with الْعَظِيمِ.",
        gloss: "the petty, small-minded", morphology: { prefix: "ال", stem: "صغير", suffix: null },
      },
      {
        lineIndex: 1, hemistich: "sadr", voweled: "صِغَارُهَا", transliteration: "ṣighāruhā",
        pos: "noun", lemma: "صَغِيرَة", root: "صغر", rootMeaning: "smallness, pettiness, insignificance", pattern: "فِعَال",
        irabRoleAr: "فَاعِلٌ مَرْفُوعٌ + هَا مُضَافٌ إِلَيْهِ", irabRoleEn: "Subject (fāʿil, marfūʿ) + pronoun", caseOrMood: "raf",
        explanation: "Subject of تَعْظُمُ with attached feminine pronoun هَا referring back to deeds/matters (or الْعَزَائِمُ / الْأُمُورُ implied).",
        gloss: "its small matters", morphology: { prefix: null, stem: "صغار", suffix: "ها" },
      },
      {
        lineIndex: 1, hemistich: "ajuz", voweled: "وَتَصْغُرُ", transliteration: "wa-taṣghuru",
        pos: "verb", lemma: "صَغُرَ", root: "صغر", rootMeaning: "smallness, pettiness, insignificance", pattern: "تَفْعُلُ", verbForm: "Form I",
        irabRoleAr: "الْوَاوُ عَاطِفَةٌ + فِعْلٌ مُضَارِعٌ مَرْفُوعٌ", irabRoleEn: "Conjunction + imperfect verb (marfūʿ)", caseOrMood: "raf",
        explanation: "Mirror opposite of تَعْظُمُ; notice the root reversal between hemistichs (ʿ-ẓ-m / ṣ-gh-r → ṣ-gh-r / ʿ-ẓ-m)!",
        gloss: "and appear small", morphology: { prefix: "وت", stem: "صغر", suffix: null },
      },
      {
        lineIndex: 1, hemistich: "ajuz", voweled: "فِي", transliteration: "fī",
        pos: "particle", lemma: "فِي", root: null, pattern: null,
        irabRoleAr: "حَرْفُ جَرٍّ مَبْنِيٌّ", irabRoleEn: "Preposition (ḥarf jarr)", caseOrMood: "mabni",
        explanation: "Governs عَيْنِ in genitive.",
        gloss: "in", morphology: { prefix: null, stem: "في", suffix: null },
      },
      {
        lineIndex: 1, hemistich: "ajuz", voweled: "عَيْنِ", transliteration: "ʿayni",
        pos: "noun", lemma: "عَيْن", root: "عين", rootMeaning: "eye, spring, essence, source", pattern: "فَعْل",
        irabRoleAr: "اسْمٌ مَجْرُورٌ بِفِي وَمُضَافٌ", irabRoleEn: "Genitive noun (majrūr) & muḍāf", caseOrMood: "jarr",
        explanation: "Parallel to the first hemistich's عَيْنِ.",
        gloss: "eye, view", morphology: { prefix: null, stem: "عين", suffix: null },
      },
      {
        lineIndex: 1, hemistich: "ajuz", voweled: "الْعَظِيمِ", transliteration: "al-ʿaẓīmi",
        pos: "noun", lemma: "عَظِيم", root: "عظم", rootMeaning: "greatness, enormity, majesty", pattern: "فَعِيل",
        irabRoleAr: "مُضَافٌ إِلَيْهِ مَجْرُورٌ بِالْكَسْرَةِ", irabRoleEn: "Muḍāf ilayh (genitive)", caseOrMood: "jarr",
        explanation: "Adjective on pattern فَعِيل denoting a person of enduring greatness.",
        gloss: "the great-souled", morphology: { prefix: "ال", stem: "عظيم", suffix: null },
      },
      {
        lineIndex: 1, hemistich: "ajuz", voweled: "الْعَظَائِمُ", transliteration: "al-ʿaẓāʾimu",
        pos: "noun", lemma: "عَظِيمَة", root: "عظم", rootMeaning: "greatness, enormity, majesty", pattern: "فَعَائِل (جمع)",
        irabRoleAr: "فَاعِلٌ مَرْفُوعٌ بِالضَّمَّةِ الظَّاهِرَةِ", irabRoleEn: "Subject (fāʿil, marfūʿ)", caseOrMood: "raf",
        explanation: "Broken plural subject of تَصْغُرُ — completes the chiastic symmetry with الْعَزَائِمُ and الْمَكَارِمُ.",
        gloss: "mighty affairs / trials", morphology: { prefix: "ال", stem: "عظائم", suffix: null },
      },
    ]),
    logicNodes: [
      {
        id: "m-1", type: "claim", labelAr: "حِكْمَةٌ / قَاعِدَةٌ", labelEn: "Proportionality Principle",
        summary: "Ambition and nobility scale directly with the inner stature of the agent.",
        tokenStart: 0, tokenEnd: 10,
      },
      {
        id: "m-2", type: "contrast", labelAr: "مُقَابَلَةٌ (المُقارَنَة)", labelEn: "Perspective Contrast",
        summary: "Petty minds magnify trivialities, whereas great minds shrink monumental challenges.",
        tokenStart: 11, tokenEnd: 20,
      },
    ],
    balaghaHighlights: [
      {
        deviceAr: "جِنَاسٌ اشْتِقَاقِيٌّ", deviceEn: "Derivational Root Echo",
        excerpt: "العَزْم / العَزَائِم · الكِرَام / المَكَارِم",
        explanation: "Pairing two distinct patterns from the same triliteral root amplifies sonic beauty and conceptual inevitability.",
      },
      {
        deviceAr: "مُقَابَلَةٌ وَعَكْسٌ", deviceEn: "Antithesis & Chiasmus",
        excerpt: "تَعْظُمُ ... الصَّغِيرِ صِغَارُهَا ↔ تَصْغُرُ ... العَظِيمِ العَظَائِمُ",
        explanation: "Every single term in the first hemistich is inverted in the second, locking form to meaning.",
      },
    ],
  }),

  // 2. ʿAntara ibn Shaddād — Muʿallaqa opening verse
  buildCurated({
    id: "curated-antara",
    title: "Opening of the Muʿallaqa (هَلْ غَادَرَ الشُّعَرَاءُ)",
    author: "ʿAntara ibn Shaddād",
    source: "Al-Muʿallaqa (pre-Islamic ode)",
    era: "6th c. CE (Jāhilī)",
    genre: "poetry",
    meter: "Al-Kāmil (البَحْرُ الكَامِلُ)",
    rawText: "هل غادر الشعراء من متردم ... أم هل عرفت الدار بعد توهم",
    voweledText: "هَلْ غَادَرَ الشُّعَرَاءُ مِنْ مُتَرَدَّمِ ... أَمْ هَلْ عَرَفْتَ الدَّارَ بَعْدَ تَوَهُّمِ",
    translation:
      "Have the poets left any worn spot left to patch? Or did you truly recognize the abandoned dwelling after long imagining?",
    sentenceTypeNote:
      "Two classical interrogative verbal clauses (istifhām inkārī / taqrīrī) opening the traditional elegiac prelude (nasīb).",
    summaryNote:
      "Contains a beloved nuance of classical naḥw: مِنْ before مُتَرَدَّمِ is extra/emphatic (حرف جر زائد) — making مُتَرَدَّمِ genitive in form yet direct object in syntactic position!",
    tokens: makeTokens([
      {
        lineIndex: 0, hemistich: "sadr", voweled: "هَلْ", transliteration: "hal",
        pos: "particle", lemma: "هَلْ", root: null, pattern: null,
        irabRoleAr: "حَرْفُ اسْتِفْهَامٍ مَبْنِيٌّ عَلَى السُّكُونِ", irabRoleEn: "Interrogative particle (istifhām)", caseOrMood: "mabni",
        explanation: "Used rhetorically (istifhām inkārī) to imply 'No — earlier poets seem to have exhausted every theme!'",
        gloss: "have / did...?", morphology: { prefix: null, stem: "هل", suffix: null },
      },
      {
        lineIndex: 0, hemistich: "sadr", voweled: "غَادَرَ", transliteration: "ghādara",
        pos: "verb", lemma: "غَادَرَ", root: "غدر", rootMeaning: "to leave behind, depart; betray", pattern: "فَاعَلَ", verbForm: "Form III",
        verbFormNuance: "Form III often indicates leaving someone/something behind or directed action.",
        irabRoleAr: "فِعْلٌ مَاضٍ مَبْنِيٌّ عَلَى الْفَتْحِ", irabRoleEn: "Perfect verb (māḍī)", caseOrMood: "mabni",
        explanation: "Classical past-tense verb built on fatḥa (mabnī ʿalā al-fatḥ).",
        gloss: "left behind", morphology: { prefix: null, stem: "غادر", suffix: null },
      },
      {
        lineIndex: 0, hemistich: "sadr", voweled: "الشُّعَرَاءُ", transliteration: "al-shuʿarāʾu",
        pos: "noun", lemma: "شَاعِر", root: "شعر", rootMeaning: "to perceive subtly, sense; poetry", pattern: "فُعَلَاء (جمع)",
        irabRoleAr: "فَاعِلٌ مَرْفُوعٌ بِالضَّمَّةِ الظَّاهِرَةِ", irabRoleEn: "Subject (fāʿil, marfūʿ)", caseOrMood: "raf",
        explanation: "Broken plural of شَاعِر on pattern فُعَلَاء (diptote / mamnūʿ min al-ṣarf, though الـ allows full declension).",
        gloss: "the poets", morphology: { prefix: "ال", stem: "شعراء", suffix: null },
      },
      {
        lineIndex: 0, hemistich: "sadr", voweled: "مِنْ", transliteration: "min",
        pos: "particle", lemma: "مِنْ", root: null, pattern: null,
        irabRoleAr: "حَرْفُ جَرٍّ زَائِدٌ لِلتَّوْكِيدِ", irabRoleEn: "Emphatic extra preposition (min zāʾida)", caseOrMood: "mabni",
        explanation: "Because it occurs after interrogation (هَلْ) and precedes an indefinite noun (مُتَرَدَّمِ), classical grammarians parse مِنْ as redundant for emphasis ('any patch at all!').",
        gloss: "any (emphatic)", morphology: { prefix: null, stem: "من", suffix: null },
        balaghaNote: "Adds sweeping negation (istighrāq al-jins): not even a single worn patch remains.",
      },
      {
        lineIndex: 0, hemistich: "sadr", voweled: "مُتَرَدَّمِ", transliteration: "mutaraddami",
        pos: "noun", lemma: "مُتَرَدَّم", root: "ردم", rootMeaning: "to patch, mend, fill a breach", pattern: "مُتَفَعَّل", verbForm: "Form V",
        irabRoleAr: "مَفْعُولٌ بِهِ مَجْرُورٌ لَفْظًا مَنْصُوبٌ مَحَلًّا", irabRoleEn: "Direct object (genitive in form, accusative in place)", caseOrMood: "jarr",
        explanation: "Textbook gem of Arabic syntax! It wears a kasra on the surface because of مِنْ, yet occupies the accusative slot (maḥall naṣb) as the direct object of غَادَرَ. (The final kasra also serves the qāfiya rhyme.)",
        gloss: "spot left to mend / theme", morphology: { prefix: "مت", stem: "ردم", suffix: null },
        alternatives: [
          {
            root: "ردم", pos: "noun", irabRoleEn: "Active/passive participle of place (ism makān)",
            gloss: "a worn place needing repair",
            note: "Classical commentators explain mutaraddam as either 'a patchable garment/wall' (passive sense) or 'a place where one patches' (noun of place).",
          },
        ],
      },
      {
        lineIndex: 0, hemistich: "ajuz", voweled: "أَمْ", transliteration: "am",
        pos: "particle", lemma: "أَمْ", root: null, pattern: null,
        irabRoleAr: "حَرْفُ عَطْفٍ مُنْقَطِعَةٌ بِمَعْنَى بَلْ", irabRoleEn: "Disjunctive particle (am munqaṭiʿa)", caseOrMood: "mabni",
        explanation: "Introduces a fresh rhetorical turn, nearly equivalent to 'rather / or did...' (bal).",
        gloss: "or / rather", morphology: { prefix: null, stem: "أم", suffix: null },
      },
      {
        lineIndex: 0, hemistich: "ajuz", voweled: "هَلْ", transliteration: "hal",
        pos: "particle", lemma: "هَلْ", root: null, pattern: null,
        irabRoleAr: "حَرْفُ اسْتِفْهَامٍ مَبْنِيٌّ", irabRoleEn: "Interrogative particle", caseOrMood: "mabni",
        explanation: "Addresses the poet's own soul (tajrīd — classical self-address).",
        gloss: "did...?", morphology: { prefix: null, stem: "هل", suffix: null },
      },
      {
        lineIndex: 0, hemistich: "ajuz", voweled: "عَرَفْتَ", transliteration: "ʿarafta",
        pos: "verb", lemma: "عَرَفَ", root: "عرف", rootMeaning: "to recognize, know experientially", pattern: "فَعَلْتَ", verbForm: "Form I",
        irabRoleAr: "فِعْلٌ مَاضٍ مَبْنِيٌّ عَلَى السُّكُونِ + التَّاءُ فَاعِلٌ", irabRoleEn: "Perfect verb + 2ms subject pronoun", caseOrMood: "mabni",
        explanation: "Built on sukūn because of the attached nominative subject pronoun تَ (ḍamīr muttaṣil fī maḥall rafʿ fāʿil).",
        gloss: "you recognized", morphology: { prefix: null, stem: "عرف", suffix: "ت" },
        dialectNote: "Still the primary everyday verb for 'know' across nearly all dialects (عِرِفْت).",
      },
      {
        lineIndex: 0, hemistich: "ajuz", voweled: "الدَّارَ", transliteration: "al-dāra",
        pos: "noun", lemma: "دَار", root: "دور", rootMeaning: "to turn, revolve; courtyard abode", pattern: "فَعَل",
        irabRoleAr: "مَفْعُولٌ بِهِ مَنْصُوبٌ بِالْفَتْحَةِ", irabRoleEn: "Direct object (mafʿūl bih, manṣūb)", caseOrMood: "nasb",
        explanation: "Marked with fatḥa as direct object of عَرَفْتَ. دَار is grammatically feminine without a tāʾ marbūṭa.",
        gloss: "the abode, campsite", morphology: { prefix: "ال", stem: "دار", suffix: null },
      },
      {
        lineIndex: 0, hemistich: "ajuz", voweled: "بَعْدَ", transliteration: "baʿda",
        pos: "adverb", lemma: "بَعْدَ", root: "بعد", rootMeaning: "distance, posteriority", pattern: "فَعْل",
        irabRoleAr: "ظَرْفُ زَمَانٍ مَنْصُوبٌ وَمُضَافٌ", irabRoleEn: "Temporal adverb (ẓarf zamān, manṣūb)", caseOrMood: "nasb",
        explanation: "Takes accusative fatḥa and governs تَوَهُّمِ as muḍāf ilayh.",
        gloss: "after", morphology: { prefix: null, stem: "بعد", suffix: null },
      },
      {
        lineIndex: 0, hemistich: "ajuz", voweled: "تَوَهُّمِ", transliteration: "tawahhumi",
        pos: "noun", lemma: "تَوَهُّم", root: "وهم", rootMeaning: "to imagine, suppose, conceive", pattern: "تَفَعُّل", verbForm: "Form V",
        verbFormNuance: "Form V maṣdar expressing gradual inward imagining / conjecture.",
        irabRoleAr: "مُضَافٌ إِلَيْهِ مَجْرُورٌ بِالْكَسْرَةِ", irabRoleEn: "Muḍāf ilayh (genitive)", caseOrMood: "jarr",
        explanation: "Genitive after بَعْدَ, completing the pre-Islamic theme of faint ruins triggering memory.",
        gloss: "imagining, doubt, conjecture", morphology: { prefix: "ت", stem: "وهم", suffix: null },
      },
    ]),
    logicNodes: [
      {
        id: "an-1", type: "claim", labelAr: "اسْتِفْهَامٌ إِنْكَارِيٌّ", labelEn: "Rhetorical Anxiety",
        summary: "Questions whether any originality remains after earlier masters of poetry.",
        tokenStart: 0, tokenEnd: 4,
      },
      {
        id: "an-2", type: "imagery", labelAr: "اسْتِدْعَاءُ الطَّلَلِ", labelEn: "Ruins & Memory (Nasīb)",
        summary: "Pivot from literary self-awareness to the intimate shock of recognizing ʿAbla's empty campsite.",
        tokenStart: 5, tokenEnd: 10,
      },
    ],
    balaghaHighlights: [
      {
        deviceAr: "تَجْرِيدٌ", deviceEn: "Self-Address (Tajrīd)",
        excerpt: "أَمْ هَلْ عَرَفْتَ الدَّارَ",
        explanation: "The poet addresses himself in the second person as though stepping outside his own grief.",
      },
      {
        deviceAr: "حَرْفُ جَرٍّ زَائِدٌ", deviceEn: "Emphatic 'min'",
        excerpt: "مِنْ مُتَرَدَّمِ",
        explanation: "Turns a simple question into an emphatic universal: 'not even a single leftover thread to mend.'",
      },
    ],
  }),

  // 3. Al-Jāḥiẓ — Iconic prose from al-Ḥayawān (often cited in discussions of al-Bayān)
  buildCurated({
    id: "curated-jahiz",
    title: "Meanings on the Road (المَعَانِي مَطْرُوحَةٌ فِي الطَّرِيقِ)",
    author: "ʿAmr ibn Baḥr al-Jāḥiẓ",
    source: "Kitāb al-Ḥayawān (Classical Literary Theory)",
    era: "3rd c. AH / 9th c. CE",
    genre: "prose",
    meter: null,
    rawText: "والمعاني مطروحة في الطريق يعرفها العجمي والعربي والبدوي والقروي وإنما الشأن في إقامة الوزن وتخير اللفظ",
    voweledText: "وَالْمَعَانِي مَطْرُوحَةٌ فِي الطَّرِيقِ يَعْرِفُهَا الْعَجَمِيُّ وَالْعَرَبِيُّ وَالْبَدَوِيُّ وَالْقَرَوِيُّ وَإِنَّمَا الشَّأْنُ فِي إِقَامَةِ الْوَزْنِ وَتَخَيُّرِ اللَّفْظِ",
    translation:
      "Raw ideas lie strewn along the open road — known alike to the non-Arab and the Arab, the desert-dweller and the townsman. Rather, the real craft lies exclusively in perfecting rhythm and selecting the right expression.",
    sentenceTypeNote:
      "Opens with a nominal clause (mubtadaʾ + khabar), followed by a ḥāl/attributive verbal clause, then pivots sharply via the restriction particle إِنَّمَا (adāt ḥaṣr).",
    summaryNote:
      "One of the most famous arguments in Arabic criticism: ideas are cheap and universal; craft (ṣanʿa) is architectural precision of form.",
    tokens: makeTokens([
      {
        lineIndex: 0, voweled: "وَالْمَعَانِي", transliteration: "wa-l-maʿānī",
        pos: "noun", lemma: "مَعْنًى", root: "عني", rootMeaning: "to intend, mean, signify", pattern: "مَفَاعِل (جمع)",
        irabRoleAr: "مُبْتَدَأٌ مَرْفُوعٌ بِضَمَّةٍ مُقَدَّرَةٍ", irabRoleEn: "Subject of nominal clause (mubtadaʾ)", caseOrMood: "raf",
        explanation: "Defective noun (ism manqūṣ): the nominative ḍamma is implied on the final ي for ease of pronunciation.",
        gloss: "and the meanings / ideas", morphology: { prefix: "وال", stem: "معاني", suffix: null },
        dialectNote: "Singular مَعْنَى and verb يَعْنِي ('I mean') remain central in every Arabic dialect.",
      },
      {
        lineIndex: 0, voweled: "مَطْرُوحَةٌ", transliteration: "maṭrūḥatun",
        pos: "noun", lemma: "مَطْرُوح", root: "طرح", rootMeaning: "to cast down, lay out, throw", pattern: "مَفْعُول", verbForm: "Form I",
        irabRoleAr: "خَبَرٌ مَرْفُوعٌ بِالضَّمَّةِ", irabRoleEn: "Predicate (khabar, marfūʿ)", caseOrMood: "raf",
        explanation: "Passive participle (ism mafʿūl) agreeing in feminine singular with the non-human broken plural الْمَعَانِي.",
        gloss: "cast down, lying open", morphology: { prefix: null, stem: "مطروح", suffix: "ة" },
        balaghaNote: "Vivid concrete metaphor: abstract concepts treated like pebbles lying on the road.",
      },
      {
        lineIndex: 0, voweled: "فِي", transliteration: "fī",
        pos: "particle", lemma: "فِي", root: null, pattern: null,
        irabRoleAr: "حَرْفُ جَرٍّ مَبْنِيٌّ", irabRoleEn: "Preposition (ḥarf jarr)", caseOrMood: "mabni",
        explanation: "Governs الطَّرِيقِ in genitive.",
        gloss: "in, along", morphology: { prefix: null, stem: "في", suffix: null },
      },
      {
        lineIndex: 0, voweled: "الطَّرِيقِ", transliteration: "al-ṭarīqi",
        pos: "noun", lemma: "طَرِيق", root: "طرق", rootMeaning: "to strike, beat a path; road", pattern: "فَعِيل",
        irabRoleAr: "اسْمٌ مَجْرُورٌ بِفِي", irabRoleEn: "Genitive noun (majrūr)", caseOrMood: "jarr",
        explanation: "Completes the prepositional phrase describing where raw ideas are available.",
        gloss: "the road, street", morphology: { prefix: "ال", stem: "طريق", suffix: null },
      },
      {
        lineIndex: 0, voweled: "يَعْرِفُهَا", transliteration: "yaʿrifuhā",
        pos: "verb", lemma: "عَرَفَ", root: "عرف", rootMeaning: "to know, recognize", pattern: "يَفْعِلُ", verbForm: "Form I",
        irabRoleAr: "فِعْلٌ مُضَارِعٌ مَرْفُوعٌ + هَا مَفْعُولٌ بِهِ", irabRoleEn: "Imperfect verb + object pronoun", caseOrMood: "raf",
        explanation: "Starts a circumstantial/elaborative clause describing الْمَعَانِي. The attached pronoun هَا is direct object.",
        gloss: "recognizes them", morphology: { prefix: "ي", stem: "عرف", suffix: "ها" },
      },
      {
        lineIndex: 0, voweled: "الْعَجَمِيُّ", transliteration: "al-ʿajamiyyu",
        pos: "noun", lemma: "عَجَمِيّ", root: "عجم", rootMeaning: "non-Arabic, foreign, indistinct; dotting", pattern: "فَعَلِيّ",
        irabRoleAr: "فَاعِلٌ مَرْفُوعٌ بِالضَّمَّةِ", irabRoleEn: "Subject (fāʿil, marfūʿ)", caseOrMood: "raf",
        explanation: "Nisba adjective (ends in doubled يّ) functioning as a noun; nominative ḍamma appears clearly on the يّ.",
        gloss: "the non-Arab", morphology: { prefix: "ال", stem: "عجمي", suffix: null },
      },
      {
        lineIndex: 0, voweled: "وَالْعَرَبِيُّ", transliteration: "wa-l-ʿarabiyyu",
        pos: "noun", lemma: "عَرَبِيّ", root: "عرب", rootMeaning: "clear speech, eloquence; Arab", pattern: "فَعَلِيّ",
        irabRoleAr: "مَعْطُوفٌ مَرْفُوعٌ", irabRoleEn: "Coordinated noun (marfūʿ)", caseOrMood: "raf",
        explanation: "Paired antithesis (ṭibāq) with الْعَجَمِيُّ to signify universal accessibility.",
        gloss: "and the Arab", morphology: { prefix: "وال", stem: "عربي", suffix: null },
      },
      {
        lineIndex: 0, voweled: "وَالْبَدَوِيُّ", transliteration: "wa-l-badawiyyu",
        pos: "noun", lemma: "بَدَوِيّ", root: "بدو", rootMeaning: "to appear, emerge; open desert", pattern: "فَعَلِيّ",
        irabRoleAr: "مَعْطُوفٌ مَرْفُوعٌ", irabRoleEn: "Coordinated noun (marfūʿ)", caseOrMood: "raf",
        explanation: "Coordinated to الْعَجَمِيُّ in nominative case.",
        gloss: "and the Bedouin", morphology: { prefix: "وال", stem: "بدوي", suffix: null },
      },
      {
        lineIndex: 0, voweled: "وَالْقَرَوِيُّ", transliteration: "wa-l-qarawiyyu",
        pos: "noun", lemma: "قَرَوِيّ", root: "قري", rootMeaning: "to gather, host; village/town", pattern: "فَعَلِيّ",
        irabRoleAr: "مَعْطُوفٌ مَرْفُوعٌ", irabRoleEn: "Coordinated noun (marfūʿ)", caseOrMood: "raf",
        explanation: "Completes the merism (opposite pairs covering all humanity).",
        gloss: "and the townsman", morphology: { prefix: "وال", stem: "قروي", suffix: null },
      },
      {
        lineIndex: 0, voweled: "وَإِنَّمَا", transliteration: "wa-innamā",
        pos: "particle", lemma: "إِنَّمَا", root: null, pattern: null,
        irabRoleAr: "كَافَّةٌ وَمَكْفُوفَةٌ (أَدَاةُ حَصْرٍ)", irabRoleEn: "Restriction particle (adāt ḥaṣr)", caseOrMood: "mabni",
        explanation: "Adding مَا (al-kāffa) cancels إِنَّ's accusative action, so the following noun الشَّأْنُ returns to nominative! Signals exclusivity ('only / strictly').",
        gloss: "rather, only", morphology: { prefix: "و", stem: "إنما", suffix: null },
        balaghaNote: "Classic qaṣr (rhetorical restriction): redirects attention from raw ideas to execution.",
      },
      {
        lineIndex: 0, voweled: "الشَّأْنُ", transliteration: "al-shaʾnu",
        pos: "noun", lemma: "شَأْن", root: "شأن", rootMeaning: "matter, affair, true distinction", pattern: "فَعْل",
        irabRoleAr: "مُبْتَدَأٌ مَرْفُوعٌ بِالضَّمَّةِ", irabRoleEn: "Subject (mubtadaʾ, marfūʿ)", caseOrMood: "raf",
        explanation: "Nominative (NOT accusative!) because مَا neutralized إِنَّ.",
        gloss: "the real matter / art", morphology: { prefix: "ال", stem: "شأن", suffix: null },
      },
      {
        lineIndex: 0, voweled: "فِي", transliteration: "fī",
        pos: "particle", lemma: "فِي", root: null, pattern: null,
        irabRoleAr: "حَرْفُ جَرٍّ", irabRoleEn: "Preposition (ḥarf jarr)", caseOrMood: "mabni",
        explanation: "Prepositional phrase serves as predicate (khabar shibh jumla) of الشَّأْنُ.",
        gloss: "in", morphology: { prefix: null, stem: "في", suffix: null },
      },
      {
        lineIndex: 0, voweled: "إِقَامَةِ", transliteration: "iqāmati",
        pos: "noun", lemma: "إِقَامَة", root: "قوم", rootMeaning: "to stand upright, establish, maintain", pattern: "إِفَالَة (إِفْعَال)", verbForm: "Form IV",
        verbFormNuance: "Form IV maṣdar of hollow root ق-و-م: 'establishing / setting straight'.",
        irabRoleAr: "اسْمٌ مَجْرُورٌ بِفِي وَمُضَافٌ", irabRoleEn: "Genitive maṣdar & muḍāf", caseOrMood: "jarr",
        explanation: "Derived from أَقَامَ (Form IV). Its weak medial و dropped and was compensated by the final ة.",
        gloss: "establishing, perfecting", morphology: { prefix: "إ", stem: "قام", suffix: "ة" },
      },
      {
        lineIndex: 0, voweled: "الْوَزْنِ", transliteration: "al-wazni",
        pos: "noun", lemma: "وَزْن", root: "وزن", rootMeaning: "to weigh, measure, balance, meter", pattern: "فَعْل",
        irabRoleAr: "مُضَافٌ إِلَيْهِ مَجْرُورٌ", irabRoleEn: "Muḍāf ilayh (genitive)", caseOrMood: "jarr",
        explanation: "Refers to poetic meter or balanced prose cadence.",
        gloss: "meter, balance", morphology: { prefix: "ال", stem: "وزن", suffix: null },
      },
      {
        lineIndex: 0, voweled: "وَتَخَيُّرِ", transliteration: "wa-takhayyuri",
        pos: "noun", lemma: "تَخَيُّر", root: "خير", rootMeaning: "goodness, choice, excellence", pattern: "تَفَعُّل", verbForm: "Form V",
        verbFormNuance: "Form V maṣdar emphasizes deliberate, painstaking selection.",
        irabRoleAr: "مَعْطُوفٌ مَجْرُورٌ وَمُضَافٌ", irabRoleEn: "Coordinated genitive maṣdar", caseOrMood: "jarr",
        explanation: "Matches إِقَامَةِ in genitive case and governs اللَّفْظِ.",
        gloss: "and carefully choosing", morphology: { prefix: "وت", stem: "خير", suffix: null },
      },
      {
        lineIndex: 0, voweled: "اللَّفْظِ", transliteration: "al-lafẓi",
        pos: "noun", lemma: "لَفْظ", root: "لفظ", rootMeaning: "to cast out, utter; wording", pattern: "فَعْل",
        irabRoleAr: "مُضَافٌ إِلَيْهِ مَجْرُورٌ بِالْكَسْرَةِ", irabRoleEn: "Muḍāf ilayh (genitive)", caseOrMood: "jarr",
        explanation: "Completes the iconic classical dichotomy: الْمَعْنَى (meaning) vs. اللَّفْظ (wording).",
        gloss: "the wording / diction", morphology: { prefix: "ال", stem: "لفظ", suffix: null },
      },
    ]),
    logicNodes: [
      {
        id: "j-1", type: "premise", labelAr: "مُقَدِّمَةٌ مُسَلَّمَةٌ", labelEn: "Conceded Premise",
        summary: "Content/ideas are abundant and accessible to everyone regardless of origin or milieu.",
        tokenStart: 0, tokenEnd: 8,
      },
      {
        id: "j-2", type: "claim", labelAr: "قَصْرٌ وَدَعْوَى", labelEn: "Restricted Thesis (Qaṣr)",
        summary: "True literary value lives strictly in structural craft: balanced rhythm and exact diction.",
        tokenStart: 9, tokenEnd: 15,
      },
    ],
    balaghaHighlights: [
      {
        deviceAr: "تَشْبِيهٌ وَمَجَازٌ", deviceEn: "Concrete Metaphor",
        excerpt: "المَعَانِي مَطْرُوحَةٌ فِي الطَّرِيقِ",
        explanation: "Strips away romantic mystique around 'ideas' by depicting them as commonplace objects lying on the road.",
      },
      {
        deviceAr: "قَصْرٌ بِإِنَّمَا", deviceEn: "Rhetorical Restriction",
        excerpt: "وَإِنَّمَا الشَّأْنُ فِي إِقَامَةِ الْوَزْنِ",
        explanation: "Focuses the reader's entire judgment onto execution and wording.",
      },
    ],
  }),

  // 4. Classical Arabic Logic (Manṭiq) — Categorical Syllogism
  buildCurated({
    id: "curated-mantiq",
    title: "First-Figure Syllogism (قِيَاسٌ اقْتِرَانِيٌّ)",
    author: "Classical Manṭiq Tradition",
    source: "After Ibn Sīnā / al-Fārābī (al-Shakl al-Awwal)",
    era: "Classical Logic",
    genre: "logic",
    meter: null,
    rawText: "كل إنسان حيوان ناطق وكل ناطق مدرك للكليات فكل إنسان مدرك للكليات",
    voweledText: "كُلُّ إِنْسَانٍ حَيَوَانٌ نَاطِقٌ، وَكُلُّ نَاطِقٍ مُدْرِكٌ لِلْكُلِّيَّاتِ، فَكُلُّ إِنْسَانٍ مُدْرِكٌ لِلْكُلِّيَّاتِ",
    translation:
      "Every human is a rational living being; and every rational being grasps universals; therefore, every human grasps universals.",
    sentenceTypeNote:
      "Three universal affirmative nominal propositions (qaḍāyā mūjiba kulliyya) linked cleanly as minor premise, major premise, and deductive conclusion.",
    summaryNote:
      "Classic Aristotelian/Avicennian Barbara syllogism (الضرب الأول من الشكل الأول): notice how the middle term نَاطِق drops cleanly out to yield the necessary conclusion.",
    tokens: makeTokens([
      {
        lineIndex: 0, voweled: "كُلُّ", transliteration: "kullu",
        pos: "noun", lemma: "كُلّ", root: "كلل", rootMeaning: "entirety, totality, all", pattern: "فُعْل",
        irabRoleAr: "مُبْتَدَأٌ مَرْفُوعٌ وَمُضَافٌ (سُورٌ كُلِّيٌّ)", irabRoleEn: "Subject & universal quantifier", caseOrMood: "raf",
        explanation: "In classical logic this is al-sūr al-kullī (universal quantifier). Grammatically it is mubtadaʾ.",
        gloss: "every", morphology: { prefix: null, stem: "كل", suffix: null },
      },
      {
        lineIndex: 0, voweled: "إِنْسَانٍ", transliteration: "insānin",
        pos: "noun", lemma: "إِنْسَان", root: "أنس", rootMeaning: "sociability, familiarity, humankind", pattern: "فِعْلَان",
        irabRoleAr: "مُضَافٌ إِلَيْهِ مَجْرُورٌ بِالْكَسْرَةِ", irabRoleEn: "Muḍāf ilayh (minor term)", caseOrMood: "jarr",
        explanation: "Indefinite singular after كُلُّ yields 'every single human' (minor term / al-ḥadd al-aṣghar).",
        gloss: "human being", morphology: { prefix: null, stem: "إنسان", suffix: null },
      },
      {
        lineIndex: 0, voweled: "حَيَوَانٌ", transliteration: "ḥayawānun",
        pos: "noun", lemma: "حَيَوَان", root: "حيي", rootMeaning: "life, living, animation", pattern: "فَعَلَان",
        irabRoleAr: "خَبَرٌ مَرْفُوعٌ بِالضَّمَّةِ", irabRoleEn: "Predicate (khabar, genus)", caseOrMood: "raf",
        explanation: "In classical philosophy, ḥayawān means 'living sentient organism' (al-jins al-qarīb — proximate genus), not merely 'beast'.",
        gloss: "living creature (genus)", morphology: { prefix: null, stem: "حيوان", suffix: null },
      },
      {
        lineIndex: 0, trailingPunct: "،", voweled: "نَاطِقٌ", transliteration: "nāṭiqun",
        pos: "noun", lemma: "نَاطِق", root: "نطق", rootMeaning: "articulate speech, rational intellect", pattern: "فَاعِل", verbForm: "Form I",
        irabRoleAr: "نَعْتٌ مَرْفُوعٌ (الْحَدُّ الْأَوْسَطُ)", irabRoleEn: "Adjective (middle term / differentia)", caseOrMood: "raf",
        explanation: "In logic, al-faṣl (differentia) and al-ḥadd al-awsaṭ (middle term) uniting both premises. Shares root ن-ط-ق with مَنْطِق (logic).",
        gloss: "rational / speaking", morphology: { prefix: null, stem: "ناطق", suffix: null },
      },
      {
        lineIndex: 0, voweled: "وَكُلُّ", transliteration: "wa-kullu",
        pos: "noun", lemma: "كُلّ", root: "كلل", rootMeaning: "entirety, totality, all", pattern: "فُعْل",
        irabRoleAr: "الْوَاوُ عَاطِفَةٌ + مُبْتَدَأٌ مَرْفُوعٌ", irabRoleEn: "Conjunction + universal quantifier", caseOrMood: "raf",
        explanation: "Opens the major premise (al-muqaddima al-kubrā).",
        gloss: "and every", morphology: { prefix: "و", stem: "كل", suffix: null },
      },
      {
        lineIndex: 0, voweled: "نَاطِقٍ", transliteration: "nāṭiqin",
        pos: "noun", lemma: "نَاطِق", root: "نطق", rootMeaning: "articulate speech, rational intellect", pattern: "فَاعِل", verbForm: "Form I",
        irabRoleAr: "مُضَافٌ إِلَيْهِ مَجْرُورٌ", irabRoleEn: "Muḍāf ilayh (middle term repeated)", caseOrMood: "jarr",
        explanation: "The exact middle term reappears as subject of the major premise — guaranteeing first-figure validity!",
        gloss: "rational being", morphology: { prefix: null, stem: "ناطق", suffix: null },
      },
      {
        lineIndex: 0, voweled: "مُدْرِكٌ", transliteration: "mudrikun",
        pos: "noun", lemma: "مُدْرِك", root: "درك", rootMeaning: "to reach, overtake, grasp, apprehend", pattern: "مُفْعِل", verbForm: "Form IV",
        verbFormNuance: "Form IV active participle from أَدْرَكَ: 'one who apprehends/grasps'.",
        irabRoleAr: "خَبَرٌ مَرْفُوعٌ (الْحَدُّ الْأَكْبَرُ)", irabRoleEn: "Predicate (major term)", caseOrMood: "raf",
        explanation: "Active participle of أَدْرَكَ; acts as major term (al-ḥadd al-akbar) carried into the conclusion.",
        gloss: "grasping, apprehending", morphology: { prefix: "م", stem: "درك", suffix: null },
      },
      {
        lineIndex: 0, trailingPunct: "،", voweled: "لِلْكُلِّيَّاتِ", transliteration: "li-l-kulliyyāti",
        pos: "noun", lemma: "كُلِّيَّة", root: "كلل", rootMeaning: "entirety, totality, universality", pattern: "فُعْلِيَّات",
        irabRoleAr: "اللَّامُ حَرْفُ جَرٍّ + اسْمٌ مَجْرُورٌ بِالْكَسْرَةِ", irabRoleEn: "Preposition lām + sound fem. plural (majrūr)", caseOrMood: "jarr",
        explanation: "Notice the root connection! كُلّ and كُلِّيَّات share root ك-ل-ل ('whole / universal').",
        gloss: "of universals", morphology: { prefix: "لل", stem: "كلي", suffix: "ات" },
      },
      {
        lineIndex: 0, voweled: "فَكُلُّ", transliteration: "fa-kullu",
        pos: "noun", lemma: "كُلّ", root: "كلل", rootMeaning: "entirety, totality, all", pattern: "فُعْل",
        irabRoleAr: "الْفَاءُ لِلتَّفْرِيعِ / الِاسْتِنْتَاجِ + مُبْتَدَأٌ مَرْفُوعٌ", irabRoleEn: "Resultative fāʾ + universal quantifier", caseOrMood: "raf",
        explanation: "فَاءُ النَّتِيجَةِ signals strict logical entailment ('therefore / hence').",
        gloss: "therefore every", morphology: { prefix: "ف", stem: "كل", suffix: null },
      },
      {
        lineIndex: 0, voweled: "إِنْسَانٍ", transliteration: "insānin",
        pos: "noun", lemma: "إِنْسَان", root: "أنس", rootMeaning: "sociability, familiarity, humankind", pattern: "فِعْلَان",
        irabRoleAr: "مُضَافٌ إِلَيْهِ مَجْرُورٌ", irabRoleEn: "Muḍāf ilayh (minor term)", caseOrMood: "jarr",
        explanation: "Minor term preserved cleanly as subject of the conclusion.",
        gloss: "human being", morphology: { prefix: null, stem: "إنسان", suffix: null },
      },
      {
        lineIndex: 0, voweled: "مُدْرِكٌ", transliteration: "mudrikun",
        pos: "noun", lemma: "مُدْرِك", root: "درك", rootMeaning: "to reach, overtake, grasp, apprehend", pattern: "مُفْعِل", verbForm: "Form IV",
        irabRoleAr: "خَبَرٌ مَرْفُوعٌ بِالضَّمَّةِ", irabRoleEn: "Predicate (major term)", caseOrMood: "raf",
        explanation: "Major term predicated necessarily of the minor term.",
        gloss: "is one who grasps", morphology: { prefix: "م", stem: "درك", suffix: null },
      },
      {
        lineIndex: 0, voweled: "لِلْكُلِّيَّاتِ", transliteration: "li-l-kulliyyāti",
        pos: "noun", lemma: "كُلِّيَّة", root: "كلل", rootMeaning: "entirety, totality, universality", pattern: "فُعْلِيَّات",
        irabRoleAr: "جَارٌّ وَمَجْرُورٌ مُتَعَلِّقٌ بِمُدْرِكٌ", irabRoleEn: "Prepositional complement (majrūr)", caseOrMood: "jarr",
        explanation: "Sound feminine plural marked in genitive by kasra.",
        gloss: "universals", morphology: { prefix: "لل", stem: "كلي", suffix: "ات" },
      },
    ]),
    logicNodes: [
      {
        id: "l-1", type: "premise", labelAr: "المُقَدِّمَةُ الصُّغْرَى", labelEn: "Minor Premise (Definition)",
        summary: "Assigns the minor term (human) to the middle term (rational living being).",
        tokenStart: 0, tokenEnd: 3,
      },
      {
        id: "l-2", type: "premise", labelAr: "المُقَدِّمَةُ الكُبْرَى", labelEn: "Major Premise",
        summary: "Predicates grasping universals (major term) universally of every rational being.",
        tokenStart: 4, tokenEnd: 7,
      },
      {
        id: "l-3", type: "conclusion", labelAr: "النَّتِيجَةُ اللَّازِمَةُ", labelEn: "Necessary Conclusion",
        summary: "Cancels the middle term (نَاطِق) to deduce that every human grasps universals.",
        tokenStart: 8, tokenEnd: 11,
      },
    ],
    balaghaHighlights: [
      {
        deviceAr: "تَمْهِيدُ المَنْطِقِ", deviceEn: "Formal Syllogistic Closure",
        excerpt: "كُلُّ إِنْسَانٍ ... فَكُلُّ إِنْسَانٍ",
        explanation: "Mirrors type-safe transitivity: A ⊆ B and B ⊆ C ⇒ A ⊆ C, expressed effortlessly in Arabic nominal syntax.",
      },
    ],
  }),

  // 5. Classical Maxim on Clarity & Truth (prose)
  buildCurated({
    id: "curated-bayan-clarity",
    title: "The Measure of Clear Speech (مِيزَانُ البَيَانِ)",
    author: "Classical Arabic Maxim",
    source: "Curated study passage (Adab & Balāgha)",
    era: "Classical Fuṣḥā",
    genre: "prose",
    meter: null,
    rawText: "لا يستقيم القول حتى يكون اللفظ كفؤا للمعنى، ولا يحسن البيان مع التكلف؛ فالحقيقة تطلب الوضوح لا الزخرف.",
    voweledText: "لَا يَسْتَقِيمُ الْقَوْلُ حَتَّى يَكُونَ اللَّفْظُ كُفْؤًا لِلْمَعْنَى، وَلَا يَحْسُنُ الْبَيَانُ مَعَ التَّكَلُّفِ؛ فَالْحَقِيقَةُ تَطْلُبُ الْوُضُوحَ لَا الزُّخْرُفَ.",
    translation:
      "Speech does not stand upright until wording matches meaning in equal measure, nor is eloquence graceful alongside forced artifice; for truth seeks clarity, not ornament.",
    sentenceTypeNote:
      "Two negated verbal clauses (one containing a subjunctive verb governed by حَتَّى + كَانَ), concluding with a causal nominal sentence.",
    summaryNote:
      "Packed with essential high-frequency roots: ق-و-م (Form X يَسْتَقِيمُ), ك-و-ن (defective verb), ك-ل-ف (Form V maṣdar), and ح-ق-ق.",
    tokens: makeTokens([
      {
        lineIndex: 0, voweled: "لَا", transliteration: "lā",
        pos: "particle", lemma: "لَا", root: null, pattern: null,
        irabRoleAr: "حَرْفُ نَفْيٍ مَبْنِيٌّ عَلَى السُّكُونِ", irabRoleEn: "Negation particle (lā nāfiya)", caseOrMood: "mabni",
        explanation: "Negates the imperfect verb without changing its mood (يَسْتَقِيمُ stays marfūʿ).",
        gloss: "does not", morphology: { prefix: null, stem: "لا", suffix: null },
      },
      {
        lineIndex: 0, voweled: "يَسْتَقِيمُ", transliteration: "yastaqīmu",
        pos: "verb", lemma: "اِسْتَقَامَ", root: "قوم", rootMeaning: "to stand upright, be straight, endure", pattern: "يَسْتَفْعِلُ", verbForm: "Form X",
        verbFormNuance: "Form X from hollow root ق-و-م: 'to stand straight / become sound'.",
        irabRoleAr: "فِعْلٌ مُضَارِعٌ مَرْفُوعٌ بِالضَّمَّةِ", irabRoleEn: "Imperfect verb (marfūʿ)", caseOrMood: "raf",
        explanation: "Regular indicative mood marked with final ḍamma.",
        gloss: "stand upright, be sound", morphology: { prefix: "يست", stem: "قوم", suffix: null },
      },
      {
        lineIndex: 0, voweled: "الْقَوْلُ", transliteration: "al-qawlu",
        pos: "noun", lemma: "قَوْل", root: "قول", rootMeaning: "to say, assert, hold an opinion", pattern: "فَعْل",
        irabRoleAr: "فَاعِلٌ مَرْفُوعٌ بِالضَّمَّةِ", irabRoleEn: "Subject (fāʿil, marfūʿ)", caseOrMood: "raf",
        explanation: "Maṣdar of قَالَ serving as subject of يَسْتَقِيمُ.",
        gloss: "speech, assertion", morphology: { prefix: "ال", stem: "قول", suffix: null },
      },
      {
        lineIndex: 0, voweled: "حَتَّى", transliteration: "ḥattā",
        pos: "particle", lemma: "حَتَّى", root: null, pattern: null,
        irabRoleAr: "حَرْفُ غَايَةٍ وَجَرٍّ (يُنْصَبُ بَعْدَهُ بِأَنْ مُضْمَرَةٍ)", irabRoleEn: "Limit particle (triggers subjunctive)", caseOrMood: "mabni",
        explanation: "Traditional Basran naḥw explains that the following imperfect verb is manṣūb via an implied أَنْ after حَتَّى.",
        gloss: "until", morphology: { prefix: null, stem: "حتى", suffix: null },
      },
      {
        lineIndex: 0, voweled: "يَكُونَ", transliteration: "yakūna",
        pos: "verb", lemma: "كَانَ", root: "كون", rootMeaning: "to be, come into being, exist", pattern: "يَفْعُلُ", verbForm: "Form I",
        irabRoleAr: "فِعْلٌ مُضَارِعٌ نَاقِصٌ مَنْصُوبٌ بِالْفَتْحَةِ", irabRoleEn: "Defective verb (subjunctive / manṣūb)", caseOrMood: "nasb",
        explanation: "Subjunctive fatḥa after حَتَّى. Because it is a sister of كَانَ, its subject is nominative and its predicate is accusative.",
        gloss: "becomes, is", morphology: { prefix: "ي", stem: "كون", suffix: null },
      },
      {
        lineIndex: 0, voweled: "اللَّفْظُ", transliteration: "al-lafẓu",
        pos: "noun", lemma: "لَفْظ", root: "لفظ", rootMeaning: "to cast out, utter; wording", pattern: "فَعْل",
        irabRoleAr: "اسْمُ يَكُونَ مَرْفُوعٌ بِالضَّمَّةِ", irabRoleEn: "Subject of yakūna (marfūʿ)", caseOrMood: "raf",
        explanation: "Nominative subject (ism kāna).",
        gloss: "the wording", morphology: { prefix: "ال", stem: "لفظ", suffix: null },
      },
      {
        lineIndex: 0, voweled: "كُفْؤًا", transliteration: "kufʾan",
        pos: "noun", lemma: "كُفْء", root: "كفأ", rootMeaning: "equal, peer, equivalent, match", pattern: "فُعْل",
        irabRoleAr: "خَبَرُ يَكُونَ مَنْصُوبٌ بِالْفَتْحَةِ", irabRoleEn: "Predicate of yakūna (manṣūb)", caseOrMood: "nasb",
        explanation: "Accusative predicate (khabar kāna) with tanwīn al-fatḥ.",
        gloss: "equal, worthy match", morphology: { prefix: null, stem: "كفء", suffix: "ا" },
      },
      {
        lineIndex: 0, trailingPunct: "،", voweled: "لِلْمَعْنَى", transliteration: "li-l-maʿnā",
        pos: "noun", lemma: "مَعْنًى", root: "عني", rootMeaning: "to intend, mean, signify", pattern: "مَفْعَل",
        irabRoleAr: "جَارٌّ وَمَجْرُورٌ بِكَسْرَةٍ مُقَدَّرَةٍ", irabRoleEn: "Preposition + genitive noun (implied kasra)", caseOrMood: "jarr",
        explanation: "Shortened noun (ism maqṣūr) ending in alif maqṣūra ى — all three cases are implied (taʿadhdhur).",
        gloss: "to the meaning", morphology: { prefix: "لل", stem: "معنى", suffix: null },
      },
      {
        lineIndex: 0, voweled: "وَلَا", transliteration: "wa-lā",
        pos: "particle", lemma: "لَا", root: null, pattern: null,
        irabRoleAr: "الْوَاوُ عَاطِفَةٌ + حَرْفُ نَفْيٍ", irabRoleEn: "Conjunction + negation particle", caseOrMood: "mabni",
        explanation: "Pairs the second negative condition symmetrically with the first.",
        gloss: "and not / nor", morphology: { prefix: "و", stem: "لا", suffix: null },
      },
      {
        lineIndex: 0, voweled: "يَحْسُنُ", transliteration: "yaḥsunu",
        pos: "verb", lemma: "حَسُنَ", root: "حسن", rootMeaning: "beauty, goodness, excellence", pattern: "يَفْعُلُ", verbForm: "Form I",
        irabRoleAr: "فِعْلٌ مُضَارِعٌ مَرْفُوعٌ", irabRoleEn: "Imperfect verb (marfūʿ)", caseOrMood: "raf",
        explanation: "Stative Form I verb meaning 'to be beautiful/graceful'.",
        gloss: "is graceful / good", morphology: { prefix: "ي", stem: "حسن", suffix: null },
      },
      {
        lineIndex: 0, voweled: "الْبَيَانُ", transliteration: "al-bayānu",
        pos: "noun", lemma: "بَيَان", root: "بين", rootMeaning: "clarity, distinction, eloquence", pattern: "فَعَال",
        irabRoleAr: "فَاعِلٌ مَرْفُوعٌ بِالضَّمَّةِ", irabRoleEn: "Subject (fāʿil, marfūʿ)", caseOrMood: "raf",
        explanation: "Our namesake word! Subject of يَحْسُنُ.",
        gloss: "eloquence, lucid clarity", morphology: { prefix: "ال", stem: "بيان", suffix: null },
      },
      {
        lineIndex: 0, voweled: "مَعَ", transliteration: "maʿa",
        pos: "adverb", lemma: "مَعَ", root: "مع", rootMeaning: "accompaniment", pattern: null,
        irabRoleAr: "ظَرْفٌ مَنْصُوبٌ وَمُضَافٌ", irabRoleEn: "Adverb of accompaniment (ẓarf)", caseOrMood: "nasb",
        explanation: "Functions as a noun (ẓarf) governing التَّكَلُّفِ in genitive.",
        gloss: "with, alongside", morphology: { prefix: null, stem: "مع", suffix: null },
      },
      {
        lineIndex: 0, trailingPunct: "؛", voweled: "التَّكَلُّفِ", transliteration: "al-takallufi",
        pos: "noun", lemma: "تَكَلُّف", root: "كلف", rootMeaning: "burden, effort, forced affectation", pattern: "تَفَعُّل", verbForm: "Form V",
        verbFormNuance: "Form V maṣdar often captures strained or self-conscious effort.",
        irabRoleAr: "مُضَافٌ إِلَيْهِ مَجْرُورٌ", irabRoleEn: "Muḍāf ilayh (genitive)", caseOrMood: "jarr",
        explanation: "Genitive after مَعَ.",
        gloss: "affectation, forced strain", morphology: { prefix: "الت", stem: "كلف", suffix: null },
      },
      {
        lineIndex: 0, voweled: "فَالْحَقِيقَةُ", transliteration: "fa-l-ḥaqīqatu",
        pos: "noun", lemma: "حَقِيقَة", root: "حق", rootMeaning: "truth, reality, firmness", pattern: "فَعِيلَة",
        irabRoleAr: "الْفَاءُ تَعْلِيلِيَّةٌ + مُبْتَدَأٌ مَرْفُوعٌ", irabRoleEn: "Causal fāʾ + subject (mubtadaʾ)", caseOrMood: "raf",
        explanation: "فَاءُ التَّعْلِيلِ introduces the underlying reason explaining the prior two statements.",
        gloss: "for truth / reality", morphology: { prefix: "فال", stem: "حقيق", suffix: "ة" },
      },
      {
        lineIndex: 0, voweled: "تَطْلُبُ", transliteration: "taṭlubu",
        pos: "verb", lemma: "طَلَبَ", root: "طلب", rootMeaning: "to seek, ask for, pursue", pattern: "تَفْعُلُ", verbForm: "Form I",
        irabRoleAr: "فِعْلٌ مُضَارِعٌ مَرْفُوعٌ", irabRoleEn: "Imperfect verb (predicate clause)", caseOrMood: "raf",
        explanation: "Together with its object, forms the verbal predicate (khabar jumla fiʿliyya) of الْحَقِيقَةُ.",
        gloss: "seeks, demands", morphology: { prefix: "ت", stem: "طلب", suffix: null },
      },
      {
        lineIndex: 0, voweled: "الْوُضُوحَ", transliteration: "al-wuḍūḥa",
        pos: "noun", lemma: "وُضُوح", root: "وضح", rootMeaning: "clarity, plainness, visibility", pattern: "فُعُول",
        irabRoleAr: "مَفْعُولٌ بِهِ مَنْصُوبٌ بِالْفَتْحَةِ", irabRoleEn: "Direct object (manṣūb)", caseOrMood: "nasb",
        explanation: "Direct object of تَطْلُبُ.",
        gloss: "clarity, plainness", morphology: { prefix: "ال", stem: "وضوح", suffix: null },
      },
      {
        lineIndex: 0, voweled: "لَا", transliteration: "lā",
        pos: "particle", lemma: "لَا", root: null, pattern: null,
        irabRoleAr: "حَرْفُ عَطْفٍ لِلنَّفْيِ", irabRoleEn: "Contrastive conjunction (lā ʿāṭifa)", caseOrMood: "mabni",
        explanation: "Affirms what precedes and negates what follows ('clarity, not ornament').",
        gloss: "not", morphology: { prefix: null, stem: "لا", suffix: null },
      },
      {
        lineIndex: 0, trailingPunct: ".", voweled: "الزُّخْرُفَ", transliteration: "al-zukhrufa",
        pos: "noun", lemma: "زُخْرُف", root: "زخرف", rootMeaning: "gilded ornament, superficial decoration", pattern: "فُعْلُل (رباعي)",
        irabRoleAr: "مَعْطُوفٌ مَنْصُوبٌ بِالْفَتْحَةِ", irabRoleEn: "Coordinated noun (manṣūb)", caseOrMood: "nasb",
        explanation: "Quadriliteral root (rubāʿī) inheriting the accusative case of الْوُضُوحَ.",
        gloss: "ornament, gilding", morphology: { prefix: "ال", stem: "زخرف", suffix: null },
      },
    ]),
    logicNodes: [
      {
        id: "bc-1", type: "definition", labelAr: "شَرْطُ اسْتِقَامَةِ القَوْلِ", labelEn: "Condition of Sound Speech",
        summary: "Word and meaning must stay in exact proportion, free of forced artifice.",
        tokenStart: 0, tokenEnd: 12,
      },
      {
        id: "bc-2", type: "conclusion", labelAr: "العِلَّةُ وَالنَّتِيجَةُ", labelEn: "Grounding Rationale",
        summary: "Truth demands clarity rather than decorative surface gloss.",
        tokenStart: 13, tokenEnd: 17,
      },
    ],
    balaghaHighlights: [
      {
        deviceAr: "طِبَاقٌ", deviceEn: "Antithesis (Ṭibāq)",
        excerpt: "الْوُضُوحَ لَا الزُّخْرُفَ",
        explanation: "Crystalline opposition between inner clarity and hollow ornamentation.",
      },
    ],
  }),
  ...EXTRA_CURATED_PASSAGES,
];

export function findCuratedPassageByText(rawText: string): AnalysisResult | null {
  const target = stripTashkil(rawText).replace(/[^\u0621-\u064A\s]/g, "").replace(/\s+/g, " ").trim();
  if (!target) return null;
  return (
    CURATED_PASSAGES.find((p) => {
      const candidate = stripTashkil(p.rawText).replace(/[^\u0621-\u064A\s]/g, "").replace(/\s+/g, " ").trim();
      return candidate === target;
    }) || null
  );
}
