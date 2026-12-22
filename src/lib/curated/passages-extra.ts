import { AnalysisResult, TokenAnalysis } from "../schemas";
import { stableHash, stripTashkil } from "../arabic/normalize";

type ExtraTokenSeed = Omit<
  TokenAnalysis,
  | "id"
  | "position"
  | "leadingPunct"
  | "trailingPunct"
  | "surface"
  | "alternatives"
  | "balaghaNote"
  | "dialectNote"
  | "verbFormNuance"
  | "verbForm"
  | "rootMeaning"
  | "verified"
  | "confidence"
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

function makeTokens(seeds: ExtraTokenSeed[]): TokenAnalysis[] {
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
    createdAt: "2026-12-22T00:00:00.000Z",
  };
}

export const EXTRA_CURATED_PASSAGES: AnalysisResult[] = [
  // 6. Imru' al-Qays — Mu'allaqa opening
  buildCurated({
    id: "curated-imru-al-qays",
    title: "Stand and Weep (قِفَا نَبْكِ مِنْ ذِكْرَى)",
    author: "Imruʾ al-Qays",
    source: "Al-Muʿallaqa (pre-Islamic ode)",
    era: "6th c. CE (Jāhilī)",
    genre: "poetry",
    meter: "Al-Ṭawīl (البَحْرُ الطَّوِيلُ)",
    rawText: "قفا نبك من ذكرى حبيب ومنزل ... بسقط اللوى بين الدخول فحومل",
    voweledText: "قِفَا نَبْكِ مِنْ ذِكْرَى حَبِيبٍ وَمَنْزِلِ ... بِسِقْطِ اللِّوَى بَيْنَ الدَّخُولِ فَحَوْمَلِ",
    translation:
      "Halt, you two, and let us weep at the memory of a beloved and an abode — at the winding edge of the dune between al-Dakhūl and Ḥawmal.",
    sentenceTypeNote:
      "Classic jussive response to an imperative (جَوَابُ الطَّلَبِ): قِفَا (dual command) directly triggers the apocopated jussive نَبْكِ (deletion of weak final ي).",
    summaryNote:
      "The single most famous opening line in Arabic literature — packed with weak-root syntax (قِفَا drops و, نَبْكِ drops ي for jazm!).",
    tokens: makeTokens([
      {
        lineIndex: 0, hemistich: "sadr", voweled: "قِفَا", transliteration: "qifā",
        pos: "verb", lemma: "وَقَفَ", root: "وقف", rootMeaning: "to halt, stop, stand still", pattern: "عِلَا (فِعْ)", verbForm: "Form I",
        irabRoleAr: "فِعْلُ أَمْرٍ مَبْنِيٌّ عَلَى حَذْفِ النُّونِ + الأَلِفُ فَاعِلٌ", irabRoleEn: "Dual imperative verb (amr)", caseOrMood: "mabni",
        explanation: "Assimilated root و-ق-ف drops its initial و in the imperative. Dual suffix ا addresses two companions (a beloved pre-Islamic convention).",
        gloss: "halt, you two!", morphology: { prefix: null, stem: "قف", suffix: "ا" },
      },
      {
        lineIndex: 0, hemistich: "sadr", voweled: "نَبْكِ", transliteration: "nabki",
        pos: "verb", lemma: "بَكَى", root: "بكي", rootMeaning: "to weep, lament", pattern: "نَفْعِ", verbForm: "Form I",
        irabRoleAr: "فِعْلٌ مُضَارِعٌ مَجْزُومٌ فِي جَوَابِ الطَّلَبِ", irabRoleEn: "Jussive verb (response to command)", caseOrMood: "jazm",
        explanation: " textbook jawāb al-ṭalab! Because نَبْكِ follows the command قِفَا, it enters the jussive mood — signaled by dropping its final weak ي (ḥadhf ḥarf al-ʿilla).",
        gloss: "let us weep", morphology: { prefix: "ن", stem: "بكي", suffix: null },
      },
      {
        lineIndex: 0, hemistich: "sadr", voweled: "مِنْ", transliteration: "min",
        pos: "particle", lemma: "مِنْ", root: null, pattern: null,
        irabRoleAr: "حَرْفُ جَرٍّ لِلتَّعْلِيلِ", irabRoleEn: "Causal preposition (min)", caseOrMood: "mabni",
        explanation: "Expresses cause ('because of the memory').",
        gloss: "at, because of", morphology: { prefix: null, stem: "من", suffix: null },
      },
      {
        lineIndex: 0, hemistich: "sadr", voweled: "ذِكْرَى", transliteration: "dhikrā",
        pos: "noun", lemma: "ذِكْرَى", root: "ذكر", rootMeaning: "to remember, recall, mention", pattern: "فِعْلَى",
        irabRoleAr: "اسْمٌ مَجْرُورٌ بِكَسْرَةٍ مُقَدَّرَةٍ", irabRoleEn: "Genitive noun (implied kasra)", caseOrMood: "jarr",
        explanation: "Shortened noun (ism maqṣūr) ending in alif maqṣūra ى — kasra is implied due to impossibility (taʿadhdhur).",
        gloss: "memory, remembrance", morphology: { prefix: null, stem: "ذكر", suffix: "ى" },
      },
      {
        lineIndex: 0, hemistich: "sadr", voweled: "حَبِيبٍ", transliteration: "ḥabībin",
        pos: "noun", lemma: "حَبِيب", root: "حبب", rootMeaning: "love, affection", pattern: "فَعِيل",
        irabRoleAr: "مُضَافٌ إِلَيْهِ مَجْرُورٌ بِالْكَسْرَةِ", irabRoleEn: "Muḍāf ilayh (genitive)", caseOrMood: "jarr",
        explanation: "Indefinite genitive with tanwīn al-kasr, adding tenderness and generality.",
        gloss: "a beloved", morphology: { prefix: null, stem: "حبيب", suffix: null },
      },
      {
        lineIndex: 0, hemistich: "sadr", voweled: "وَمَنْزِلِ", transliteration: "wa-manzili",
        pos: "noun", lemma: "مَنْزِل", root: "نزل", rootMeaning: "to descend, alight, encamp", pattern: "مَفْعِل",
        irabRoleAr: "مَعْطُوفٌ مَجْرُورٌ", irabRoleEn: "Coordinated noun (genitive)", caseOrMood: "jarr",
        explanation: "Noun of place (ism makān) from نَزَلَ ('place where travelers alight/camp').",
        gloss: "and an abode / campsite", morphology: { prefix: "وم", stem: "نزل", suffix: null },
      },
      {
        lineIndex: 0, hemistich: "ajuz", voweled: "بِسِقْطِ", transliteration: "bi-siqṭi",
        pos: "noun", lemma: "سِقْط", root: "سقط", rootMeaning: "to fall, drop; trailing dune edge", pattern: "فِعْل",
        irabRoleAr: "الْبَاءُ حَرْفُ جَرٍّ + اسْمٌ مَجْرُورٌ", irabRoleEn: "Preposition bi- + genitive noun", caseOrMood: "jarr",
        explanation: "Refers geographically to the curved trailing rim where a sand dune meets flat ground.",
        gloss: "at the winding edge of", morphology: { prefix: "ب", stem: "سقط", suffix: null },
      },
      {
        lineIndex: 0, hemistich: "ajuz", voweled: "اللِّوَى", transliteration: "al-liwā",
        pos: "noun", lemma: "لِوًى", root: "لوي", rootMeaning: "to twist, wind, bend", pattern: "فِعَل",
        irabRoleAr: "مُضَافٌ إِلَيْهِ مَجْرُورٌ بِكَسْرَةٍ مُقَدَّرَةٍ", irabRoleEn: "Muḍāf ilayh (implied kasra)", caseOrMood: "jarr",
        explanation: "Twisting sands — another ism maqṣūr.",
        gloss: "the curving sands", morphology: { prefix: "ال", stem: "لوى", suffix: null },
      },
      {
        lineIndex: 0, hemistich: "ajuz", voweled: "بَيْنَ", transliteration: "bayna",
        pos: "adverb", lemma: "بَيْنَ", root: "بين", rootMeaning: "between, separation, clarity", pattern: "فَعْل",
        irabRoleAr: "ظَرْفُ مَكَانٍ مَنْصُوبٌ", irabRoleEn: "Spatial adverb (ẓarf makān)", caseOrMood: "nasb",
        explanation: "Same root ب-ي-ن as بَيَان (clarity = distinguishing between things!).",
        gloss: "between", morphology: { prefix: null, stem: "بين", suffix: null },
      },
      {
        lineIndex: 0, hemistich: "ajuz", voweled: "الدَّخُولِ", transliteration: "al-dakhūli",
        pos: "proper", lemma: "الدَّخُول", root: "دخل", rootMeaning: "entering, interior", pattern: "فَعُول",
        irabRoleAr: "مُضَافٌ إِلَيْهِ مَجْرُورٌ", irabRoleEn: "Proper place name (genitive)", caseOrMood: "jarr",
        explanation: "Ancient Arabian valley/landmark — grounding longing in vivid physical space.",
        gloss: "al-Dakhūl (place name)", morphology: { prefix: "ال", stem: "دخول", suffix: null },
      },
      {
        lineIndex: 0, hemistich: "ajuz", voweled: "فَحَوْمَلِ", transliteration: "fa-ḥawmali",
        pos: "proper", lemma: "حَوْمَل", root: "حمل", rootMeaning: "carrying, bearing", pattern: "فَوْعَل",
        irabRoleAr: "مَعْطُوفٌ مَجْرُورٌ", irabRoleEn: "Coordinated place name (genitive)", caseOrMood: "jarr",
        explanation: "Rhyme word (qāfiya) ending in kasra (rawiyy lām maksūra).",
        gloss: "and Ḥawmal (place name)", morphology: { prefix: "ف", stem: "حومل", suffix: null },
      },
    ]),
    logicNodes: [
      {
        id: "iq-1", type: "imagery", labelAr: "وُقُوفٌ وَتَذَكُّرٌ", labelEn: "Summons to Memory",
        summary: "An immediate imperative arrests movement and opens grief through memory.",
        tokenStart: 0, tokenEnd: 5,
      },
      {
        id: "iq-2", type: "evidence", labelAr: "تَحْدِيدُ المَكَانِ", labelEn: "Geographical Anchoring",
        summary: "Names real desert landmarks so grief feels unmistakably lived and concrete.",
        tokenStart: 6, tokenEnd: 10,
      },
    ],
    balaghaHighlights: [
      {
        deviceAr: "إِيجَازُ القَصْرِ", deviceEn: "Compressed Opening",
        excerpt: "قِفَا نَبْكِ",
        explanation: "Two tiny syllables condense command, companionship, pause, and lament.",
      },
    ],
  }),

  // 7. Al-Mutanabbi — If You Venture for Honor
  buildCurated({
    id: "curated-ghamarta",
    title: "Aim Beyond the Stars (إِذَا غَامَرْتَ فِي شَرَفٍ مَرُومِ)",
    author: "Abū al-Ṭayyib al-Mutanabbī",
    source: "Dīwān al-Mutanabbī",
    era: "4th c. AH / 10th c. CE",
    genre: "poetry",
    meter: "Al-Wāfir (البَحْرُ الوَافِرُ)",
    rawText: "إذا غامرت في شرف مروم ... فلا تقنع بما دون النجوم",
    voweledText: "إِذَا غَامَرْتَ فِي شَرَفٍ مَرُومِ ... فَلَا تَقْنَعْ بِمَا دُونَ النُّجُومِ",
    translation:
      "When you venture boldly in pursuit of a coveted honor, do not be content with anything short of the stars.",
    sentenceTypeNote:
      "Classic conditional sentence (uslūb sharṭ): إِذَا + perfect condition clause (غَامَرْتَ), linked by فَاءُ الجَزَاءِ to a prohibitive jussive main clause (فَلَا تَقْنَعْ).",
    summaryNote:
      "A textbook specimen of Arabic conditional syntax — notice why ف MUST appear before لَا تَقْنَعْ (a prohibitive request / ṭalab cannot connect directly without fāʾ).",
    tokens: makeTokens([
      {
        lineIndex: 0, hemistich: "sadr", voweled: "إِذَا", transliteration: "idhā",
        pos: "adverb", lemma: "إِذَا", root: null, pattern: null,
        irabRoleAr: "ظَرْفٌ لِمَا يُسْتَقْبَلُ مِنَ الزَّمَانِ خَافِضٌ لِشَرْطِهِ", irabRoleEn: "Conditional temporal adverb", caseOrMood: "mabni",
        explanation: "Introduces a condition expected or framed as certain.",
        gloss: "when, whenever", morphology: { prefix: null, stem: "إذا", suffix: null },
      },
      {
        lineIndex: 0, hemistich: "sadr", voweled: "غَامَرْتَ", transliteration: "ghāmarta",
        pos: "verb", lemma: "غَامَرَ", root: "غمر", rootMeaning: "to plunge boldly, venture deep", pattern: "فَاعَلْتَ", verbForm: "Form III",
        irabRoleAr: "فِعْلٌ مَاضٍ مَبْنِيٌّ عَلَى السُّكُونِ + التَّاءُ فَاعِلٌ", irabRoleEn: "Form III perfect verb + 2ms subject", caseOrMood: "mabni",
        explanation: "Form III adds bold, risk-facing intensity ('plunge headlong into').",
        gloss: "you venture boldly", morphology: { prefix: null, stem: "غامر", suffix: "ت" },
      },
      {
        lineIndex: 0, hemistich: "sadr", voweled: "فِي", transliteration: "fī",
        pos: "particle", lemma: "فِي", root: null, pattern: null,
        irabRoleAr: "حَرْفُ جَرٍّ مَبْنِيٌّ", irabRoleEn: "Preposition (ḥarf jarr)", caseOrMood: "mabni",
        explanation: "Governs شَرَفٍ in genitive.",
        gloss: "in pursuit of", morphology: { prefix: null, stem: "في", suffix: null },
      },
      {
        lineIndex: 0, hemistich: "sadr", voweled: "شَرَفٍ", transliteration: "sharafin",
        pos: "noun", lemma: "شَرَف", root: "شرف", rootMeaning: "elevation, honor, nobility", pattern: "فَعَل",
        irabRoleAr: "اسْمٌ مَجْرُورٌ بِفِي", irabRoleEn: "Genitive noun (majrūr)", caseOrMood: "jarr",
        explanation: "Indefinite noun evoking sublime honor.",
        gloss: "honor, lofty aim", morphology: { prefix: null, stem: "شرف", suffix: null },
      },
      {
        lineIndex: 0, hemistich: "sadr", voweled: "مَرُومِ", transliteration: "marūmi",
        pos: "noun", lemma: "مَرُوم", root: "روم", rootMeaning: "to seek eagerly, aspire after", pattern: "مَفْعُول (أجوف)", verbForm: "Form I",
        irabRoleAr: "نَعْتٌ مَجْرُورٌ بِالْكَسْرَةِ", irabRoleEn: "Adjective (passive participle, genitive)", caseOrMood: "jarr",
        explanation: "Passive participle of hollow root ر-و-م (originally مَرْوُوم → simplified to مَرُوم). Agrees with شَرَفٍ in genitive.",
        gloss: "coveted, sought after", morphology: { prefix: "م", stem: "روم", suffix: null },
      },
      {
        lineIndex: 0, hemistich: "ajuz", voweled: "فَلَا", transliteration: "fa-lā",
        pos: "particle", lemma: "لَا", root: null, pattern: null,
        irabRoleAr: "فَاءُ الْجَزَاءِ + لَا النَّاهِيَةُ الْجَازِمَةُ", irabRoleEn: "Conditional fāʾ + prohibitive lā", caseOrMood: "mabni",
        explanation: "Because the apodosis is a prohibition (طَلَب), Arabic grammar requires joining it with فَاءُ الجَزَاءِ!",
        gloss: "then do not", morphology: { prefix: "ف", stem: "لا", suffix: null },
      },
      {
        lineIndex: 0, hemistich: "ajuz", voweled: "تَقْنَعْ", transliteration: "taqnaʿ",
        pos: "verb", lemma: "قَنِعَ", root: "قنع", rootMeaning: "contentment, satisfaction", pattern: "تَفْعَلْ", verbForm: "Form I",
        irabRoleAr: "فِعْلٌ مُضَارِعٌ مَجْزُومٌ بِالسُّكُونِ", irabRoleEn: "Jussive imperfect verb (majzūm)", caseOrMood: "jazm",
        explanation: "Marked with crisp final sukūn because of prohibitive لَا.",
        gloss: "be content / settle", morphology: { prefix: "ت", stem: "قنع", suffix: null },
      },
      {
        lineIndex: 0, hemistich: "ajuz", voweled: "بِمَا", transliteration: "bi-mā",
        pos: "pronoun", lemma: "مَا", root: null, pattern: null,
        irabRoleAr: "الْبَاءُ حَرْفُ جَرٍّ + مَا مَوْصُولَةٌ", irabRoleEn: "Preposition bi- + relative pronoun mā", caseOrMood: "mabni",
        explanation: "Literal sense: 'with that which is below the stars'.",
        gloss: "with what is", morphology: { prefix: "ب", stem: "ما", suffix: null },
      },
      {
        lineIndex: 0, hemistich: "ajuz", voweled: "دُونَ", transliteration: "dūna",
        pos: "adverb", lemma: "دُونَ", root: "دون", rootMeaning: "below, short of, beneath", pattern: "فَعْل",
        irabRoleAr: "ظَرْفُ مَكَانٍ مَنْصُوبٌ", irabRoleEn: "Spatial adverb (ẓarf)", caseOrMood: "nasb",
        explanation: "Indicates rank or threshold beneath something higher.",
        gloss: "short of, beneath", morphology: { prefix: null, stem: "دون", suffix: null },
      },
      {
        lineIndex: 0, hemistich: "ajuz", voweled: "النُّجُومِ", transliteration: "al-nujūmi",
        pos: "noun", lemma: "نَجْم", root: "نجم", rootMeaning: "star, rising celestial body", pattern: "فُعُول (جمع)",
        irabRoleAr: "مُضَافٌ إِلَيْهِ مَجْرُورٌ", irabRoleEn: "Muḍāf ilayh (genitive)", caseOrMood: "jarr",
        explanation: "Broken plural of نَجْم, serving as the soaring metaphorical ceiling of ambition.",
        gloss: "the stars", morphology: { prefix: "ال", stem: "نجوم", suffix: null },
      },
    ]),
    logicNodes: [
      {
        id: "gh-1", type: "premise", labelAr: "الشَّرْطُ", labelEn: "Conditional Commitment",
        summary: "Entering a noble pursuit carries an inherent standard of ambition.",
        tokenStart: 0, tokenEnd: 4,
      },
      {
        id: "gh-2", type: "conclusion", labelAr: "جَوَابُ الشَّرْطِ (نَهْيٌ)", labelEn: "Imperative Consequence",
        summary: "Never settle for any outcome below the highest horizon.",
        tokenStart: 5, tokenEnd: 9,
      },
    ],
    balaghaHighlights: [
      {
        deviceAr: "كِنَايَةٌ عَنِ العُلُوِّ", deviceEn: "Symbolic Hyperbole",
        excerpt: "بِمَا دُونَ النُّجُومِ",
        explanation: "The stars stand in concisely for the furthest reachable limit of excellence.",
      },
    ],
  }),

  // 8. Ibn Khaldun — Al-Muqaddima (Civic Nature of Humanity)
  buildCurated({
    id: "curated-ibn-khaldun",
    title: "Civic Nature of Humanity (الإِنْسَانُ مَدَنِيٌّ بِالطَّبْعِ)",
    author: "Ibn Khaldūn",
    source: "Al-Muqaddima (Prolegomena)",
    era: "8th c. AH / 14th c. CE",
    genre: "logic",
    meter: null,
    rawText: "الإنسان مدني بالطبع، لا بد له من الاجتماع الذي هو المدنية في اصطلاحهم.",
    voweledText: "الْإِنْسَانُ مَدَنِيٌّ بِالطَّبْعِ، لَا بُدَّ لَهُ مِنَ الِاجْتِمَاعِ الَّذِي هُوَ الْمَدَنِيَّةُ فِي اصْطِلَاحِهِمْ.",
    translation:
      "The human being is civic by nature; he cannot avoid social gathering — which is precisely what their terminology calls civilization (al-madaniyya).",
    sentenceTypeNote:
      "Concise philosophical thesis: nominal clause + categorical negation (lā al-nāfiya li-l-jins) + relative clause (ṣilat al-mawṣūl) defining a technical term.",
    summaryNote:
      "Showcases two foundational constructions of classical prose: لَا بُدَّ ('there is no escape') and الَّذِي هُوَ (definitional relative clause).",
    tokens: makeTokens([
      {
        lineIndex: 0, voweled: "الْإِنْسَانُ", transliteration: "al-insānu",
        pos: "noun", lemma: "إِنْسَان", root: "أنس", rootMeaning: "sociability, familiarity, humankind", pattern: "فِعْلَان",
        irabRoleAr: "مُبْتَدَأٌ مَرْفُوعٌ", irabRoleEn: "Subject (mubtadaʾ, marfūʿ)", caseOrMood: "raf",
        explanation: "Notice the subtle root echo: إِنْسَان (social being, from أ-ن-س) naturally demands society!",
        gloss: "the human being", morphology: { prefix: "ال", stem: "إنسان", suffix: null },
      },
      {
        lineIndex: 0, voweled: "مَدَنِيٌّ", transliteration: "madaniyyun",
        pos: "noun", lemma: "مَدَنِيّ", root: "مدن", rootMeaning: "city, civic order, civilization", pattern: "فَعَلِيّ",
        irabRoleAr: "خَبَرٌ مَرْفُوعٌ بِالضَّمَّةِ", irabRoleEn: "Predicate (khabar, marfūʿ)", caseOrMood: "raf",
        explanation: "Nisba adjective from مَدِينَة (city/polis), paralleling Aristotle's zōon politikon.",
        gloss: "civic / social", morphology: { prefix: null, stem: "مدني", suffix: null },
      },
      {
        lineIndex: 0, trailingPunct: "،", voweled: "بِالطَّبْعِ", transliteration: "bi-l-ṭabʿi",
        pos: "noun", lemma: "طَبْع", root: "طبع", rootMeaning: "imprint, innate nature", pattern: "فَعْل",
        irabRoleAr: "الْبَاءُ حَرْفُ جَرٍّ + اسْمٌ مَجْرُورٌ", irabRoleEn: "Preposition bi- + genitive noun", caseOrMood: "jarr",
        explanation: "Modifies مَدَنِيٌّ: 'social by innate constitution'.",
        gloss: "by nature", morphology: { prefix: "بال", stem: "طبع", suffix: null },
      },
      {
        lineIndex: 0, voweled: "لَا", transliteration: "lā",
        pos: "particle", lemma: "لَا", root: null, pattern: null,
        irabRoleAr: "لَا النَّافِيَةُ لِلْجِنْسِ", irabRoleEn: "Categorical negation particle", caseOrMood: "mabni",
        explanation: "Negates the entire genus/possibility of its noun.",
        gloss: "there is no", morphology: { prefix: null, stem: "لا", suffix: null },
      },
      {
        lineIndex: 0, voweled: "بُدَّ", transliteration: "budda",
        pos: "noun", lemma: "بُدّ", root: "بدد", rootMeaning: "separation, escape, alternative", pattern: "فُعْل",
        irabRoleAr: "اسْمُ لَا مَبْنِيٌّ عَلَى الْفَتْحِ", irabRoleEn: "Noun of categorical lā (fixed fatḥa)", caseOrMood: "mabni",
        explanation: "Fixed on single fatḥa (no tanwīn) in the famous idiom لَا بُدَّ ('unavoidably / must').",
        gloss: "escape / alternative", morphology: { prefix: null, stem: "بد", suffix: null },
      },
      {
        lineIndex: 0, voweled: "لَهُ", transliteration: "lahu",
        pos: "pronoun", lemma: "لَ + هُ", root: null, pattern: null,
        irabRoleAr: "جَارٌّ وَمَجْرُورٌ خَبَرُ لَا", irabRoleEn: "Preposition + pronoun (predicate)", caseOrMood: "mabni",
        explanation: "Refers back to الْإِنْسَانُ.",
        gloss: "for him", morphology: { prefix: "ل", stem: "ه", suffix: null },
      },
      {
        lineIndex: 0, voweled: "مِنَ", transliteration: "mina",
        pos: "particle", lemma: "مِنْ", root: null, pattern: null,
        irabRoleAr: "حَرْفُ جَرٍّ فُتِحَ لِالْتِقَاءِ السَّاكِنَيْنِ", irabRoleEn: "Preposition min (vowelized to break cluster)", caseOrMood: "mabni",
        explanation: "Takes fatḥa instead of sukūn purely to avoid two consecutive sukūns before الِاجْتِمَاعِ.",
        gloss: "of / from", morphology: { prefix: null, stem: "من", suffix: null },
      },
      {
        lineIndex: 0, voweled: "الِاجْتِمَاعِ", transliteration: "al-ijtimāʿi",
        pos: "noun", lemma: "اِجْتِمَاع", root: "جمع", rootMeaning: "to gather, unite, assemble", pattern: "اِفْتِعَال", verbForm: "Form VIII",
        irabRoleAr: "اسْمٌ مَجْرُورٌ بِمِنْ", irabRoleEn: "Genitive Form VIII maṣdar", caseOrMood: "jarr",
        explanation: "Foundational term of Ibn Khaldūn's sociology (ʿilm al-ʿumrān).",
        gloss: "social gathering / association", morphology: { prefix: "ال", stem: "اجتماع", suffix: null },
      },
      {
        lineIndex: 0, voweled: "الَّذِي", transliteration: "alladhī",
        pos: "pronoun", lemma: "الَّذِي", root: null, pattern: null,
        irabRoleAr: "اسْمٌ مَوْصُولٌ (نَعْتٌ لِلِاجْتِمَاعِ)", irabRoleEn: "Relative pronoun (ms)", caseOrMood: "mabni",
        explanation: "Attaches a definitional clause specifying what الِاجْتِمَاعِ means technically.",
        gloss: "which", morphology: { prefix: null, stem: "الذي", suffix: null },
      },
      {
        lineIndex: 0, voweled: "هُوَ", transliteration: "huwa",
        pos: "pronoun", lemma: "هُوَ", root: null, pattern: null,
        irabRoleAr: "ضَمِيرٌ مُنْفَصِلٌ مُبْتَدَأٌ", irabRoleEn: "Independent pronoun (subject)", caseOrMood: "mabni",
        explanation: "Opens the relative clause (ṣilat al-mawṣūl).",
        gloss: "is", morphology: { prefix: null, stem: "هو", suffix: null },
      },
      {
        lineIndex: 0, voweled: "الْمَدَنِيَّةُ", transliteration: "al-madaniyyatu",
        pos: "noun", lemma: "مَدَنِيَّة", root: "مدن", rootMeaning: "city, civic order, civilization", pattern: "فَعَلِيَّة",
        irabRoleAr: "خَبَرٌ مَرْفُوعٌ", irabRoleEn: "Predicate (marfūʿ)", caseOrMood: "raf",
        explanation: "Echoes مَدَنِيٌّ from the opening — framing society as civilization.",
        gloss: "civilization", morphology: { prefix: "ال", stem: "مدنية", suffix: "ة" },
      },
      {
        lineIndex: 0, voweled: "فِي", transliteration: "fī",
        pos: "particle", lemma: "فِي", root: null, pattern: null,
        irabRoleAr: "حَرْفُ جَرٍّ", irabRoleEn: "Preposition (ḥarf jarr)", caseOrMood: "mabni",
        explanation: "Governs اصْطِلَاحِهِمْ in genitive.",
        gloss: "in", morphology: { prefix: null, stem: "في", suffix: null },
      },
      {
        lineIndex: 0, trailingPunct: ".", voweled: "اصْطِلَاحِهِمْ", transliteration: "iṣṭilāḥihim",
        pos: "noun", lemma: "اِصْطِلَاح", root: "صلح", rootMeaning: "soundness, agreement, convention", pattern: "اِفْتِعَال", verbForm: "Form VIII",
        verbFormNuance: "Form VIII from ص-ل-ح: the ت shifts to emphatic ط after ص (ibdāl ṣarfī) — meaning 'agreed technical terminology'.",
        irabRoleAr: "اسْمٌ مَجْرُورٌ + هِمْ مُضَافٌ إِلَيْهِ", irabRoleEn: "Genitive Form VIII maṣdar + 3mp pronoun", caseOrMood: "jarr",
        explanation: "Classic morphology gem! Root is ص-ل-ح, NOT ط-ل-ح — the emphatic ص assimilates the Form VIII ت into ط.",
        gloss: "their technical terminology", morphology: { prefix: "اصط", stem: "صلح", suffix: "هم" },
      },
    ]),
    logicNodes: [
      {
        id: "ik-1", type: "claim", labelAr: "الدَّعْوَى الأَسَاسِيَّةُ", labelEn: "Core Thesis",
        summary: "Humans are inherently civic/social beings rather than solitary creatures.",
        tokenStart: 0, tokenEnd: 2,
      },
      {
        id: "ik-2", type: "definition", labelAr: "تَفْسِيرٌ وَاصْطِلَاحٌ", labelEn: "Necessity & Technical Definition",
        summary: "Unavoidable human association is explicitly identified with civilization (al-madaniyya).",
        tokenStart: 3, tokenEnd: 12,
      },
    ],
    balaghaHighlights: [
      {
        deviceAr: "إِبْدَالٌ صَرْفِيٌّ", deviceEn: "Morphological Assimilation",
        excerpt: "اصْطِلَاحِهِمْ (ص-ل-ح)",
        explanation: "After the emphatic ص, the Form VIII infix ت transforms into ط for smooth articulation.",
      },
    ],
  }),

  // 9. Al-Shafi'i — Epistemic Humility Maxim
  buildCurated({
    id: "curated-shafii",
    title: "Epistemic Humility (رَأْيِي صَوَابٌ يَحْتَمِلُ الْخَطَأَ)",
    author: "Attributed to Imām al-Shāfiʿī",
    source: "Classical Adab al-Munāẓara (Art of Debate)",
    era: "2nd c. AH / 8th–9th c. CE",
    genre: "logic",
    meter: null,
    rawText: "رأيي صواب يحتمل الخطأ، ورأي غيري خطأ يحتمل الصواب.",
    voweledText: "رَأْيِي صَوَابٌ يَحْتَمِلُ الْخَطَأَ، وَرَأْيُ غَيْرِي خَطَأٌ يَحْتَمِلُ الصَّوَابَ.",
    translation:
      "My opinion is correct, yet capable of error; and the opinion of another is mistaken, yet capable of being right.",
    sentenceTypeNote:
      "Two mirror-balanced nominal sentences (mubtadaʾ + khabar), each modified by a verbal clause acting as an indefinite adjective (jumla naʿtiyya).",
    summaryNote:
      "The golden rule of classical dialectic (munāẓara) — notice the famous Arabic syntax rule: الجُمَلُ بَعْدَ النَّكِرَاتِ صِفَاتٌ ('clauses after indefinite nouns serve as adjectives').",
    tokens: makeTokens([
      {
        lineIndex: 0, voweled: "رَأْيِي", transliteration: "raʾyī",
        pos: "noun", lemma: "رَأْي", root: "رأي", rootMeaning: "to see, behold, hold a view", pattern: "فَعْل",
        irabRoleAr: "مُبْتَدَأٌ مَرْفُوعٌ بِضَمَّةٍ مُقَدَّرَةٍ + الْيَاءُ مُضَافٌ إِلَيْهِ", irabRoleEn: "Subject (implied ḍamma) + 1s pronoun", caseOrMood: "raf",
        explanation: "The final kasra before the possessive ياء المتكلم forces the nominative ḍamma to be implied (ishtighāl al-maḥall).",
        gloss: "my opinion / view", morphology: { prefix: null, stem: "رأي", suffix: "ي" },
      },
      {
        lineIndex: 0, voweled: "صَوَابٌ", transliteration: "ṣawābun",
        pos: "noun", lemma: "صَوَاب", root: "صوب", rootMeaning: "hitting the mark, correctness", pattern: "فَعَال",
        irabRoleAr: "خَبَرٌ مَرْفُوعٌ بِالضَّمَّةِ", irabRoleEn: "Predicate (khabar, marfūʿ)", caseOrMood: "raf",
        explanation: "Indefinite noun — allowing the following verbal clause to describe it adjectivally!",
        gloss: "correct, right", morphology: { prefix: null, stem: "صواب", suffix: null },
      },
      {
        lineIndex: 0, voweled: "يَحْتَمِلُ", transliteration: "yaḥtamilu",
        pos: "verb", lemma: "اِحْتَمَلَ", root: "حمل", rootMeaning: "to carry, bear; admit as possible", pattern: "يَفْتَعِلُ", verbForm: "Form VIII",
        irabRoleAr: "فِعْلٌ مُضَارِعٌ مَرْفُوعٌ (جُمْلَةُ نَعْتٍ)", irabRoleEn: "Form VIII verb (adjectival clause)", caseOrMood: "raf",
        explanation: "Follows indefinite صَوَابٌ, forming a descriptive clause ('a truth that admits of error').",
        gloss: "admits / bears the possibility of", morphology: { prefix: "ي", stem: "حمل", suffix: null },
      },
      {
        lineIndex: 0, trailingPunct: "،", voweled: "الْخَطَأَ", transliteration: "al-khaṭaʾa",
        pos: "noun", lemma: "خَطَأ", root: "خطأ", rootMeaning: "missing the mark, error", pattern: "فَعَل",
        irabRoleAr: "مَفْعُولٌ بِهِ مَنْصُوبٌ بِالْفَتْحَةِ", irabRoleEn: "Direct object (manṣūb)", caseOrMood: "nasb",
        explanation: "Accusative fatḥa clearly displayed on the final hamza.",
        gloss: "error, mistake", morphology: { prefix: "ال", stem: "خطأ", suffix: null },
      },
      {
        lineIndex: 0, voweled: "وَرَأْيُ", transliteration: "wa-raʾyu",
        pos: "noun", lemma: "رَأْي", root: "رأي", rootMeaning: "to see, behold, hold a view", pattern: "فَعْل",
        irabRoleAr: "الْوَاوُ عَاطِفَةٌ + مُبْتَدَأٌ مَرْفُوعٌ وَمُضَافٌ", irabRoleEn: "Conjunction + subject (mubtadaʾ)", caseOrMood: "raf",
        explanation: "Mirrors رَأْيِي in symmetric contrast.",
        gloss: "and the opinion of", morphology: { prefix: "و", stem: "رأي", suffix: null },
      },
      {
        lineIndex: 0, voweled: "غَيْرِي", transliteration: "ghayrī",
        pos: "noun", lemma: "غَيْر", root: "غير", rootMeaning: "other than, different from", pattern: "فَعْل",
        irabRoleAr: "مُضَافٌ إِلَيْهِ مَجْرُورٌ + الْيَاءُ مُضَافٌ إِلَيْهِ", irabRoleEn: "Genitive noun (muḍāf ilayh)", caseOrMood: "jarr",
        explanation: "Denotes any interlocutor holding an opposing view.",
        gloss: "another (than me)", morphology: { prefix: null, stem: "غير", suffix: "ي" },
      },
      {
        lineIndex: 0, voweled: "خَطَأٌ", transliteration: "khaṭaʾun",
        pos: "noun", lemma: "خَطَأ", root: "خطأ", rootMeaning: "missing the mark, error", pattern: "فَعَل",
        irabRoleAr: "خَبَرٌ مَرْفُوعٌ بِالضَّمَّةِ", irabRoleEn: "Predicate (khabar, marfūʿ)", caseOrMood: "raf",
        explanation: "Indefinite predicate modified by the following verb clause.",
        gloss: "mistaken, in error", morphology: { prefix: null, stem: "خطأ", suffix: null },
      },
      {
        lineIndex: 0, voweled: "يَحْتَمِلُ", transliteration: "yaḥtamilu",
        pos: "verb", lemma: "اِحْتَمَلَ", root: "حمل", rootMeaning: "to carry, bear; admit as possible", pattern: "يَفْتَعِلُ", verbForm: "Form VIII",
        irabRoleAr: "فِعْلٌ مُضَارِعٌ مَرْفُوعٌ (جُمْلَةُ نَعْتٍ)", irabRoleEn: "Form VIII verb (adjectival clause)", caseOrMood: "raf",
        explanation: "Parallel symmetry with the first clause.",
        gloss: "admits / could turn out to be", morphology: { prefix: "ي", stem: "حمل", suffix: null },
      },
      {
        lineIndex: 0, trailingPunct: ".", voweled: "الصَّوَابَ", transliteration: "al-ṣawāba",
        pos: "noun", lemma: "صَوَاب", root: "صوب", rootMeaning: "hitting the mark, correctness", pattern: "فَعَال",
        irabRoleAr: "مَفْعُولٌ بِهِ مَنْصُوبٌ بِالْفَتْحَةِ", irabRoleEn: "Direct object (manṣūb)", caseOrMood: "nasb",
        explanation: "Completes the exact chiastic mirror with صَوَابٌ ... الْخَطَأَ.",
        gloss: "correctness, truth", morphology: { prefix: "ال", stem: "صواب", suffix: null },
      },
    ]),
    logicNodes: [
      {
        id: "sh-1", type: "claim", labelAr: "حُكْمُ الذَّاتِ", labelEn: "Fallibility of One's Own View",
        summary: "Confidence in one's conclusion never equates to absolute infallibility.",
        tokenStart: 0, tokenEnd: 3,
      },
      {
        id: "sh-2", type: "contrast", labelAr: "إِنْصَافُ المُخَالِفِ", labelEn: "Charity Toward the Opponent",
        summary: "Even a rejected counter-view deserves consideration for containing truth.",
        tokenStart: 4, tokenEnd: 8,
      },
    ],
    balaghaHighlights: [
      {
        deviceAr: "مُقَابَلَةٌ تَامَّةٌ", deviceEn: "Perfect Symmetric Antithesis",
        excerpt: "صَوَابٌ يَحْتَمِلُ الْخَطَأَ ↔ خَطَأٌ يَحْتَمِلُ الصَّوَابَ",
        explanation: "Every syntactic slot reflects the opposite side like an algebraic equation.",
      },
    ],
  }),
];
