/**
 * Closed-class classical Arabic function words + automatic compound
 * decomposition for attached preposition/particle + pronoun clitics
 * (e.g. لي، لك، له، بها، منهم، عليه، إليك، معي، إنه، لكنه، وكانت، ففيها).
 */

export interface ParticleEntry {
  voweled: string;
  gloss: string;
  irabRoleAr: string;
  irabRoleEn: string;
  caseOrMood: "mabni" | "nasb" | "jarr" | "jazm" | "raf" | "none";
  explanation: string;
  category:
    | "preposition"
    | "pronoun"
    | "demonstrative"
    | "relative"
    | "inna"
    | "kana"
    | "conjunction"
    | "negation"
    | "nasb"
    | "jazm"
    | "interrogative"
    | "vocative"
    | "conditional"
    | "emphasis";
  governsNext?: "jarr" | "nasb" | "jazm" | "inna-ism" | "kana-ism";
  transliteration: string;
  prefixPart?: string | null;
  stemPart?: string;
  suffixPart?: string | null;
  isPrepositionalPhrase?: boolean;
}

export const PARTICLES: Record<string, ParticleEntry> = {
  // Prepositions (حروف الجر)
  "في": {
    voweled: "فِي",
    gloss: "in, within, regarding",
    irabRoleAr: "حَرْفُ جَرٍّ مَبْنِيٌّ عَلَى السُّكُونِ",
    irabRoleEn: "Preposition (ḥarf jarr)",
    caseOrMood: "mabni",
    explanation: "Indeclinable preposition (mabnī). Puts the following noun into the genitive case (majrūr).",
    category: "preposition",
    governsNext: "jarr",
    transliteration: "fī",
  },
  "من": {
    voweled: "مِنْ",
    gloss: "from, of, among / whoever",
    irabRoleAr: "حَرْفُ جَرٍّ (أَوِ اسْمُ مَوْصُولٍ / شَرْطٍ)",
    irabRoleEn: "Preposition (min) or relative/conditional (man)",
    caseOrMood: "mabni",
    explanation: "Without tashkīl, مِن is a preposition governing genitive (jarr), while مَن means 'who/whoever'. Context disambiguates.",
    category: "preposition",
    governsNext: "jarr",
    transliteration: "min / man",
  },
  "الي": {
    voweled: "إِلَى",
    gloss: "to, toward, until",
    irabRoleAr: "حَرْفُ جَرٍّ مَبْنِيٌّ عَلَى السُّكُونِ",
    irabRoleEn: "Preposition (ḥarf jarr)",
    caseOrMood: "mabni",
    explanation: "Marks destination or endpoint. Places the following noun in the genitive case (majrūr).",
    category: "preposition",
    governsNext: "jarr",
    transliteration: "ilā",
  },
  "على": {
    voweled: "عَلَى",
    gloss: "on, upon, against, according to",
    irabRoleAr: "حَرْفُ جَرٍّ مَبْنِيٌّ عَلَى السُّكُونِ",
    irabRoleEn: "Preposition (ḥarf jarr)",
    caseOrMood: "mabni",
    explanation: "Indeclinable preposition expressing elevation, obligation, or proportionality (as in على قدر).",
    category: "preposition",
    governsNext: "jarr",
    transliteration: "ʿalā",
  },
  "عن": {
    voweled: "عَنْ",
    gloss: "about, from, away from, on authority of",
    irabRoleAr: "حَرْفُ جَرٍّ مَبْنِيٌّ عَلَى السُّكُونِ",
    irabRoleEn: "Preposition (ḥarf jarr)",
    caseOrMood: "mabni",
    explanation: "Expresses separation, transmission (ḥadīth/report chains), or topic. Governs genitive (majrūr).",
    category: "preposition",
    governsNext: "jarr",
    transliteration: "ʿan",
  },
  "مع": {
    voweled: "مَعَ",
    gloss: "with, together with",
    irabRoleAr: "ظَرْفُ مَكَانٍ أَوْ زَمَانٍ مَنْصُوبٌ",
    irabRoleEn: "Adverbial noun of accompaniment (ẓarf)",
    caseOrMood: "nasb",
    explanation: "Technically a noun (ẓarf), not a particle, so the word following it is muḍāf ilayh (genitive).",
    category: "preposition",
    governsNext: "jarr",
    transliteration: "maʿa",
  },
  "حتى": {
    voweled: "حَتَّى",
    gloss: "until, even, so that",
    irabRoleAr: "حَرْفُ غَايَةٍ وَجَرٍّ / نَصْبٍ",
    irabRoleEn: "Particle of limit (jarr / naṣb)",
    caseOrMood: "mabni",
    explanation: "Can govern a noun in genitive (jarr), a present verb in subjunctive (naṣb), or act as a starting particle (ibtidāʾ).",
    category: "preposition",
    transliteration: "ḥattā",
  },
  "منذ": {
    voweled: "مُنْذُ",
    gloss: "since, for (time)",
    irabRoleAr: "حَرْفُ جَرٍّ أَوْ ظَرْفُ زَمَانٍ",
    irabRoleEn: "Temporal preposition / adverb",
    caseOrMood: "mabni",
    explanation: "Marks the beginning point of a time span.",
    category: "preposition",
    governsNext: "jarr",
    transliteration: "mundhu",
  },
  "بين": {
    voweled: "بَيْنَ",
    gloss: "between, among",
    irabRoleAr: "ظَرْفُ مَكَانٍ مَنْصُوبٌ",
    irabRoleEn: "Spatial adverb (ẓarf makān)",
    caseOrMood: "nasb",
    explanation: "Adverbial noun followed by a genitive noun (muḍāf ilayh).",
    category: "preposition",
    governsNext: "jarr",
    transliteration: "bayna",
  },
  "عند": {
    voweled: "عِنْدَ",
    gloss: "at, with, in the view of",
    irabRoleAr: "ظَرْفُ مَكَانٍ / زَمَانٍ",
    irabRoleEn: "Adverbial noun (ẓarf)",
    caseOrMood: "nasb",
    explanation: "Marks physical presence, possession, or intellectual opinion (e.g., عند المناطقة 'among logicians').",
    category: "preposition",
    governsNext: "jarr",
    transliteration: "ʿinda",
  },
  "قبل": {
    voweled: "قَبْلَ",
    gloss: "before",
    irabRoleAr: "ظَرْفُ زَمَانٍ",
    irabRoleEn: "Temporal adverb",
    caseOrMood: "nasb",
    explanation: "Expresses temporal priority; its complement is muḍāf ilayh (majrūr).",
    category: "preposition",
    governsNext: "jarr",
    transliteration: "qabla",
  },
  "بعد": {
    voweled: "بَعْدَ",
    gloss: "after",
    irabRoleAr: "ظَرْفُ زَمَانٍ",
    irabRoleEn: "Temporal adverb",
    caseOrMood: "nasb",
    explanation: "Expresses temporal posteriority; its complement is muḍāf ilayh (majrūr).",
    category: "preposition",
    governsNext: "jarr",
    transliteration: "baʿda",
  },
  "دون": {
    voweled: "دُونَ",
    gloss: "without, below, short of",
    irabRoleAr: "ظَرْفُ مَكَانٍ مَنْصُوبٌ",
    irabRoleEn: "Spatial adverb (ẓarf)",
    caseOrMood: "nasb",
    explanation: "Means 'without', 'short of', or 'in front of'; governs a following muḍāf ilayh in jarr.",
    category: "preposition",
    governsNext: "jarr",
    transliteration: "dūna",
  },
  "نحو": {
    voweled: "نَحْوَ",
    gloss: "toward, approximately, like",
    irabRoleAr: "ظَرْفُ مَكَانٍ مَنْصُوبٌ",
    irabRoleEn: "Directional adverb / example marker",
    caseOrMood: "nasb",
    explanation: "In scholarly texts also means 'such as / e.g.'",
    category: "preposition",
    governsNext: "jarr",
    transliteration: "naḥwa",
  },
  "فوق": {
    voweled: "فَوْقَ",
    gloss: "above, over",
    irabRoleAr: "ظَرْفُ مَكَانٍ مَنْصُوبٌ",
    irabRoleEn: "Spatial adverb (ẓarf makān)",
    caseOrMood: "nasb",
    explanation: "Governs following noun as muḍāf ilayh (majrūr).",
    category: "preposition",
    governsNext: "jarr",
    transliteration: "fawqa",
  },
  "تحت": {
    voweled: "تَحْتَ",
    gloss: "under, beneath",
    irabRoleAr: "ظَرْفُ مَكَانٍ مَنْصُوبٌ",
    irabRoleEn: "Spatial adverb (ẓarf makān)",
    caseOrMood: "nasb",
    explanation: "Governs following noun as muḍāf ilayh (majrūr).",
    category: "preposition",
    governsNext: "jarr",
    transliteration: "taḥta",
  },

  // Inna & sisters (إنّ وأخواتها)
  "ان": {
    voweled: "إِنَّ",
    gloss: "indeed, verily / that / if",
    irabRoleAr: "حَرْفُ تَوْكِيدٍ وَنَصْبٍ (أَوْ مَصْدَرِيَّةٌ / شَرْطِيَّةٌ)",
    irabRoleEn: "Emphatic / complementizer / conditional particle",
    caseOrMood: "mabni",
    explanation: "Unvoweled ان may be إِنَّ (emphatic, takes accusative ism), أَنَّ ('that', complementizer), أَنْ ('to', subjunctive), or إِنْ ('if', jussive).",
    category: "inna",
    governsNext: "inna-ism",
    transliteration: "inna / anna / an / in",
  },
  "انما": {
    voweled: "إِنَّمَا",
    gloss: "only, rather, indeed solely",
    irabRoleAr: "كَافَّةٌ وَمَكْفُوفَةٌ (أَدَاةُ حَصْرٍ)",
    irabRoleEn: "Restriction particle (adāt ḥaṣr)",
    caseOrMood: "mabni",
    explanation: "مَا al-kāffa cancels إِنَّ's accusative effect — the following subject stays nominative (marfūʿ).",
    category: "emphasis",
    transliteration: "innamā",
  },
  "انما_f": {
    voweled: "أَنَّمَا",
    gloss: "that only",
    irabRoleAr: "كَافَّةٌ وَمَكْفُوفَةٌ",
    irabRoleEn: "Neutralized complementizer",
    caseOrMood: "mabni",
    explanation: "Neutralized complementizer introducing a restricted nominal clause.",
    category: "emphasis",
    transliteration: "annamā",
  },
  "لكن": {
    voweled: "لٰكِنَّ",
    gloss: "but, however",
    irabRoleAr: "حَرْفُ اسْتِدْرَاكٍ وَنَصْبٍ",
    irabRoleEn: "Adversative particle (istidrāk)",
    caseOrMood: "mabni",
    explanation: "Signals contrast or correction (istidrāk) — a key manṭiq pivot between claims.",
    category: "inna",
    governsNext: "inna-ism",
    transliteration: "lākinna",
  },
  "لان": {
    voweled: "لِأَنَّ",
    gloss: "because",
    irabRoleAr: "لَامُ التَّعْلِيلِ + حَرْفُ نَصْبٍ",
    irabRoleEn: "Causal complementizer",
    caseOrMood: "mabni",
    explanation: "Introduces a premise or causal explanation (taʿlīl).",
    category: "inna",
    governsNext: "inna-ism",
    transliteration: "li-anna",
  },
  "بان": {
    voweled: "بِأَنَّ",
    gloss: "that, by the fact that",
    irabRoleAr: "الْبَاءُ حَرْفُ جَرٍّ + أَنَّ نَاسِخَةٌ",
    irabRoleEn: "Preposition bi- + complementizer anna",
    caseOrMood: "mabni",
    explanation: "Links a verb/noun to an explanatory clause.",
    category: "inna",
    governsNext: "inna-ism",
    transliteration: "bi-anna",
  },
  "كان": {
    voweled: "كَانَ",
    gloss: "was, existed / had (with لِـ)",
    irabRoleAr: "فِعْلٌ مَاضٍ نَاقِصٌ نَاسِخٌ",
    irabRoleEn: "Defective past verb (kāna)",
    caseOrMood: "mabni",
    explanation: "Keeps its subject (ism kāna) nominative (rafʿ) and puts its predicate (khabar kāna) in accusative (naṣb). With a following prepositional phrase like لِي / لَهُ it often expresses possession ('had').",
    category: "kana",
    governsNext: "kana-ism",
    transliteration: "kāna",
  },
  "كانت": {
    voweled: "كَانَتْ",
    gloss: "she / it was",
    irabRoleAr: "فِعْلٌ مَاضٍ نَاقِصٌ + تَاءُ التَّأْنِيثِ",
    irabRoleEn: "Defective past verb (3fs)",
    caseOrMood: "mabni",
    explanation: "Feminine singular / non-human plural form of kāna.",
    category: "kana",
    governsNext: "kana-ism",
    transliteration: "kānat",
  },
  "كنت": {
    voweled: "كُنْتُ / كُنْتَ",
    gloss: "I was / you were",
    irabRoleAr: "فِعْلٌ مَاضٍ نَاقِصٌ + التَّاءُ اسْمُ كَانَ",
    irabRoleEn: "Defective past verb (1s/2s) with subject pronoun",
    caseOrMood: "mabni",
    explanation: "Hollow verb kāna drops its medial ا when joined to a vowelled subject suffix ت.",
    category: "kana",
    transliteration: "kuntu / kunta",
  },
  "كانوا": {
    voweled: "كَانُوا",
    gloss: "they were",
    irabRoleAr: "فِعْلٌ مَاضٍ نَاقِصٌ + وَاوُ الْجَمَاعَةِ اسْمُ كَانَ",
    irabRoleEn: "Defective past verb (3mp)",
    caseOrMood: "mabni",
    explanation: "The attached plural wāw serves as ism kāna (subject).",
    category: "kana",
    transliteration: "kānū",
  },
  "كنا": {
    voweled: "كُنَّا",
    gloss: "we were",
    irabRoleAr: "فِعْلٌ مَاضٍ نَاقِصٌ + نَا اسْمُ كَانَ",
    irabRoleEn: "Defective past verb (1p)",
    caseOrMood: "mabni",
    explanation: "The attached pronoun nā serves as ism kāna.",
    category: "kana",
    transliteration: "kunnā",
  },
  "يكون": {
    voweled: "يَكُونُ",
    gloss: "is, becomes, will be",
    irabRoleAr: "فِعْلٌ مُضَارِعٌ نَاقِصٌ",
    irabRoleEn: "Imperfect defective verb (3ms)",
    caseOrMood: "raf",
    explanation: "Imperfect form of kāna; keeps subject marfūʿ and predicate manṣūb.",
    category: "kana",
    governsNext: "kana-ism",
    transliteration: "yakūnu",
  },
  "تكون": {
    voweled: "تَكُونُ",
    gloss: "she / it is, you are",
    irabRoleAr: "فِعْلٌ مُضَارِعٌ نَاقِصٌ",
    irabRoleEn: "Imperfect defective verb (3fs/2ms)",
    caseOrMood: "raf",
    explanation: "Feminine / second-person imperfect form of kāna.",
    category: "kana",
    governsNext: "kana-ism",
    transliteration: "takūnu",
  },
  "يكن": {
    voweled: "يَكُنْ",
    gloss: "be (jussive after لم/لا)",
    irabRoleAr: "فِعْلٌ مُضَارِعٌ نَاقِصٌ مَجْزُومٌ بِالسُّكُونِ",
    irabRoleEn: "Jussive defective verb (majzūm)",
    caseOrMood: "jazm",
    explanation: "Drops the medial و to prevent two consecutive sukūns when jussive.",
    category: "kana",
    governsNext: "kana-ism",
    transliteration: "yakun",
  },
  "ليس": {
    voweled: "لَيْسَ",
    gloss: "is not",
    irabRoleAr: "فِعْلٌ مَاضٍ نَاقِصٌ جَامِدٌ لِلنَّفْيِ",
    irabRoleEn: "Negative copula (sister of kāna)",
    caseOrMood: "mabni",
    explanation: "Negates nominal clauses; raises its subject (ism laysa) and puts its predicate (khabar laysa) in naṣb.",
    category: "kana",
    governsNext: "kana-ism",
    transliteration: "laysa",
  },
  "ليست": {
    voweled: "لَيْسَتْ",
    gloss: "is not (f.)",
    irabRoleAr: "فِعْلٌ نَاقِصٌ لِلنَّفْيِ + تَاءُ التَّأْنِيثِ",
    irabRoleEn: "Negative copula (3fs)",
    caseOrMood: "mabni",
    explanation: "Feminine / non-human plural form of laysa.",
    category: "kana",
    governsNext: "kana-ism",
    transliteration: "laysat",
  },
  "لست": {
    voweled: "لَسْتُ / لَسْتَ",
    gloss: "I am not / you are not",
    irabRoleAr: "فِعْلٌ نَاقِصٌ لِلنَّفْيِ + التَّاءُ اسْمُ لَيْسَ",
    irabRoleEn: "Negative copula (1s/2s)",
    caseOrMood: "mabni",
    explanation: "First/second person form of laysa with attached subject pronoun.",
    category: "kana",
    transliteration: "lastu / lasta",
  },
  "لعل": {
    voweled: "لَعَلَّ",
    gloss: "perhaps, so that",
    irabRoleAr: "حَرْفُ تَرَجٍّ وَنَصْبٍ",
    irabRoleEn: "Particle of expectation (tarajjī)",
    caseOrMood: "mabni",
    explanation: "Sister of inna expressing hope or expectation.",
    category: "inna",
    governsNext: "inna-ism",
    transliteration: "laʿalla",
  },
  "ليت": {
    voweled: "لَيْتَ",
    gloss: "if only, would that",
    irabRoleAr: "حَرْفُ تَمَنٍّ وَنَصْبٍ",
    irabRoleEn: "Optative particle (tamannī)",
    caseOrMood: "mabni",
    explanation: "Sister of inna expressing an ardent or counterfactual wish.",
    category: "inna",
    governsNext: "inna-ism",
    transliteration: "layta",
  },

  // Subjunctive, Jussive, Negation & Contractions
  "لن": {
    voweled: "لَنْ",
    gloss: "will never, will not",
    irabRoleAr: "حَرْفُ نَفْيٍ وَنَصْبٍ وَاسْتِقْبَالٍ",
    irabRoleEn: "Future negation & subjunctive particle",
    caseOrMood: "mabni",
    explanation: "Negates the imperfect verb in the future and puts it into the subjunctive mood (manṣūb).",
    category: "nasb",
    governsNext: "nasb",
    transliteration: "lan",
  },
  "لم": {
    voweled: "لَمْ",
    gloss: "did not",
    irabRoleAr: "حَرْفُ نَفْيٍ وَجَزْمٍ وَقَلْبٍ",
    irabRoleEn: "Past negation & jussive particle",
    caseOrMood: "mabni",
    explanation: "Flips an imperfect verb's time reference to the past (qalb) and puts it into the jussive mood (majzūm).",
    category: "jazm",
    governsNext: "jazm",
    transliteration: "lam",
  },
  "لما": {
    voweled: "لَمَّا",
    gloss: "not yet / when",
    irabRoleAr: "حَرْفُ نَفْيٍ وَجَزْمٍ / ظَرْفُ زَمَانٍ",
    irabRoleEn: "Jussive negation ('not yet') or temporal 'when'",
    caseOrMood: "mabni",
    explanation: "Before an imperfect verb, means 'not yet' (jazm). Before a perfect verb, acts as temporal 'when'.",
    category: "jazm",
    transliteration: "lammā",
  },
  "لا": {
    voweled: "لَا",
    gloss: "no, not",
    irabRoleAr: "حَرْفُ نَفْيٍ (أَوْ نَهْيٍ / نَافِيَةٌ لِلْجِنْسِ)",
    irabRoleEn: "Negation / prohibition particle",
    caseOrMood: "mabni",
    explanation: "Negates statements (lā al-nāfiya), forbids actions (lā al-nāhiya + jazm), or negates an entire genus.",
    category: "negation",
    transliteration: "lā",
  },
  "الا": {
    voweled: "إِلَّا / أَلَّا",
    gloss: "except, unless / that not",
    irabRoleAr: "أَدَاةُ اسْتِثْنَاءٍ (إِلَّا) / أَنْ + لَا (أَلَّا)",
    irabRoleEn: "Exception particle (illā) or negated subjunctive (allā)",
    caseOrMood: "mabni",
    explanation: "As إِلَّا it marks exception/restriction (mustathnā). As أَلَّا it combines أَنْ + لَا to trigger subjunctive.",
    category: "negation",
    transliteration: "illā / allā",
  },
  "بما": {
    voweled: "بِمَا",
    gloss: "with what, because of what",
    irabRoleAr: "الْبَاءُ حَرْفُ جَرٍّ + مَا مَوْصُولَةٌ",
    irabRoleEn: "Preposition bi- + relative mā",
    caseOrMood: "mabni",
    explanation: "Common classical compound: preposition بـ + relative/interrogative مَا.",
    category: "preposition",
    prefixPart: "ب",
    stemPart: "ما",
    transliteration: "bi-mā",
  },
  "فيما": {
    voweled: "فِيمَا",
    gloss: "in what, regarding what",
    irabRoleAr: "فِي حَرْفُ جَرٍّ + مَا مَوْصُولَةٌ",
    irabRoleEn: "Preposition fī + relative mā",
    caseOrMood: "mabni",
    explanation: "Preposition فِي joined with مَا.",
    category: "preposition",
    prefixPart: "في",
    stemPart: "ما",
    transliteration: "fī-mā",
  },
  "مما": {
    voweled: "مِمَّا",
    gloss: "from that which, of what",
    irabRoleAr: "مِنْ حَرْفُ جَرٍّ + مَا مَوْصُولَةٌ",
    irabRoleEn: "Assimilated min + mā",
    caseOrMood: "mabni",
    explanation: "The ن of مِنْ assimilates into the م of مَا (idghām) to produce مِمَّا.",
    category: "preposition",
    prefixPart: "من",
    stemPart: "ما",
    transliteration: "mimmā",
  },
  "عما": {
    voweled: "عَمَّا",
    gloss: "about what, from what",
    irabRoleAr: "عَنْ حَرْفُ جَرٍّ + مَا مَوْصُولَةٌ",
    irabRoleEn: "Assimilated ʿan + mā",
    caseOrMood: "mabni",
    explanation: "The ن of عَنْ assimilates into مَا to produce عَمَّا.",
    category: "preposition",
    prefixPart: "عن",
    stemPart: "ما",
    transliteration: "ʿammā",
  },
  "لما_q": {
    voweled: "لِمَا",
    gloss: "for what / to what",
    irabRoleAr: "اللَّامُ حَرْفُ جَرٍّ + مَا مَوْصُولَةٌ",
    irabRoleEn: "Preposition li- + mā",
    caseOrMood: "mabni",
    explanation: "Expresses purpose or reference.",
    category: "preposition",
    transliteration: "li-mā",
  },
  "ما": {
    voweled: "مَا",
    gloss: "not / what / that which",
    irabRoleAr: "حَرْفُ نَفْيٍ / اسْمُ مَوْصُولٍ / اسْتِفْهَامٍ",
    irabRoleEn: "Negation / relative / interrogative particle",
    caseOrMood: "mabni",
    explanation: "One of the most versatile classical particles — verify whether it negates, asks 'what?', or means 'that which'.",
    category: "negation",
    transliteration: "mā",
  },
  "كي": {
    voweled: "كَيْ",
    gloss: "in order that, so that",
    irabRoleAr: "حَرْفُ نَصْبٍ وَتَعْلِيلٍ",
    irabRoleEn: "Purpose subjunctive particle",
    caseOrMood: "mabni",
    explanation: "Places the following imperfect verb in the subjunctive (manṣūb).",
    category: "nasb",
    governsNext: "nasb",
    transliteration: "kay",
  },
  "قد": {
    voweled: "قَدْ",
    gloss: "indeed, already / sometimes",
    irabRoleAr: "حَرْفُ تَحْقِيقٍ / تَقْلِيلٍ",
    irabRoleEn: "Particle of certainty / possibility (qad)",
    caseOrMood: "mabni",
    explanation: "Before a perfect verb (māḍī): reinforces certainty/completion. Before an imperfect verb: indicates likelihood or rarity.",
    category: "emphasis",
    transliteration: "qad",
  },
  "لقد": {
    voweled: "لَقَدْ",
    gloss: "certainly, truly",
    irabRoleAr: "لَامُ الْقَسَمِ + حَرْفُ تَحْقِيقٍ",
    irabRoleEn: "Emphatic oath lām + qad",
    caseOrMood: "mabni",
    explanation: "Double emphasis before a past-tense verb; implies an implicit oath.",
    category: "emphasis",
    transliteration: "laqad",
  },

  // Conjunctions & Conditional
  "و": {
    voweled: "وَ",
    gloss: "and / by (oath)",
    irabRoleAr: "حَرْفُ عَطْفٍ مَبْنِيٌّ عَلَى الْفَتْحِ",
    irabRoleEn: "Coordinating conjunction",
    caseOrMood: "mabni",
    explanation: "Connects words or clauses without imposing strict temporal sequence.",
    category: "conjunction",
    transliteration: "wa",
  },
  "ثم": {
    voweled: "ثُمَّ",
    gloss: "then, thereafter",
    irabRoleAr: "حَرْفُ عَطْفٍ يُفِيدُ التَّرْتِيبَ وَالتَّرَاخِيَ",
    irabRoleEn: "Sequential conjunction with delay",
    caseOrMood: "mabni",
    explanation: "Coordinates with chronological sequence and pause (tarākhī).",
    category: "conjunction",
    transliteration: "thumma",
  },
  "او": {
    voweled: "أَوْ",
    gloss: "or",
    irabRoleAr: "حَرْفُ عَطْفٍ لِلتَّخْيِيرِ أَوِ الشَّكِّ",
    irabRoleEn: "Disjunctive conjunction",
    caseOrMood: "mabni",
    explanation: "Presents alternatives or division (taqsīm) — very common in classical logic.",
    category: "conjunction",
    transliteration: "aw",
  },
  "ام": {
    voweled: "أَمْ",
    gloss: "or / rather",
    irabRoleAr: "حَرْفُ عَطْفٍ لِلتَّعْيِينِ / مُنْقَطِعَةٌ",
    irabRoleEn: "Interrogative/disjunctive 'or' (am)",
    caseOrMood: "mabni",
    explanation: "Appears in questions to contrast alternatives or shift to a new rhetorical question.",
    category: "conjunction",
    transliteration: "am",
  },
  "بل": {
    voweled: "بَلْ",
    gloss: "rather, nay, on the contrary",
    irabRoleAr: "حَرْفُ إِضْرَابٍ وَعَطْفٍ",
    irabRoleEn: "Retraction/refinement particle (iḍrāb)",
    caseOrMood: "mabni",
    explanation: "Cancels or refines the preceding assertion in favor of a stronger claim.",
    category: "conjunction",
    transliteration: "bal",
  },
  "اذا": {
    voweled: "إِذَا",
    gloss: "when, whenever, if",
    irabRoleAr: "ظَرْفٌ لِمَا يُسْتَقْبَلُ مِنَ الزَّمَانِ خَافِضٌ لِشَرْطِهِ",
    irabRoleEn: "Conditional temporal adverb",
    caseOrMood: "mabni",
    explanation: "Introduces a condition expected to occur; puts the condition clause in genitive position.",
    category: "conditional",
    transliteration: "idhā",
  },
  "اذ": {
    voweled: "إِذْ",
    gloss: "when, since, behold",
    irabRoleAr: "ظَرْفُ زَمَانٍ مَبْنِيٌّ عَلَى السُّكُونِ",
    irabRoleEn: "Past temporal/causal adverb (idh)",
    caseOrMood: "mabni",
    explanation: "Points to a past moment or causal circumstance ('since / as').",
    category: "conditional",
    transliteration: "idh",
  },
  "لو": {
    voweled: "لَوْ",
    gloss: "if (counterfactual)",
    irabRoleAr: "حَرْفُ امْتِنَاعٍ لِامْتِنَاعٍ (شَرْطٌ غَيْرُ جَازِمٍ)",
    irabRoleEn: "Counterfactual conditional particle (law)",
    caseOrMood: "mabni",
    explanation: "Classic hypothetical marker: 'if X had been true (though it isn't), then Y would follow.' Very common in poetry (e.g. لَوْ كَانَ لِي قَلْبَانِ).",
    category: "conditional",
    transliteration: "law",
  },
  "لولا": {
    voweled: "لَوْلَا",
    gloss: "were it not for, if not for",
    irabRoleAr: "حَرْفُ امْتِنَاعٍ لِوُجُودٍ",
    irabRoleEn: "Counterfactual negation particle (lawlā)",
    caseOrMood: "mabni",
    explanation: "The noun after لَوْلَا is mubtadaʾ whose predicate ('existing/present') is classically elided (maḥdhūf).",
    category: "conditional",
    transliteration: "lawlā",
  },
  "كلما": {
    voweled: "كُلَّمَا",
    gloss: "whenever, every time that",
    irabRoleAr: "ظَرْفُ زَمَانٍ شَرْطِيٌّ يُفِيدُ التَّكْرَارَ",
    irabRoleEn: "Iterative conditional adverb",
    caseOrMood: "mabni",
    explanation: "Expresses repeated correlation between condition and result.",
    category: "conditional",
    transliteration: "kullamā",
  },
  "اما": {
    voweled: "أَمَّا",
    gloss: "as for, regarding",
    irabRoleAr: "حَرْفُ شَرْطٍ وَتَفْصِيلٍ",
    irabRoleEn: "Topic-splitting particle (ammā)",
    caseOrMood: "mabni",
    explanation: "Always paired with فَاءُ الجَزَاءِ in the predicate clause (أَمَّا X فـ Y).",
    category: "conditional",
    transliteration: "ammā",
  },

  // Interrogatives & Vocatives
  "هل": {
    voweled: "هَلْ",
    gloss: "is/does/did...? (yes-no)",
    irabRoleAr: "حَرْفُ اسْتِفْهَامٍ مَبْنِيٌّ",
    irabRoleEn: "Yes/no interrogative particle",
    caseOrMood: "mabni",
    explanation: "Indeclinable question particle; has no syntactic position (lā maḥalla lahu).",
    category: "interrogative",
    transliteration: "hal",
  },
  "كيف": {
    voweled: "كَيْفَ",
    gloss: "how",
    irabRoleAr: "اسْمُ اسْتِفْهَامٍ مَبْنِيٌّ",
    irabRoleEn: "Interrogative noun of manner",
    caseOrMood: "mabni",
    explanation: "Often occupies the position of ḥāl (circumstantial) or khabar muqaddam (fronted predicate).",
    category: "interrogative",
    transliteration: "kayfa",
  },
  "اين": {
    voweled: "أَيْنَ",
    gloss: "where",
    irabRoleAr: "اسْمُ اسْتِفْهَامٍ لِلْمَكَانِ",
    irabRoleEn: "Interrogative noun of place",
    caseOrMood: "mabni",
    explanation: "Asks for location; fixed on fatḥa.",
    category: "interrogative",
    transliteration: "ayna",
  },
  "متى": {
    voweled: "مَتَى",
    gloss: "when",
    irabRoleAr: "اسْمُ اسْتِفْهَامٍ / شَرْطٍ لِلزَّمَانِ",
    irabRoleEn: "Interrogative / conditional 'when'",
    caseOrMood: "mabni",
    explanation: "Asks for time or introduces a conditional time clause.",
    category: "interrogative",
    transliteration: "matā",
  },
  "لماذا": {
    voweled: "لِمَاذَا",
    gloss: "why",
    irabRoleAr: "حَرْفُ جَرٍّ + اسْمُ اسْتِفْهَامٍ",
    irabRoleEn: "Interrogative 'why'",
    caseOrMood: "mabni",
    explanation: "Compound of لِـ + مَا + ذَا asking for cause.",
    category: "interrogative",
    transliteration: "limādhā",
  },
  "يا": {
    voweled: "يَا",
    gloss: "O! (vocative)",
    irabRoleAr: "حَرْفُ نِدَاءٍ مَبْنِيٌّ",
    irabRoleEn: "Vocative particle (nidāʾ)",
    caseOrMood: "mabni",
    explanation: "Calls the addressee; governs the following munādā.",
    category: "vocative",
    transliteration: "yā",
  },

  // Independent Pronouns (الضمائر المنفصلة)
  "هو": {
    voweled: "هُوَ",
    gloss: "he, it",
    irabRoleAr: "ضَمِيرٌ مُنْفَصِلٌ مَبْنِيٌّ فِي مَحَلِّ رَفْعٍ",
    irabRoleEn: "Independent 3ms pronoun",
    caseOrMood: "mabni",
    explanation: "Usually functions as mubtadaʾ (subject) or separating pronoun (ḍamīr al-faṣl).",
    category: "pronoun",
    transliteration: "huwa",
  },
  "هي": {
    voweled: "هِيَ",
    gloss: "she, it",
    irabRoleAr: "ضَمِيرٌ مُنْفَصِلٌ مَبْنِيٌّ فِي مَحَلِّ رَفْعٍ",
    irabRoleEn: "Independent 3fs pronoun",
    caseOrMood: "mabni",
    explanation: "Functions as subject (mubtadaʾ) for feminine or non-human plural referents.",
    category: "pronoun",
    transliteration: "hiya",
  },
  "هم": {
    voweled: "هُمْ",
    gloss: "they (m.)",
    irabRoleAr: "ضَمِيرٌ مُنْفَصِلٌ مَبْنِيٌّ فِي مَحَلِّ رَفْعٍ",
    irabRoleEn: "Independent 3mp pronoun",
    caseOrMood: "mabni",
    explanation: "Subject pronoun for masculine plural referents.",
    category: "pronoun",
    transliteration: "hum",
  },
  "هما": {
    voweled: "هُمَا",
    gloss: "they two (dual)",
    irabRoleAr: "ضَمِيرٌ مُنْفَصِلٌ لِلْمُثَنَّى مَبْنِيٌّ",
    irabRoleEn: "Independent dual pronoun",
    caseOrMood: "mabni",
    explanation: "Refers to two people or things.",
    category: "pronoun",
    transliteration: "humā",
  },
  "انا": {
    voweled: "أَنَا",
    gloss: "I",
    irabRoleAr: "ضَمِيرُ مُتَكَلِّمٍ مَبْنِيٌّ فِي مَحَلِّ رَفْعٍ",
    irabRoleEn: "Independent 1s pronoun",
    caseOrMood: "mabni",
    explanation: "First-person singular independent pronoun.",
    category: "pronoun",
    transliteration: "anā",
  },
  "نحن": {
    voweled: "نَحْنُ",
    gloss: "we",
    irabRoleAr: "ضَمِيرُ مُتَكَلِّمِينَ مَبْنِيٌّ فِي مَحَلِّ رَفْعٍ",
    irabRoleEn: "Independent 1p pronoun",
    caseOrMood: "mabni",
    explanation: "First-person plural pronoun, fixed on ḍamma.",
    category: "pronoun",
    transliteration: "naḥnu",
  },
  "انت": {
    voweled: "أَنْتَ / أَنْتِ",
    gloss: "you (s.)",
    irabRoleAr: "ضَمِيرُ مُخَاطَبٍ مَبْنِيٌّ فِي مَحَلِّ رَفْعٍ",
    irabRoleEn: "Independent 2s pronoun",
    caseOrMood: "mabni",
    explanation: "Gender is distinguished by the final fatḥa (m.) vs. kasra (f.).",
    category: "pronoun",
    transliteration: "anta / anti",
  },
  "انتم": {
    voweled: "أَنْتُمْ",
    gloss: "you all (m.p.)",
    irabRoleAr: "ضَمِيرُ مُخَاطَبِينَ مَبْنِيٌّ",
    irabRoleEn: "Independent 2mp pronoun",
    caseOrMood: "mabni",
    explanation: "Second-person masculine plural pronoun.",
    category: "pronoun",
    transliteration: "antum",
  },

  // Demonstratives & Relatives & Quantifiers
  "هذا": {
    voweled: "هٰذَا",
    gloss: "this (m.)",
    irabRoleAr: "اسْمُ إِشَارَةٍ مَبْنِيٌّ عَلَى السُّكُونِ",
    irabRoleEn: "Near demonstrative (ms)",
    caseOrMood: "mabni",
    explanation: "When followed by a definite noun (with الـ), that noun is typically badal (appositive).",
    category: "demonstrative",
    transliteration: "hādhā",
  },
  "هذه": {
    voweled: "هٰذِهِ",
    gloss: "this (f.) / these (non-human)",
    irabRoleAr: "اسْمُ إِشَارَةٍ مَبْنِيٌّ عَلَى الْكَسْرِ",
    irabRoleEn: "Near demonstrative (fs)",
    caseOrMood: "mabni",
    explanation: "Refers to feminine singular or non-human broken plurals.",
    category: "demonstrative",
    transliteration: "hādhihi",
  },
  "ذلك": {
    voweled: "ذٰلِكَ",
    gloss: "that (m.)",
    irabRoleAr: "اسْمُ إِشَارَةٍ لِلْبَعِيدِ مَبْنِيٌّ",
    irabRoleEn: "Far demonstrative (ms)",
    caseOrMood: "mabni",
    explanation: "Indicates distance or rhetorical elevation (taʿẓīm).",
    category: "demonstrative",
    transliteration: "dhālika",
  },
  "تلك": {
    voweled: "تِلْكَ",
    gloss: "that (f.) / those (non-human)",
    irabRoleAr: "اسْمُ إِشَارَةٍ لِلْبَعِيدِ مَبْنِيٌّ",
    irabRoleEn: "Far demonstrative (fs)",
    caseOrMood: "mabni",
    explanation: "Feminine / non-human plural far demonstrative.",
    category: "demonstrative",
    transliteration: "tilka",
  },
  "الذي": {
    voweled: "الَّذِي",
    gloss: "who, which, that (m.s.)",
    irabRoleAr: "اسْمٌ مَوْصُولٌ مَبْنِيٌّ",
    irabRoleEn: "Relative pronoun (ms)",
    caseOrMood: "mabni",
    explanation: "Introduces a relative clause (ṣilat al-mawṣūl) containing a returning pronoun (ʿāʾid).",
    category: "relative",
    transliteration: "alladhī",
  },
  "التي": {
    voweled: "الَّتِي",
    gloss: "who, which, that (f.s.)",
    irabRoleAr: "اسْمٌ مَوْصُولٌ مَبْنِيٌّ",
    irabRoleEn: "Relative pronoun (fs)",
    caseOrMood: "mabni",
    explanation: "Feminine / non-human plural relative pronoun requiring a ṣila clause.",
    category: "relative",
    transliteration: "allatī",
  },
  "الذين": {
    voweled: "الَّذِينَ",
    gloss: "who, those who (m.p.)",
    irabRoleAr: "اسْمٌ مَوْصُولٌ لِلْجَمْعِ مَبْنِيٌّ",
    irabRoleEn: "Relative pronoun (mp)",
    caseOrMood: "mabni",
    explanation: "Masculine plural relative pronoun, fixed on fatḥa.",
    category: "relative",
    transliteration: "alladhīna",
  },
  "كل": {
    voweled: "كُلٌّ",
    gloss: "every, each, all",
    irabRoleAr: "اسْمٌ مُعْرَبٌ (مُضَافٌ لِمَا بَعْدَهُ)",
    irabRoleEn: "Universal quantifier noun (kull)",
    caseOrMood: "none",
    explanation: "Foundational in classical logic (al-kulliyyāt): 'every' before indefinite singular, 'all/entire' before definite.",
    category: "conjunction",
    governsNext: "jarr",
    transliteration: "kull",
  },
  "بعض": {
    voweled: "بَعْضٌ",
    gloss: "some, part of",
    irabRoleAr: "اسْمٌ مُعْرَبٌ (مُضَافٌ لِمَا بَعْدَهُ)",
    irabRoleEn: "Particular quantifier noun (baʿḍ)",
    caseOrMood: "none",
    explanation: "Forms particular propositions (juzʾiyya) in classical manṭiq; followed by muḍāf ilayh.",
    category: "conjunction",
    governsNext: "jarr",
    transliteration: "baʿḍ",
  },
  "غير": {
    voweled: "غَيْرُ",
    gloss: "other than, non-, without",
    irabRoleAr: "اسْمٌ مُعْرَبٌ (مُضَافٌ لِمَا بَعْدَهُ)",
    irabRoleEn: "Negating / exception noun (ghayr)",
    caseOrMood: "none",
    explanation: "Always forms an iḍāfa with the following noun (muḍāf ilayh, majrūr).",
    category: "negation",
    governsNext: "jarr",
    transliteration: "ghayr",
  },
};

// ── Automatic Preposition/Particle + Pronoun Compound Resolver ─────────────
interface PronounSuffixSpec {
  suffix: string;
  voweledDisplay: string;
  glossObj: string;
  glossPos: string;
  labelAr: string;
  labelEn: string;
  translit: string;
}

const PRONOUN_SUFFIXES: PronounSuffixSpec[] = [
  { suffix: "هما", voweledDisplay: "هُمَا", glossObj: "them two", glossPos: "their (dual)", labelAr: "ضَمِيرُ الْغَائِبَيْنِ", labelEn: "3d pronoun", translit: "humā" },
  { suffix: "كما", voweledDisplay: "كُمَا", glossObj: "you two", glossPos: "your (dual)", labelAr: "ضَمِيرُ الْمُخَاطَبَيْنِ", labelEn: "2d pronoun", translit: "kumā" },
  { suffix: "هم", voweledDisplay: "هُمْ", glossObj: "them (m.)", glossPos: "their (m.)", labelAr: "ضَمِيرُ الْغَائِبِينَ", labelEn: "3mp pronoun", translit: "hum" },
  { suffix: "هن", voweledDisplay: "هُنَّ", glossObj: "them (f.)", glossPos: "their (f.)", labelAr: "ضَمِيرُ الْغَائِبَاتِ", labelEn: "3fp pronoun", translit: "hunna" },
  { suffix: "كم", voweledDisplay: "كُمْ", glossObj: "you all (m.)", glossPos: "your (m.p.)", labelAr: "ضَمِيرُ الْمُخَاطَبِينَ", labelEn: "2mp pronoun", translit: "kum" },
  { suffix: "كن", voweledDisplay: "كُنَّ", glossObj: "you all (f.)", glossPos: "your (f.p.)", labelAr: "ضَمِيرُ الْمُخَاطَبَاتِ", labelEn: "2fp pronoun", translit: "kunna" },
  { suffix: "ها", voweledDisplay: "هَا", glossObj: "her / it", glossPos: "her / its", labelAr: "ضَمِيرُ الْغَائِبَةِ", labelEn: "3fs pronoun", translit: "hā" },
  { suffix: "ني", voweledDisplay: "نِي", glossObj: "me", glossPos: "me", labelAr: "يَاءُ الْمُتَكَلِّمِ (مَعَ نُونِ الْوِقَايَةِ)", labelEn: "1s pronoun (with nūn al-wiqāya)", translit: "nī" },
  { suffix: "نا", voweledDisplay: "نَا", glossObj: "us", glossPos: "our", labelAr: "ضَمِيرُ الْمُتَكَلِّمِينَ", labelEn: "1p pronoun", translit: "nā" },
  { suffix: "ي", voweledDisplay: "ي", glossObj: "me", glossPos: "my", labelAr: "يَاءُ الْمُتَكَلِّمِ", labelEn: "1s pronoun", translit: "ī" },
  { suffix: "ك", voweledDisplay: "كَ / كِ", glossObj: "you", glossPos: "your", labelAr: "كَافُ الْخِطَابِ", labelEn: "2s pronoun", translit: "ka / ki" },
  { suffix: "ه", voweledDisplay: "هُ / هِ", glossObj: "him / it", glossPos: "his / its", labelAr: "هَاءُ الْغَائِبِ", labelEn: "3ms pronoun", translit: "hu / hi" },
];

interface PrepBase {
  base: string;
  voweled: string;
  meaning: string;
  translit: string;
  type: "jarr" | "inna" | "zarf";
  isAlifMaqsura?: boolean;
}

const COMPOUND_BASES: PrepBase[] = [
  { base: "ل", voweled: "لِ", meaning: "for / to / belonging to", translit: "l", type: "jarr" },
  { base: "ب", voweled: "بِ", meaning: "with / by / in", translit: "b", type: "jarr" },
  { base: "في", voweled: "فِي", meaning: "in / within", translit: "fī", type: "jarr" },
  { base: "من", voweled: "مِنْ", meaning: "from / of", translit: "min", type: "jarr" },
  { base: "عن", voweled: "عَنْ", meaning: "about / from / away from", translit: "ʿan", type: "jarr" },
  { base: "علي", voweled: "عَلَيْ", meaning: "on / upon / against", translit: "ʿalay", type: "jarr", isAlifMaqsura: true },
  { base: "الي", voweled: "إِلَيْ", meaning: "to / toward", translit: "ilay", type: "jarr", isAlifMaqsura: true },
  { base: "لدي", voweled: "لَدَيْ", meaning: "with / in possession of", translit: "laday", type: "zarf", isAlifMaqsura: true },
  { base: "مع", voweled: "مَعَ", meaning: "with / alongside", translit: "maʿ", type: "zarf" },
  { base: "عند", voweled: "عِنْدَ", meaning: "with / at / according to", translit: "ʿind", type: "zarf" },
  { base: "بين", voweled: "بَيْنَ", meaning: "between / among", translit: "bayn", type: "zarf" },
  { base: "ان", voweled: "إِنَّ", meaning: "indeed / that", translit: "inn", type: "inna" },
  { base: "انن", voweled: "إِنَّنِ", meaning: "indeed", translit: "innan", type: "inna" },
  { base: "لان", voweled: "لِأَنَّ", meaning: "because", translit: "li-ann", type: "inna" },
  { base: "بان", voweled: "بِأَنَّ", meaning: "that / by the fact that", translit: "bi-ann", type: "inna" },
  { base: "كان", voweled: "كَأَنَّ", meaning: "as if", translit: "ka-ann", type: "inna" },
  { base: "لكن", voweled: "لٰكِنَّ", meaning: "but / however", translit: "lākinn", type: "inna" },
  { base: "لعل", voweled: "لَعَلَّ", meaning: "perhaps", translit: "laʿall", type: "inna" },
  { base: "ليت", voweled: "لَيْتَ", meaning: "if only", translit: "layt", type: "inna" },
];

// Normalize alif/tashkil while preserving ي / ه
function normalizeKey(word: string): string {
  return word
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "")
    .replace(/[\u0622\u0623\u0625\u0671]/g, "\u0627")
    .replace(/\u0649/g, "\u064A")
    .trim();
}

function matchCompoundParticle(norm: string): ParticleEntry | null {
  for (const baseSpec of COMPOUND_BASES) {
    if (!norm.startsWith(baseSpec.base)) continue;
    const rest = norm.slice(baseSpec.base.length);
    if (!rest) continue;

    // Special spelling: منا (من + نا), عنا (عن + نا), إنا (إن + نا), لكننا
    if (baseSpec.base === "من" && rest === "ا") {
      return {
        voweled: "مِنَّا",
        gloss: "from us / of us",
        irabRoleAr: "جَارٌّ وَمَجْرُورٌ (مِنْ + نَا)",
        irabRoleEn: "Preposition min + 1p pronoun (majrūr maḥallan)",
        caseOrMood: "jarr",
        explanation: "Assimilated compound of مِنْ + نَا (the two nūns merge with shadda). Forms a prepositional phrase (shibh jumla).",
        category: "preposition",
        prefixPart: "من",
        stemPart: "نا",
        transliteration: "minnā",
        isPrepositionalPhrase: true,
      };
    }
    if (baseSpec.base === "عن" && rest === "ا") {
      return {
        voweled: "عَنَّا",
        gloss: "about us / from us",
        irabRoleAr: "جَارٌّ وَمَجْرُورٌ (عَنْ + نَا)",
        irabRoleEn: "Preposition ʿan + 1p pronoun (majrūr maḥallan)",
        caseOrMood: "jarr",
        explanation: "Assimilated compound of عَنْ + نَا.",
        category: "preposition",
        prefixPart: "عن",
        stemPart: "نا",
        transliteration: "ʿannā",
        isPrepositionalPhrase: true,
      };
    }
    if (baseSpec.base === "ان" && rest === "ا") {
      return {
        voweled: "إِنَّا",
        gloss: "indeed we",
        irabRoleAr: "إِنَّ حَرْفُ تَوْكِيدٍ + نَا اسْمُ إِنَّ",
        irabRoleEn: "Emphatic inna + 1p subject pronoun",
        caseOrMood: "mabni",
        explanation: "Contracted form of إِنَّنَا ('indeed we').",
        category: "inna",
        prefixPart: "إن",
        stemPart: "نا",
        transliteration: "innā",
      };
    }

    const pron = PRONOUN_SUFFIXES.find((p) => p.suffix === rest);
    if (!pron) continue;
    // nūn al-wiqāya (-nī) only attaches to verbs and inna-class particles (إنّني/لكنّني/ليتني), never prepositions (avoids بني -> ب+ني)
    if (pron.suffix === "ني" && baseSpec.type !== "inna") continue;

    // Avoid false positive: "كان" / "لان" / "بان" are handled before compound check in lookupParticle!
    if (baseSpec.base === "ل" && rest === "ي") {
      return {
        voweled: "لِي",
        gloss: "to me / for me / I have",
        irabRoleAr: "اللَّامُ حَرْفُ جَرٍّ + يَاءُ الْمُتَكَلِّمِ فِي مَحَلِّ جَرٍّ",
        irabRoleEn: "Preposition li- + 1s pronoun (shibh jumla)",
        caseOrMood: "jarr",
        explanation: "Compound of the preposition لِـ ('to / belonging to') + attached 1st-person pronoun ي ('me'). Often expresses possession ('I have') when serving as a fronted predicate (خَبَرٌ مُقَدَّمٌ), as in لَوْ كَانَ لِي قَلْبَانِ.",
        category: "preposition",
        prefixPart: "ل",
        stemPart: "ي",
        transliteration: "lī",
        isPrepositionalPhrase: true,
      };
    }

    if (baseSpec.type === "jarr") {
      const baseVow =
        baseSpec.base === "ل" && pron.suffix !== "ي" ? "لَ" : baseSpec.voweled;
      const pronVow =
        baseSpec.base === "علي" || baseSpec.base === "الي" || baseSpec.base === "في"
          ? pron.voweledDisplay.replace("هُ / هِ", "هِ").replace("هُمْ", "هِمْ").replace("هُنَّ", "هِنَّ").replace("هُمَا", "هِمَا")
          : pron.voweledDisplay;
      const voweledCompound =
        baseSpec.base === "ب" && pron.suffix === "ي"
          ? "بِي"
          : baseSpec.base === "في" && pron.suffix === "ي"
          ? "فِيَّ"
          : baseSpec.base === "علي" && pron.suffix === "ي"
          ? "عَلَيَّ"
          : baseSpec.base === "الي" && pron.suffix === "ي"
          ? "إِلَيَّ"
          : baseSpec.base === "من" && pron.suffix === "ي"
          ? "مِنِّي"
          : baseSpec.base === "عن" && pron.suffix === "ي"
          ? "عَنِّي"
          : `${baseVow}${pronVow.split("/")[0].trim()}`;

      return {
        voweled: voweledCompound,
        gloss:
          baseSpec.base === "ل"
            ? `to/for ${pron.glossObj} (${pron.glossObj} has/have)`
            : `${baseSpec.meaning.split("/")[0].trim()} ${pron.glossObj}`,
        irabRoleAr: `جَارٌّ وَمَجْرُورٌ (${baseSpec.base} + ${pron.labelAr})`,
        irabRoleEn: `Preposition (${baseSpec.translit}) + ${pron.labelEn} (majrūr maḥallan)`,
        caseOrMood: "jarr",
        explanation: `Prepositional phrase (shibh jumla): preposition ${baseSpec.voweled} + attached pronoun (${pron.labelEn}) in the genitive slot (فِي مَحَلِّ جَرٍّ).${baseSpec.base === "ل" ? " Frequently expresses possession ('have')." : ""}`,
        category: "preposition",
        prefixPart: baseSpec.base,
        stemPart: pron.suffix,
        transliteration: `${baseSpec.translit}-${pron.translit.split("/")[0].trim()}`,
        isPrepositionalPhrase: true,
      };
    }

    if (baseSpec.type === "zarf") {
      return {
        voweled: `${baseSpec.voweled}${pron.voweledDisplay.split("/")[0].trim()}`,
        gloss: `${baseSpec.meaning.split("/")[0].trim()} ${pron.glossObj}`,
        irabRoleAr: `ظَرْفٌ مَنْصُوبٌ + ${pron.labelAr} مُضَافٌ إِلَيْهِ`,
        irabRoleEn: `Adverbial ẓarf + ${pron.labelEn} (muḍāf ilayh)`,
        caseOrMood: "nasb",
        explanation: `Adverbial noun ${baseSpec.voweled} followed by attached ${pron.labelEn} in the genitive slot (muḍāf ilayh). Forms a semi-clause (shibh jumla).`,
        category: "preposition",
        prefixPart: baseSpec.base,
        stemPart: pron.suffix,
        transliteration: `${baseSpec.translit}${pron.translit.split("/")[0].trim()}`,
        isPrepositionalPhrase: true,
      };
    }

    // inna & sisters + pronoun (إنه، أنها، لكني، كأنهم...)
    return {
      voweled: `${baseSpec.voweled}${pron.voweledDisplay.split("/")[0].trim()}`,
      gloss: `${baseSpec.meaning.split("/")[0].trim()} ${pron.glossObj === "me" ? "I" : pron.glossObj === "him / it" ? "he / it" : pron.glossObj === "her / it" ? "she / it" : pron.glossObj === "us" ? "we" : pron.glossObj === "them (m.)" ? "they" : pron.glossObj}`,
      irabRoleAr: `${baseSpec.voweled} حَرْفُ نَصْبٍ + ${pron.labelAr} اسْمُهَا`,
      irabRoleEn: `Inna-class particle + ${pron.labelEn} (subject / ism)`,
      caseOrMood: "mabni",
      explanation: `Combines ${baseSpec.voweled} with the attached ${pron.labelEn}, which serves as its accusative subject (فِي مَحَلِّ نَصْبٍ اسْمُهَا). The following word/clause provides its nominative predicate (khabar).`,
      category: "inna",
      prefixPart: baseSpec.base,
      stemPart: pron.suffix,
      transliteration: `${baseSpec.translit}${pron.translit.split("/")[0].trim()}`,
    };
  }

  return null;
}

export function lookupParticle(word: string): ParticleEntry | null {
  const noTashkil = word.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "").trim();
  // Preserve hamza direction for crucial classical homograph: إِنَّا ("indeed we") vs أَنَا ("I")
  if (noTashkil === "إنا" || (word.includes("نّ") && normalizeKey(word) === "انا")) {
    return {
      voweled: "إِنَّا",
      gloss: "indeed we",
      irabRoleAr: "إِنَّ حَرْفُ تَوْكِيدٍ + نَا اسْمُ إِنَّ",
      irabRoleEn: "Emphatic inna + 1p subject pronoun",
      caseOrMood: "mabni",
      explanation: "Contracted form of إِنَّنَا ('indeed we').",
      category: "inna",
      prefixPart: "إن",
      stemPart: "نا",
      transliteration: "innā",
    };
  }

  const norm = normalizeKey(word);
  if (!norm) return null;

  // 1. Direct exact closed-class match
  if (PARTICLES[norm]) return PARTICLES[norm];

  // 2. Direct compound match (لي، لك، له، بها، منهم، عليه، إنه، ...)
  const directCompound = matchCompoundParticle(norm);
  if (directCompound) return directCompound;

  // 3. Strip leading coordinating conjunction (و / ف) on known particles or compounds (ولي، وله، ففيها، فإنه، وكانت، وليس)
  if ((norm.startsWith("و") || norm.startsWith("ف")) && norm.length >= 3) {
    const conj = norm[0];
    const conjAr = conj === "و" ? "الْوَاوُ" : "الْفَاءُ";
    const conjEn = conj === "و" ? "and" : "so / then";
    const inner = norm.slice(1);
    const innerMatch = PARTICLES[inner] || matchCompoundParticle(inner);
    if (innerMatch) {
      return {
        ...innerMatch,
        voweled: `${conj === "و" ? "وَ" : "فَ"}${innerMatch.voweled}`,
        gloss: `${conjEn} ${innerMatch.gloss}`,
        irabRoleAr: `${conjAr} عَاطِفَةٌ + ${innerMatch.irabRoleAr}`,
        irabRoleEn: `Conjunction (${conjEn}) + ${innerMatch.irabRoleEn}`,
        transliteration: `${conj === "و" ? "wa" : "fa"}-${innerMatch.transliteration}`,
        prefixPart: innerMatch.prefixPart ? `${conj}${innerMatch.prefixPart}` : conj,
        stemPart: innerMatch.stemPart || inner,
      };
    }
  }

  return null;
}
