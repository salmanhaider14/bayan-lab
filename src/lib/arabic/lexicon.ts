/**
 * Curated open classical Arabic root & lemma lexicon.
 * Serves as an immediate offline lookup layer for classical prose, poetry,
 * logic (manṭiq), and high-frequency fuṣḥā vocabulary — with semantic fields
 * and dialect bridges where illuminating.
 */

import { compactRoot, lightNormalize } from "./normalize";
import { EXTRA_CLASSICAL_LEXICON } from "./lexicon-extra";

export interface LexiconRoot {
  root: string; // compact unspaced Arabic letters, e.g. "بين"
  coreMeaning: string;
  semanticField: string;
  classicalNote?: string;
  furuqNote?: string;
  dialectBridge?: string;
  urduCognates?: string;
  derivatives: Array<{
    lemma: string;
    voweled: string;
    pattern: string;
    pos: "noun" | "verb";
    gloss: string;
    form?: string;
  }>;
}

const CORE_CLASSICAL_LEXICON: LexiconRoot[] = [
  {
    root: "بين",
    coreMeaning: "clarity, distinction, separation, eloquence",
    semanticField: "Rhetoric & Epistemology",
    classicalNote: "Central to al-Jāḥiẓ's al-Bayān wa al-Tabyīn: making an obscured meaning unmistakably clear to the intellect.",
    dialectBridge: "In Levantine & Egyptian: بَيَّن (bayyin, 'clear/obvious') and مْبَيِّن ('it seems').",
    derivatives: [
      { lemma: "بيان", voweled: "بَيَانٌ", pattern: "فَعَال", pos: "noun", gloss: "eloquence, lucid expression, clarity" },
      { lemma: "تبيين", voweled: "تَبْيِينٌ", pattern: "تَفْعِيل", pos: "noun", gloss: "clarification, exposition", form: "Form II" },
      { lemma: "مبين", voweled: "مُبِينٌ", pattern: "مُفْعِل", pos: "noun", gloss: "manifest, lucid", form: "Form IV" },
      { lemma: "بان", voweled: "بَانَ", pattern: "فَعَلَ", pos: "verb", gloss: "to become clear / to part", form: "Form I" },
    ],
  },
  {
    root: "علم",
    coreMeaning: "to know, mark, perceive clearly",
    semanticField: "Knowledge & Logic",
    classicalNote: "The core root ties 'knowledge' (ʿilm) to 'sign/flag/landmark' (ʿalam) — knowing is distinguishing by clear marks.",
    dialectBridge: "Widely used identically across dialects: عِلْم, مَعْلُوم ('of course!' in Gulf/Levantine).",
    derivatives: [
      { lemma: "علم", voweled: "عِلْمٌ", pattern: "فِعْل", pos: "noun", gloss: "knowledge, science, discipline" },
      { lemma: "عالم", voweled: "عَالِمٌ", pattern: "فَاعِل", pos: "noun", gloss: "scholar, knower / world (ʿālam)" },
      { lemma: "معرفة", voweled: "مَعْلُومٌ", pattern: "مَفْعُول", pos: "noun", gloss: "known, datum, certain premise" },
      { lemma: "تعلم", voweled: "تَعَلَّمَ", pattern: "تَفَعَّلَ", pos: "verb", gloss: "to learn", form: "Form V" },
      { lemma: "اعلم", voweled: "أَعْلَمَ", pattern: "أَفْعَلَ", pos: "verb", gloss: "to inform / most knowledgeable", form: "Form IV" },
      { lemma: "استعلم", voweled: "اِسْتَعْلَمَ", pattern: "اِسْتَفْعَلَ", pos: "verb", gloss: "to inquire", form: "Form X" },
    ],
  },
  {
    root: "عقل",
    coreMeaning: "to bind, restrain, tether; intellect, reason",
    semanticField: "Knowledge & Logic",
    classicalNote: "Etymologically tied to the camel's hobble (ʿiqāl): reason (ʿaql) restrains impulse and ties premises together.",
    dialectBridge: "Levantine/Egyptian: عَاقِل (ʿāqil, 'sensible/well-behaved'), مَعْقُول ('really? / reasonable!').",
    derivatives: [
      { lemma: "عقل", voweled: "عَقْلٌ", pattern: "فَعْل", pos: "noun", gloss: "intellect, reason, mind" },
      { lemma: "عاقل", voweled: "عَاقِلٌ", pattern: "فَاعِل", pos: "noun", gloss: "rational, sensible person" },
      { lemma: "معقول", voweled: "مَعْقُولٌ", pattern: "مَفْعُول", pos: "noun", gloss: "intelligible, reasonable" },
    ],
  },
  {
    root: "نطق",
    coreMeaning: "articulate speech, utterance, rational discourse",
    semanticField: "Knowledge & Logic",
    classicalNote: "Manṭiq (logic) translates Greek logos: both speech and inner rational order.",
    derivatives: [
      { lemma: "منطق", voweled: "مَنْطِقٌ", pattern: "مَفْعِل", pos: "noun", gloss: "logic, articulate speech" },
      { lemma: "ناطق", voweled: "نَاطِقٌ", pattern: "فَاعِل", pos: "noun", gloss: "speaking, rational" },
      { lemma: "نطق", voweled: "نَطَقَ", pattern: "فَعَلَ", pos: "verb", gloss: "to speak, pronounce", form: "Form I" },
    ],
  },
  {
    root: "قول",
    coreMeaning: "to say, utter, assert, hold an opinion",
    semanticField: "Rhetoric & Epistemology",
    classicalNote: "Hollow weak root (أجوف واوي): the medial و turns into ا in قَالَ and reappears in يَقُولُ and قَوْلٌ.",
    dialectBridge: "Egyptian: بِيقُول, Levantine: بِقُول, Gulf: يِقُول.",
    derivatives: [
      { lemma: "قول", voweled: "قَوْلٌ", pattern: "فَعْل", pos: "noun", gloss: "statement, saying, proposition" },
      { lemma: "قال", voweled: "قَالَ", pattern: "فَعَلَ", pos: "verb", gloss: "he said", form: "Form I" },
      { lemma: "مقال", voweled: "مَقَالٌ", pattern: "مَفْعَل", pos: "noun", gloss: "speech, essay, assertion" },
    ],
  },
  {
    root: "عني",
    coreMeaning: "to intend, mean, signify, care for",
    semanticField: "Rhetoric & Epistemology",
    classicalNote: "Strictly root ع-ن-ي (weak final root, ناقص يائي). In al-Jāḥiẓ, maʿnā pairs symmetrically with lafẓ (expression).",
    dialectBridge: "يَعْنِي (yaʿnī) serves as the universal Arabic conversational filler 'I mean / like'.",
    derivatives: [
      { lemma: "معنى", voweled: "مَعْنًى", pattern: "مَفْعَل", pos: "noun", gloss: "meaning, inner sense" },
      { lemma: "معاني", voweled: "مَعَانٍ", pattern: "مَفَاعِل", pos: "noun", gloss: "meanings, nuances" },
      { lemma: "عنى", voweled: "عَنَى", pattern: "فَعَلَ", pos: "verb", gloss: "to mean, intend", form: "Form I" },
      { lemma: "عناية", voweled: "عِنَايَةٌ", pattern: "فِعَالَة", pos: "noun", gloss: "care, attention" },
    ],
  },
  {
    root: "لفظ",
    coreMeaning: "to cast out, utter, articulate a word",
    semanticField: "Rhetoric & Epistemology",
    classicalNote: "Literally 'to spit/emit from the mouth'; in rhetoric, lafẓ is the spoken/written vessel carrying maʿnā.",
    derivatives: [
      { lemma: "لفظ", voweled: "لَفْظٌ", pattern: "فَعْل", pos: "noun", gloss: "word, expression, wording" },
      { lemma: "ألفاظ", voweled: "أَلْفَاظٌ", pattern: "أَفْعَال", pos: "noun", gloss: "words, utterances" },
    ],
  },
  {
    root: "كتب",
    coreMeaning: "to write, record, draw together, prescribe",
    semanticField: "Literature & Writing",
    classicalNote: "Original concrete sense is joining/stitching things together — a kitāb binds thoughts and katība unites troops.",
    dialectBridge: "Standard across dialects: كِتَاب, مَكْتَب ('office/desk').",
    derivatives: [
      { lemma: "كتب", voweled: "كَتَبَ", pattern: "فَعَلَ", pos: "verb", gloss: "to write", form: "Form I" },
      { lemma: "كتاب", voweled: "كِتَابٌ", pattern: "فِعَال", pos: "noun", gloss: "book, letter, treatise" },
      { lemma: "كاتب", voweled: "كَاتِبٌ", pattern: "فَاعِل", pos: "noun", gloss: "writer, scribe" },
      { lemma: "مكتوب", voweled: "مَكْتُوبٌ", pattern: "مَفْعُول", pos: "noun", gloss: "written, letter, destined" },
    ],
  },
  {
    root: "شعر",
    coreMeaning: "to perceive subtly, sense, feel; poetry",
    semanticField: "Poetry & Aesthetics",
    classicalNote: "A shāʿir is literally 'one who perceives' — classical Arabs valued poetry as finely tuned perception.",
    derivatives: [
      { lemma: "شعر", voweled: "شِعْرٌ", pattern: "فِعْل", pos: "noun", gloss: "poetry" },
      { lemma: "شاعر", voweled: "شَاعِرٌ", pattern: "فَاعِل", pos: "noun", gloss: "poet" },
      { lemma: "شعور", voweled: "شُعُورٌ", pattern: "فُعُول", pos: "noun", gloss: "feeling, perception" },
    ],
  },
  {
    root: "غدر",
    coreMeaning: "to leave behind, depart; betray",
    semanticField: "Classical Poetry",
    classicalNote: "In Form III (غَادَرَ), means 'to leave behind / depart from', famous from the opening of ʿAntara's Muʿallaqa.",
    derivatives: [
      { lemma: "غادر", voweled: "غَادَرَ", pattern: "فَاعَلَ", pos: "verb", gloss: "to leave behind, depart", form: "Form III" },
      { lemma: "غدر", voweled: "غَدْرٌ", pattern: "فَعْل", pos: "noun", gloss: "treachery, betrayal" },
    ],
  },
  {
    root: "ردم",
    coreMeaning: "to patch, mend, fill in a breach",
    semanticField: "Classical Poetry",
    classicalNote: "مُتَرَدَّم (mutaraddam) in ʿAntara's opening verse: a place left to be patched — i.e., 'have poets left any worn spot left to mend?'",
    derivatives: [
      { lemma: "متردم", voweled: "مُتَرَدَّمٌ", pattern: "مُتَفَعَّل", pos: "noun", gloss: "place needing patching / left unsaid", form: "Form V" },
    ],
  },
  {
    root: "عرف",
    coreMeaning: "to recognize, know experientially, be familiar",
    semanticField: "Knowledge & Logic",
    classicalNote: "Classical thinkers contrast ʿilm (demonstrative knowledge) with maʿrifa (experiential/direct recognition).",
    dialectBridge: "Most common verb for 'to know' in spoken Arabic: بَعْرِف / عَارِف.",
    derivatives: [
      { lemma: "عرف", voweled: "عَرَفَ", pattern: "فَعَلَ", pos: "verb", gloss: "to know, recognize", form: "Form I" },
      { lemma: "معرفة", voweled: "مَعْرِفَةٌ", pattern: "مَفْعِلَة", pos: "noun", gloss: "knowledge, acquaintance, definiteness" },
      { lemma: "تعريف", voweled: "تَعْرِيفٌ", pattern: "تَفْعِيل", pos: "noun", gloss: "definition", form: "Form II" },
    ],
  },
  {
    root: "دور",
    coreMeaning: "to turn, revolve, encircle; dwelling/house",
    semanticField: "Classical Poetry",
    classicalNote: "Hollow root د-و-ر: a dār is a walled circular/courtyard abode.",
    derivatives: [
      { lemma: "دار", voweled: "دَارٌ", pattern: "فَعَل", pos: "noun", gloss: "abode, house, realm" },
      { lemma: "ديار", voweled: "دِيَارٌ", pattern: "فِعَال", pos: "noun", gloss: "dwellings, homeland" },
      { lemma: "يدور", voweled: "يَدُورُ", pattern: "يَفْعُلُ", pos: "verb", gloss: "to revolve, circulate", form: "Form I" },
    ],
  },
  {
    root: "وهم",
    coreMeaning: "to imagine, fancy, suppose, misjudge",
    semanticField: "Knowledge & Logic",
    derivatives: [
      { lemma: "توهم", voweled: "تَوَهَّمَ", pattern: "تَفَعَّلَ", pos: "verb", gloss: "to imagine, suppose, conceive", form: "Form V" },
      { lemma: "وهم", voweled: "وَهْمٌ", pattern: "فَعْل", pos: "noun", gloss: "imagination, illusion, estimation" },
    ],
  },
  {
    root: "عزم",
    coreMeaning: "firm resolve, determination, decisive intent",
    semanticField: "Character & Ethics",
    derivatives: [
      { lemma: "عزم", voweled: "عَزْمٌ", pattern: "فَعْل", pos: "noun", gloss: "resolve, determination" },
      { lemma: "عزيمة", voweled: "عَزِيمَةٌ", pattern: "فَعِيلَة", pos: "noun", gloss: "steadfast will, determination" },
    ],
  },
  {
    root: "كرم",
    coreMeaning: "nobility, generosity, honor",
    semanticField: "Character & Ethics",
    derivatives: [
      { lemma: "كرم", voweled: "كَرَمٌ", pattern: "فَعَل", pos: "noun", gloss: "generosity, nobility" },
      { lemma: "كريم", voweled: "كَرِيمٌ", pattern: "فَعِيل", pos: "noun", gloss: "generous, noble" },
      { lemma: "مكارم", voweled: "مَكَارِمُ", pattern: "مَفَاعِل", pos: "noun", gloss: "noble deeds / virtues" },
    ],
  },
  {
    root: "قدر",
    coreMeaning: "measure, capacity, decree, esteem",
    semanticField: "Philosophy & Ethics",
    dialectBridge: "Spoken Arabic: قِدِر (qidir, 'could/was able') — very common across Egypt/Levant.",
    derivatives: [
      { lemma: "قدر", voweled: "قَدْرٌ", pattern: "فَعْل", pos: "noun", gloss: "measure, extent, worth" },
      { lemma: "قدرة", voweled: "قُدْرَةٌ", pattern: "فُعْلَة", pos: "noun", gloss: "power, capability" },
      { lemma: "مقدار", voweled: "مِقْدَارٌ", pattern: "مِفْعَال", pos: "noun", gloss: "quantity, degree" },
    ],
  },
  {
    root: "عظم",
    coreMeaning: "greatness, enormity, majesty; bone",
    semanticField: "Character & Ethics",
    derivatives: [
      { lemma: "عظيم", voweled: "عَظِيمٌ", pattern: "فَعِيل", pos: "noun", gloss: "great, magnificent" },
      { lemma: "عظم", voweled: "عِظَمٌ", pattern: "فِعَل", pos: "noun", gloss: "greatness, magnitude" },
      { lemma: "عظام", voweled: "عِظَامٌ", pattern: "فِعَال", pos: "noun", gloss: "great (pl.) / bones" },
    ],
  },
  {
    root: "صغر",
    coreMeaning: "smallness, pettiness, insignificance",
    semanticField: "Character & Ethics",
    derivatives: [
      { lemma: "صغير", voweled: "صَغِيرٌ", pattern: "فَعِيل", pos: "noun", gloss: "small, petty" },
      { lemma: "صغار", voweled: "صِغَارٌ", pattern: "فِعَال", pos: "noun", gloss: "small ones / lowliness" },
      { lemma: "تصغر", voweled: "تَصْغُرُ", pattern: "تَفْعُلُ", pos: "verb", gloss: "to appear small", form: "Form I" },
    ],
  },
  {
    root: "كبر",
    coreMeaning: "greatness, largeness, seniority, pride",
    semanticField: "Character & Ethics",
    derivatives: [
      { lemma: "كبير", voweled: "كَبِيرٌ", pattern: "فَعِيل", pos: "noun", gloss: "great, large, elder" },
      { lemma: "تكبر", voweled: "تَكْبُرُ", pattern: "تَفْعُلُ", pos: "verb", gloss: "to loom large / be great", form: "Form I" },
    ],
  },
  {
    root: "فهم",
    coreMeaning: "to comprehend, grasp, discern",
    semanticField: "Knowledge & Logic",
    derivatives: [
      { lemma: "فهم", voweled: "فَهْمٌ", pattern: "فَعْل", pos: "noun", gloss: "understanding, comprehension" },
      { lemma: "مفهوم", voweled: "مَفْهُومٌ", pattern: "مَفْعُول", pos: "noun", gloss: "concept, understood" },
      { lemma: "تفهيم", voweled: "تَفْهِيمٌ", pattern: "تَفْعِيل", pos: "noun", gloss: "making understood", form: "Form II" },
    ],
  },
  {
    root: "بخل",
    coreMeaning: "stinginess, miserliness, withholding",
    semanticField: "Classical Prose (Adab)",
    classicalNote: "Al-Jāḥiẓ's Kitāb al-Bukhalāʾ turns stinginess into a sharp satire of human rationalization.",
    derivatives: [
      { lemma: "بخل", voweled: "بُخْلٌ", pattern: "فُعْل", pos: "noun", gloss: "miserliness, stinginess" },
      { lemma: "بخيل", voweled: "بَخِيلٌ", pattern: "فَعِيل", pos: "noun", gloss: "miser" },
      { lemma: "بخلاء", voweled: "بُخَلَاءُ", pattern: "فُعَلَاء", pos: "noun", gloss: "misers (broken plural)" },
    ],
  },
  {
    root: "صدق",
    coreMeaning: "truthfulness, veracity, sincerity, friendship",
    semanticField: "Knowledge & Logic",
    classicalNote: "In manṭiq, ṣidq refers to the truth-value of a proposition (taṣdīq = assent/judgment).",
    derivatives: [
      { lemma: "صدق", voweled: "صِدْقٌ", pattern: "فِعْل", pos: "noun", gloss: "truthfulness, truth" },
      { lemma: "صادق", voweled: "صَادِقٌ", pattern: "فَاعِل", pos: "noun", gloss: "true, truthful" },
      { lemma: "تصديق", voweled: "تَصْدِيقٌ", pattern: "تَفْعِيل", pos: "noun", gloss: "assent, verification", form: "Form II" },
    ],
  },
  {
    root: "كذب",
    coreMeaning: "falsehood, lying, denial",
    semanticField: "Knowledge & Logic",
    derivatives: [
      { lemma: "كذب", voweled: "كَذِبٌ", pattern: "فَعِل", pos: "noun", gloss: "falsehood, lie" },
      { lemma: "كاذب", voweled: "كَاذِبٌ", pattern: "فَاعِل", pos: "noun", gloss: "false, liar" },
    ],
  },
  {
    root: "قضو",
    coreMeaning: "to judge, decide, decree, fulfill",
    semanticField: "Knowledge & Logic",
    derivatives: [
      { lemma: "قضية", voweled: "قَضِيَّةٌ", pattern: "فَعِيلَة", pos: "noun", gloss: "proposition (in logic), case, issue" },
      { lemma: "قاضي", voweled: "قَاضٍ", pattern: "فَاعِل", pos: "noun", gloss: "judge" },
    ],
  },
  {
    root: "حكم",
    coreMeaning: "to judge, restrain, master; wisdom, ruling",
    semanticField: "Philosophy & Ethics",
    classicalNote: "Like ʿaql, its earliest concrete sense is the bridle/bit of a horse — wisdom governs impulse.",
    derivatives: [
      { lemma: "حكم", voweled: "حُكْمٌ", pattern: "فُعْل", pos: "noun", gloss: "judgment, ruling" },
      { lemma: "حكمة", voweled: "حِكْمَةٌ", pattern: "فِعْلَة", pos: "noun", gloss: "wisdom, philosophy" },
      { lemma: "محكم", voweled: "مُحْكَمٌ", pattern: "مُفْعَل", pos: "noun", gloss: "exact, firmly structured", form: "Form IV" },
    ],
  },
  {
    root: "قلب",
    coreMeaning: "to turn, invert, heart, center",
    semanticField: "Philosophy & Ethics",
    classicalNote: "Qalb is named for its constant turning (taqallub); in prose it can mean heart, core, or logical conversion (ʿaks).",
    derivatives: [
      { lemma: "قلب", voweled: "قَلْبٌ", pattern: "فَعْل", pos: "noun", gloss: "heart, core, inversion" },
      { lemma: "انقلاب", voweled: "اِنْقِلَابٌ", pattern: "اِنْفِعَال", pos: "noun", gloss: "reversal, upheaval", form: "Form VII" },
    ],
  },
  {
    root: "نفس",
    coreMeaning: "breath, soul, self, preciousness",
    semanticField: "Philosophy & Ethics",
    derivatives: [
      { lemma: "نفس", voweled: "نَفْسٌ", pattern: "فَعْل", pos: "noun", gloss: "soul, self, psyche" },
      { lemma: "نفوس", voweled: "نُفُوسٌ", pattern: "فُعُول", pos: "noun", gloss: "souls, selves" },
      { lemma: "نفيس", voweled: "نَفِيسٌ", pattern: "فَعِيل", pos: "noun", gloss: "precious, prized" },
    ],
  },
  {
    root: "حق",
    coreMeaning: "truth, right, reality, duty",
    semanticField: "Philosophy & Logic",
    classicalNote: "Doubled (مضعّف) root ح-ق-ق: what is firm, established, and corresponds to reality.",
    derivatives: [
      { lemma: "حق", voweled: "حَقٌّ", pattern: "فَعْل", pos: "noun", gloss: "truth, right, reality" },
      { lemma: "حقيقة", voweled: "حَقِيقَةٌ", pattern: "فَعِيلَة", pos: "noun", gloss: "reality, essence, literal sense" },
      { lemma: "تحقيق", voweled: "تَحْقِيقٌ", pattern: "تَفْعِيل", pos: "noun", gloss: "verification, realization", form: "Form II" },
    ],
  },
  {
    root: "بطل",
    coreMeaning: "to be false/void/vain; hero",
    semanticField: "Knowledge & Logic",
    derivatives: [
      { lemma: "باطل", voweled: "بَاطِلٌ", pattern: "فَاعِل", pos: "noun", gloss: "false, void, vain" },
      { lemma: "بطل", voweled: "بَطَلٌ", pattern: "فَعَل", pos: "noun", gloss: "hero, champion" },
    ],
  },
  {
    root: "دلل",
    coreMeaning: "to point, guide, indicate, prove",
    semanticField: "Knowledge & Logic",
    derivatives: [
      { lemma: "دليل", voweled: "دَلِيلٌ", pattern: "فَعِيل", pos: "noun", gloss: "evidence, proof, guide" },
      { lemma: "دلالة", voweled: "دَلَالَةٌ", pattern: "فَعَالَة", pos: "noun", gloss: "signification, implication" },
      { lemma: "استدلال", voweled: "اِسْتِدْلَالٌ", pattern: "اِسْتِفْعَال", pos: "noun", gloss: "inference, reasoning", form: "Form X" },
    ],
  },
  {
    root: "برهن",
    coreMeaning: "to demonstrate, furnish decisive proof",
    semanticField: "Knowledge & Logic",
    classicalNote: "Quadriliteral root (رباعي): burhān is the gold standard of syllogistic demonstration in Arabic philosophy.",
    derivatives: [
      { lemma: "برهان", voweled: "بُرْهَانٌ", pattern: "فُعْلَان", pos: "noun", gloss: "demonstrative proof" },
    ],
  },
  {
    root: "قيس",
    coreMeaning: "to measure, compare, analogize, deduce",
    semanticField: "Knowledge & Logic",
    derivatives: [
      { lemma: "قياس", voweled: "قِيَاسٌ", pattern: "فِعَال", pos: "noun", gloss: "syllogism, analogy, measure" },
      { lemma: "مقياس", voweled: "مِقْيَاسٌ", pattern: "مِفْعَال", pos: "noun", gloss: "scale, standard" },
    ],
  },
  {
    root: "نتج",
    coreMeaning: "to yield, produce, follow as a conclusion",
    semanticField: "Knowledge & Logic",
    derivatives: [
      { lemma: "نتيجة", voweled: "نَتِيجَةٌ", pattern: "فَعِيلَة", pos: "noun", gloss: "conclusion (in logic), result" },
      { lemma: "إنتاج", voweled: "إِنْتَاجٌ", pattern: "إِفْعَال", pos: "noun", gloss: "production, output", form: "Form IV" },
    ],
  },
  {
    root: "وجد",
    coreMeaning: "to find, exist, feel intensely",
    semanticField: "Philosophy & Logic",
    classicalNote: "In Ibn Sīnā's metaphysics, wujūd (existence) is distinguished sharply from māhiyya (essence).",
    derivatives: [
      { lemma: "وجود", voweled: "وُجُودٌ", pattern: "فُعُول", pos: "noun", gloss: "existence, being" },
      { lemma: "موجود", voweled: "مَوْجُودٌ", pattern: "مَفْعُول", pos: "noun", gloss: "existent, found, present" },
      { lemma: "واجب", voweled: "وُجِدَ", pattern: "فُعِلَ", pos: "verb", gloss: "was found / existed", form: "Form I" },
    ],
  },
  {
    root: "وجب",
    coreMeaning: "to be necessary, obligatory, binding",
    semanticField: "Philosophy & Logic",
    derivatives: [
      { lemma: "واجب", voweled: "وَاجِبٌ", pattern: "فَاعِل", pos: "noun", gloss: "necessary (in logic), obligatory" },
      { lemma: "موجب", voweled: "مُوجِبٌ", pattern: "مُفْعِل", pos: "noun", gloss: "affirmative / necessitating", form: "Form IV" },
    ],
  },
  {
    root: "نبط",
    coreMeaning: "to draw water from a well; deduce subtle meaning",
    semanticField: "Knowledge & Logic",
    classicalNote: "Form X istinbāṭ is a gorgeous metaphor: drawing hidden insight out of a text like groundwater from deep earth.",
    derivatives: [
      { lemma: "استنباط", voweled: "اِسْتِنْبَاطٌ", pattern: "اِسْتِفْعَال", pos: "noun", gloss: "deduction, extraction of meaning", form: "Form X" },
      { lemma: "يستنبطون", voweled: "يَسْتَنْبِطُونَ", pattern: "يَسْتَفْعِلُونَ", pos: "verb", gloss: "they deduce / extract", form: "Form X" },
    ],
  },
  {
    root: "انسن",
    coreMeaning: "human being, sociability, familiarity",
    semanticField: "Philosophy & Ethics",
    derivatives: [
      { lemma: "انسان", voweled: "إِنْسَانٌ", pattern: "إِنْسَان", pos: "noun", gloss: "human being" },
    ],
  },
  {
    root: "حيو",
    coreMeaning: "life, living, animation",
    semanticField: "Philosophy & Ethics",
    derivatives: [
      { lemma: "حيوان", voweled: "حَيَوَانٌ", pattern: "فَعَلَان", pos: "noun", gloss: "living creature / animal (in classical logic)" },
      { lemma: "حياة", voweled: "حَيَاةٌ", pattern: "فَعَلَة", pos: "noun", gloss: "life" },
    ],
  },
  {
    root: "كشف",
    coreMeaning: "to uncover, reveal, disclose",
    semanticField: "Rhetoric & Epistemology",
    derivatives: [
      { lemma: "كشف", voweled: "كَشَفَ", pattern: "فَعَلَ", pos: "verb", gloss: "to uncover, reveal", form: "Form I" },
      { lemma: "انكشاف", voweled: "اِنْكِشَافٌ", pattern: "اِنْفِعَال", pos: "noun", gloss: "unveiling, disclosure", form: "Form VII" },
    ],
  },
  {
    root: "خفي",
    coreMeaning: "to be hidden, concealed, subtle",
    semanticField: "Rhetoric & Epistemology",
    derivatives: [
      { lemma: "خفي", voweled: "خَفِيٌّ", pattern: "فَعِيل", pos: "noun", gloss: "hidden, subtle" },
      { lemma: "مخفي", voweled: "مَخْفِيٌّ", pattern: "مَفْعُول", pos: "noun", gloss: "concealed" },
    ],
  },
  {
    root: "سمع",
    coreMeaning: "to hear, listen, obey",
    semanticField: "Rhetoric & Epistemology",
    derivatives: [
      { lemma: "سمع", voweled: "سَمِعَ", pattern: "فَعِلَ", pos: "verb", gloss: "to hear", form: "Form I" },
      { lemma: "سامع", voweled: "سَامِعٌ", pattern: "فَاعِل", pos: "noun", gloss: "listener, hearer" },
      { lemma: "سماع", voweled: "سَمَاعٌ", pattern: "فَعَال", pos: "noun", gloss: "hearing, auditory transmission" },
    ],
  },
  {
    root: "بصر",
    coreMeaning: "sight, insight, discernment",
    semanticField: "Rhetoric & Epistemology",
    derivatives: [
      { lemma: "بصر", voweled: "بَصَرٌ", pattern: "فَعَل", pos: "noun", gloss: "sight, vision" },
      { lemma: "بصيرة", voweled: "بَصِيرَةٌ", pattern: "فَعِيلَة", pos: "noun", gloss: "inner insight, discernment" },
    ],
  },
  {
    root: "لسن",
    coreMeaning: "tongue, language, eloquence",
    semanticField: "Rhetoric & Epistemology",
    derivatives: [
      { lemma: "لسان", voweled: "لِسَانٌ", pattern: "فِعَال", pos: "noun", gloss: "tongue, language" },
    ],
  },
  {
    root: "فصح",
    coreMeaning: "clarity, purity of speech, eloquence",
    semanticField: "Rhetoric & Epistemology",
    derivatives: [
      { lemma: "فصاحة", voweled: "فَصَاحَةٌ", pattern: "فَعَالَة", pos: "noun", gloss: "eloquence, purity of diction" },
      { lemma: "فصحى", voweled: "فُصْحَى", pattern: "فُعْلَى", pos: "noun", gloss: "classical/standard Arabic (fuṣḥā)" },
    ],
  },
  {
    root: "بلغ",
    coreMeaning: "to reach, attain, convey thoroughly; eloquence",
    semanticField: "Rhetoric & Epistemology",
    classicalNote: "Balāgha is literally 'reaching' — speech that reaches the depths of the listener's heart and mind.",
    derivatives: [
      { lemma: "بلاغة", voweled: "بَلَاغَةٌ", pattern: "فَعَالَة", pos: "noun", gloss: "rhetoric, eloquence" },
      { lemma: "بليغ", voweled: "بَلِيغٌ", pattern: "فَعِيل", pos: "noun", gloss: "eloquent, penetrating" },
      { lemma: "بلغ", voweled: "بَلَغَ", pattern: "فَعَلَ", pos: "verb", gloss: "to reach, attain", form: "Form I" },
    ],
  },
  {
    root: "ذوق",
    coreMeaning: "taste, literary sensibility, direct savoring",
    semanticField: "Poetry & Aesthetics",
    derivatives: [
      { lemma: "ذوق", voweled: "ذَوْقٌ", pattern: "فَعْل", pos: "noun", gloss: "taste, literary sensibility" },
      { lemma: "تذوق", voweled: "تَذَوُّقٌ", pattern: "تَفَعُّل", pos: "noun", gloss: "appreciation, savoring", form: "Form V" },
    ],
  },
  {
    root: "قرأ",
    coreMeaning: "to gather, read, recite",
    semanticField: "Literature & Writing",
    derivatives: [
      { lemma: "قرأ", voweled: "قَرَأَ", pattern: "فَعَلَ", pos: "verb", gloss: "to read, recite", form: "Form I" },
      { lemma: "قراءة", voweled: "قِرَاءَةٌ", pattern: "فِعَالَة", pos: "noun", gloss: "reading, recitation" },
    ],
  },
  {
    root: "حبب",
    coreMeaning: "love, affection; grain/seed",
    semanticField: "Poetry & Aesthetics",
    derivatives: [
      { lemma: "حب", voweled: "حُبٌّ", pattern: "فُعْل", pos: "noun", gloss: "love, affection" },
      { lemma: "حبيب", voweled: "حَبِيبٌ", pattern: "فَعِيل", pos: "noun", gloss: "beloved" },
      { lemma: "محبة", voweled: "مَحَبَّةٌ", pattern: "مَفْعَلَة", pos: "noun", gloss: "affection, fondness" },
    ],
  },
  {
    root: "موت",
    coreMeaning: "death, stillness, passing",
    semanticField: "Poetry & Aesthetics",
    derivatives: [
      { lemma: "موت", voweled: "مَوْتٌ", pattern: "فَعْل", pos: "noun", gloss: "death" },
      { lemma: "ميت", voweled: "مَيِّتٌ", pattern: "فَيْعِل", pos: "noun", gloss: "dead" },
    ],
  },
  {
    root: "خير",
    coreMeaning: "goodness, benefit, choice, excellence",
    semanticField: "Character & Ethics",
    derivatives: [
      { lemma: "خير", voweled: "خَيْرٌ", pattern: "فَعْل", pos: "noun", gloss: "good, goodness, better" },
      { lemma: "اختيار", voweled: "اِخْتِيَارٌ", pattern: "اِفْتِعَال", pos: "noun", gloss: "choice, selection", form: "Form VIII" },
    ],
  },
  {
    root: "شرر",
    coreMeaning: "evil, harm, spark",
    semanticField: "Character & Ethics",
    derivatives: [
      { lemma: "شر", voweled: "شَرٌّ", pattern: "فَعْل", pos: "noun", gloss: "evil, harm, worse" },
    ],
  },
  {
    root: "طمع",
    coreMeaning: "eager desire, craving, greed",
    semanticField: "Classical Prose (Adab)",
    derivatives: [
      { lemma: "طمع", voweled: "طَمَعٌ", pattern: "فَعَل", pos: "noun", gloss: "greed, craving, expectation" },
    ],
  },
  {
    root: "جوع",
    coreMeaning: "hunger, famine",
    semanticField: "Classical Prose (Adab)",
    derivatives: [
      { lemma: "جوع", voweled: "جُوعٌ", pattern: "فُعْل", pos: "noun", gloss: "hunger" },
    ],
  },
  {
    root: "اكل",
    coreMeaning: "to eat, consume",
    semanticField: "Classical Prose (Adab)",
    derivatives: [
      { lemma: "اكل", voweled: "أَكَلَ", pattern: "فَعَلَ", pos: "verb", gloss: "to eat", form: "Form I" },
      { lemma: "اكل", voweled: "أَكْلٌ", pattern: "فَعْل", pos: "noun", gloss: "eating, food" },
    ],
  },
  {
    root: "عجب",
    coreMeaning: "wonder, astonishment, marvel",
    semanticField: "Poetry & Aesthetics",
    derivatives: [
      { lemma: "عجب", voweled: "عَجَبٌ", pattern: "فَعَل", pos: "noun", gloss: "wonder, marvel" },
      { lemma: "عجيب", voweled: "عَجِيبٌ", pattern: "فَعِيل", pos: "noun", gloss: "wondrous, astonishing" },
    ],
  },
  {
    root: "فكر",
    coreMeaning: "thought, reflection, contemplation",
    semanticField: "Knowledge & Logic",
    derivatives: [
      { lemma: "فكر", voweled: "فِكْرٌ", pattern: "فِعْل", pos: "noun", gloss: "thought, reflection" },
      { lemma: "تفكير", voweled: "تَفْكِيرٌ", pattern: "تَفْعِيل", pos: "noun", gloss: "thinking", form: "Form II" },
    ],
  },
  {
    root: "نظر",
    coreMeaning: "looking, rational inquiry, speculation, theory",
    semanticField: "Knowledge & Logic",
    classicalNote: "In classical theology and philosophy, naẓar means disciplined rational reflection leading to knowledge.",
    derivatives: [
      { lemma: "نظر", voweled: "نَظَرٌ", pattern: "فَعَل", pos: "noun", gloss: "gaze, rational inquiry, view" },
      { lemma: "نظرية", voweled: "نَظَرِيَّةٌ", pattern: "فَعَلِيَّة", pos: "noun", gloss: "theory" },
    ],
  },
  {
    root: "جمع",
    coreMeaning: "to gather, unite, collect; plural",
    semanticField: "Grammar & Structure",
    derivatives: [
      { lemma: "جمع", voweled: "جَمْعٌ", pattern: "فَعْل", pos: "noun", gloss: "gathering, plural" },
      { lemma: "مجموع", voweled: "مَجْمُوعٌ", pattern: "مَفْعُول", pos: "noun", gloss: "sum, collection" },
    ],
  },
  {
    root: "فرق",
    coreMeaning: "to separate, distinguish, differentiate",
    semanticField: "Knowledge & Logic",
    derivatives: [
      { lemma: "فرق", voweled: "فَرْقٌ", pattern: "فَعْل", pos: "noun", gloss: "difference, distinction" },
      { lemma: "مفرق", voweled: "مُفَرِّقٌ", pattern: "مُفَعِّل", pos: "noun", gloss: "distinguishing", form: "Form II" },
    ],
  },
  {
    root: "حد",
    coreMeaning: "boundary, limit, logical definition",
    semanticField: "Knowledge & Logic",
    classicalNote: "In classical manṭiq, ḥadd means an essential definition (genus + differentia).",
    derivatives: [
      { lemma: "حد", voweled: "حَدٌّ", pattern: "فَعْل", pos: "noun", gloss: "limit, boundary, definition" },
      { lemma: "حدود", voweled: "حُدُودٌ", pattern: "فُعُول", pos: "noun", gloss: "limits, boundaries" },
    ],
  },
  {
    root: "صحب",
    coreMeaning: "companionship, accompaniment, owner",
    semanticField: "Classical Prose (Adab)",
    derivatives: [
      { lemma: "صاحب", voweled: "صَاحِبٌ", pattern: "فَاعِل", pos: "noun", gloss: "companion, owner, author" },
      { lemma: "صحبة", voweled: "صُحْبَةٌ", pattern: "فُعْلَة", pos: "noun", gloss: "companionship" },
    ],
  },
  {
    root: "رأي",
    coreMeaning: "to see, behold, hold an opinion",
    semanticField: "Knowledge & Logic",
    derivatives: [
      { lemma: "رأي", voweled: "رَأْيٌ", pattern: "فَعْل", pos: "noun", gloss: "opinion, view, judgment" },
      { lemma: "رأى", voweled: "رَأَى", pattern: "فَعَلَ", pos: "verb", gloss: "to see, deem", form: "Form I" },
    ],
  },
  {
    root: "جري",
    coreMeaning: "to flow, run, occur, take place",
    semanticField: "Classical Prose (Adab)",
    derivatives: [
      { lemma: "جرى", voweled: "جَرَى", pattern: "فَعَلَ", pos: "verb", gloss: "to flow, happen", form: "Form I" },
      { lemma: "مجرى", voweled: "مَجْرًى", pattern: "مَفْعَل", pos: "noun", gloss: "course, stream" },
    ],
  },
  {
    root: "ذهب",
    coreMeaning: "to go, depart, hold a doctrine (madhhab); gold",
    semanticField: "Philosophy & Logic",
    derivatives: [
      { lemma: "ذهب", voweled: "ذَهَبَ", pattern: "فَعَلَ", pos: "verb", gloss: "to go, hold the view", form: "Form I" },
      { lemma: "مذهب", voweled: "مَذْهَبٌ", pattern: "مَفْعَل", pos: "noun", gloss: "school of thought, doctrine" },
    ],
  },
  {
    root: "طلب",
    coreMeaning: "to seek, ask for, pursue",
    semanticField: "Character & Ethics",
    derivatives: [
      { lemma: "طلب", voweled: "طَلَبَ", pattern: "فَعَلَ", pos: "verb", gloss: "to seek, request", form: "Form I" },
      { lemma: "طالب", voweled: "طَالِبٌ", pattern: "فَاعِل", pos: "noun", gloss: "seeker, student" },
      { lemma: "مطلوب", voweled: "مَطْلُوبٌ", pattern: "مَفْعُول", pos: "noun", gloss: "sought, required" },
    ],
  },
  {
    root: "صبر",
    coreMeaning: "patience, steadfast endurance, restraint",
    semanticField: "Character & Ethics",
    derivatives: [
      { lemma: "صبر", voweled: "صَبْرٌ", pattern: "فَعْل", pos: "noun", gloss: "patience, fortitude" },
      { lemma: "صابر", voweled: "صَابِرٌ", pattern: "فَاعِل", pos: "noun", gloss: "patient, enduring" },
    ],
  },
  {
    root: "عدل",
    coreMeaning: "justice, balance, equity",
    semanticField: "Philosophy & Ethics",
    derivatives: [
      { lemma: "عدل", voweled: "عَدْلٌ", pattern: "فَعْل", pos: "noun", gloss: "justice, balance" },
      { lemma: "عادل", voweled: "عَادِلٌ", pattern: "فَاعِل", pos: "noun", gloss: "just, equitable" },
    ],
  },
  {
    root: "ظلم",
    coreMeaning: "darkness; injustice, misplacing something",
    semanticField: "Philosophy & Ethics",
    derivatives: [
      { lemma: "ظلم", voweled: "ظُلْمٌ", pattern: "فُعْل", pos: "noun", gloss: "injustice, oppression" },
      { lemma: "ظلام", voweled: "ظَلَامٌ", pattern: "فَعَال", pos: "noun", gloss: "darkness" },
    ],
  },
  {
    root: "نور",
    coreMeaning: "light, illumination",
    semanticField: "Poetry & Aesthetics",
    derivatives: [
      { lemma: "نور", voweled: "نُورٌ", pattern: "فُعْل", pos: "noun", gloss: "light, illumination" },
      { lemma: "منير", voweled: "مُنِيرٌ", pattern: "مُفْعِل", pos: "noun", gloss: "luminous, enlightening", form: "Form IV" },
    ],
  },
  {
    root: "زمن",
    coreMeaning: "time, era, duration",
    semanticField: "Philosophy & Ethics",
    derivatives: [
      { lemma: "زمان", voweled: "زَمَانٌ", pattern: "فَعَال", pos: "noun", gloss: "time, age" },
      { lemma: "زمن", voweled: "زَمَنٌ", pattern: "فَعَل", pos: "noun", gloss: "time, epoch" },
    ],
  },
  {
    root: "عمل",
    coreMeaning: "action, deed, work, syntactic governance",
    semanticField: "Grammar & Structure",
    classicalNote: "In Arabic syntax (naḥw), an ʿāmil is the governing word (like a preposition or verb) that causes iʿrāb in the governed word.",
    derivatives: [
      { lemma: "عمل", voweled: "عَمَلٌ", pattern: "فَعَل", pos: "noun", gloss: "work, action, deed" },
      { lemma: "عامل", voweled: "عَامِلٌ", pattern: "فَاعِل", pos: "noun", gloss: "agent, syntactic governor" },
    ],
  },
  {
    root: "أهل",
    coreMeaning: "people of, family, worthy ones",
    semanticField: "Character & Ethics",
    derivatives: [
      { lemma: "أهل", voweled: "أَهْلٌ", pattern: "فَعْل", pos: "noun", gloss: "people, folk, worthy possessors" },
    ],
  },
];

// Merge core + extended classical roots without duplicates (enriched metadata preserved)
const mergedMap = new Map<string, LexiconRoot>();
for (const entry of [...CORE_CLASSICAL_LEXICON, ...EXTRA_CLASSICAL_LEXICON]) {
  const key = compactRoot(entry.root);
  const existing = mergedMap.get(key);
  if (!existing) {
    mergedMap.set(key, entry);
  } else {
    mergedMap.set(key, {
      ...existing,
      classicalNote: existing.classicalNote || entry.classicalNote,
      furuqNote: existing.furuqNote || entry.furuqNote,
      dialectBridge: existing.dialectBridge || entry.dialectBridge,
      urduCognates: existing.urduCognates || entry.urduCognates,
      derivatives: [
        ...existing.derivatives,
        ...entry.derivatives.filter(
          (ed) => !existing.derivatives.some((xd) => xd.lemma === ed.lemma && xd.voweled === ed.voweled)
        ),
      ],
    });
  }
}

export const CLASSICAL_LEXICON: LexiconRoot[] = Array.from(mergedMap.values());

// Build fast lookup indices
const ROOT_MAP = new Map<string, LexiconRoot>();
const LEMMA_MAP = new Map<string, { rootEntry: LexiconRoot; derivative: LexiconRoot["derivatives"][number] }>();

for (const entry of CLASSICAL_LEXICON) {
  ROOT_MAP.set(compactRoot(entry.root), entry);
  for (const d of entry.derivatives) {
    LEMMA_MAP.set(lightNormalize(d.lemma), { rootEntry: entry, derivative: d });
  }
}

export function lookupLexiconByRoot(root: string | null | undefined): LexiconRoot | null {
  const key = compactRoot(root);
  if (!key) return null;
  return ROOT_MAP.get(key) || null;
}

export function lookupLexiconByWord(word: string): {
  rootEntry: LexiconRoot;
  derivative: LexiconRoot["derivatives"][number];
} | null {
  const key = lightNormalize(word);
  return LEMMA_MAP.get(key) || null;
}

export function searchLexicon(query: string): LexiconRoot[] {
  const q = lightNormalize(query).replace(/\s+/g, "").toLowerCase();
  const qRaw = query.trim().toLowerCase();
  if (!q) return CLASSICAL_LEXICON;
  return CLASSICAL_LEXICON.filter((entry) => {
    const r = compactRoot(entry.root);
    if (r.includes(q)) return true;
    if (entry.coreMeaning.toLowerCase().includes(qRaw)) return true;
    if (entry.semanticField.toLowerCase().includes(qRaw)) return true;
    if (entry.urduCognates?.toLowerCase().includes(qRaw)) return true;
    if (entry.furuqNote?.toLowerCase().includes(qRaw)) return true;
    return entry.derivatives.some(
      (d) =>
        lightNormalize(d.lemma).includes(q) ||
        d.gloss.toLowerCase().includes(qRaw)
    );
  });
}
