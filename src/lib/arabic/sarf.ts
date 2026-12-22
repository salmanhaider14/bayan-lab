/**
 * Deterministic Arabic Verb Form I–X (أوزان الفعل) Morphology Matrix Generator.
 * Produces clean paradigms for any triliteral root (ف-ع-ل) with honest
 * root-class diagnostics (sound, hollow, defective, assimilated, doubled, hamzated).
 */

import { compactRoot } from "./normalize";

export type RootClass =
  | "sound"
  | "assimilated"
  | "hollow"
  | "defective"
  | "doubled"
  | "hamzated"
  | "quadriliteral";

export interface SarfFormRow {
  form: string;
  roman: string;
  babAr: string;
  semanticRole: string;
  exampleHint: string;
  madi: string;
  mudari: string;
  amr: string;
  masdar: string;
  ismFail: string;
  ismMaful: string;
  isNoteableWeak?: boolean;
}

export interface SarfMatrixResult {
  root: string;
  radicals: string[];
  rootClass: RootClass[];
  classSummary: string;
  warnings: string[];
  forms: SarfFormRow[];
}

const WEAK_LETTERS = new Set(["و", "ي", "ا", "ى"]);
const HAMZA_LETTERS = new Set(["ء", "أ", "إ", "ؤ", "ئ", "آ"]);

export function classifyRoot(rawRoot: string): {
  radicals: string[];
  classes: RootClass[];
  summary: string;
  warnings: string[];
} {
  const clean = compactRoot(rawRoot);
  const radicals = Array.from(clean);
  const classes: RootClass[] = [];
  const warnings: string[] = [];

  if (radicals.length === 4) {
    classes.push("quadriliteral");
    return {
      radicals,
      classes,
      summary: "Quadriliteral root (رُبَاعِيّ) — follows فَعْلَلَ / تَفَعْلَلَ patterns.",
      warnings: ["Showing closest triliteral template guide; quadriliteral verbs use فَعْلَلَ (Form Iq) and تَفَعْلَلَ (Form IIq)."],
    };
  }

  if (radicals.length !== 3) {
    return {
      radicals,
      classes: ["sound"],
      summary: "Enter exactly 3 Arabic root letters (e.g. ك ت ب).",
      warnings: ["Incomplete root — enter 3 letters for an accurate Form I–X matrix."],
    };
  }

  const [f, a, l] = radicals;
  if (f === "و" || f === "ي") {
    classes.push("assimilated");
    warnings.push("Assimilated root (مِثَال): initial و often drops in Form I muḍāriʿ (e.g. وَجَدَ → يَجِدُ) and assimilates into ت in Form VIII (اِتَّـ).");
  }
  if (WEAK_LETTERS.has(a)) {
    classes.push("hollow");
    warnings.push("Hollow root (أَجْوَف): medial weak letter shifts to ا in Form I/IV/VII/VIII/X māḍī (e.g. قَالَ، أَقَامَ، اِسْتَقَامَ). Forms II/III/V/VI remain sound.");
  }
  if (WEAK_LETTERS.has(l)) {
    classes.push("defective");
    warnings.push("Defective root (نَاقِص): final weak letter shortens/drops in jussive, command, and defective nouns (e.g. مَعْنًى، قَاضٍ).");
  }
  if (a === l) {
    classes.push("doubled");
    warnings.push("Doubled root (مُضَعَّف): identical 2nd & 3rd radicals merge with shadda in uninflected forms (e.g. حَقَّ، اِسْتَحَقَّ).");
  }
  if (HAMZA_LETTERS.has(f) || HAMZA_LETTERS.has(a) || HAMZA_LETTERS.has(l)) {
    classes.push("hamzated");
    warnings.push("Hamzated root (مَهْمُوز): hamza seat shifts by neighboring vowel (أ / إ / ؤ / ئ) according to classical orthography (imlāʾ).");
  }

  if (classes.length === 0) {
    classes.push("sound");
  }

  const labels: Record<RootClass, string> = {
    sound: "Sound (سَالِم) — every radical stays intact across Forms I–X.",
    assimilated: "Assimilated (مِثَال)",
    hollow: "Hollow (أَجْوَف)",
    defective: "Defective (نَاقِص)",
    doubled: "Doubled (مُضَعَّف)",
    hamzated: "Hamzated (مَهْمُوز)",
    quadriliteral: "Quadriliteral (رُبَاعِيّ)",
  };

  return {
    radicals,
    classes,
    summary: classes.map((c) => labels[c]).join(" · "),
    warnings,
  };
}

export function generateSarfMatrix(rawRoot: string): SarfMatrixResult {
  const clean = compactRoot(rawRoot);
  const { radicals, classes, summary, warnings } = classifyRoot(clean);
  const [f = "ف", a = "ع", l = "ل"] = radicals;
  const isWeakOrDoubled = classes.some((c) => c !== "sound");
  const isHollow = classes.includes("hollow");

  // Clean orthography tweak for initial alif/hamza
  const cleanF = f === "ا" ? "أ" : f;

  const forms: SarfFormRow[] = [
    {
      form: "Form I",
      roman: "I",
      babAr: "فَعَلَ / يَفْعُلُ",
      semanticRole: "Base lexical root meaning (varies by bāb vowel).",
      exampleHint: "كَتَبَ (to write), عَرَفَ (to know)",
      madi: `${cleanF}َ${a}َ${l}َ`,
      mudari: `يَ${f}ْ${a}ُ${l}ُ`,
      amr: `اُ${f}ْ${a}ُ${l}ْ`,
      masdar: `${cleanF}َ${a}ْ${l}ٌ`,
      ismFail: `${cleanF}َا${a}ِ${l}ٌ`,
      ismMaful: `مَ${f}ْ${a}ُو${l}ٌ`,
      isNoteableWeak: isWeakOrDoubled,
    },
    {
      form: "Form II",
      roman: "II",
      babAr: "فَعَّلَ / يُفَعِّلُ",
      semanticRole: "Causative or intensive ('make someone do' / 'do thoroughly').",
      exampleHint: "عَلَّمَ (to teach), عَرَّفَ (to define)",
      madi: `${cleanF}َ${a}َّ${l}َ`,
      mudari: `يُ${f}َ${a}ِّ${l}ُ`,
      amr: `${cleanF}َ${a}ِّ${l}ْ`,
      masdar: `تَ${f}ْ${a}ِي${l}ٌ`,
      ismFail: `مُ${f}َ${a}ِّ${l}ٌ`,
      ismMaful: `مُ${f}َ${a}َّ${l}ٌ`,
    },
    {
      form: "Form III",
      roman: "III",
      babAr: "فَاعَلَ / يُفَاعِلُ",
      semanticRole: "Associative / directed action toward another party.",
      exampleHint: "كَاتَبَ (to correspond), غَادَرَ (to depart)",
      madi: `${cleanF}َا${a}َ${l}َ`,
      mudari: `يُ${f}َا${a}ِ${l}ُ`,
      amr: `${cleanF}َا${a}ِ${l}ْ`,
      masdar: `مُ${f}َا${a}َ${l}َةٌ`,
      ismFail: `مُ${f}َا${a}ِ${l}ٌ`,
      ismMaful: `مُ${f}َا${a}َ${l}ٌ`,
    },
    {
      form: "Form IV",
      roman: "IV",
      babAr: "أَفْعَلَ / يُفْعِلُ",
      semanticRole: "Causative / transitive shift ('bring about, render').",
      exampleHint: "أَدْرَكَ (to apprehend), أَعْلَمَ (to inform)",
      madi: `أَ${f}ْ${a}َ${l}َ`,
      mudari: `يُ${f}ْ${a}ِ${l}ُ`,
      amr: `أَ${f}ْ${a}ِ${l}ْ`,
      masdar: isHollow ? `إِ${f}َا${l}َةٌ` : `إِ${f}ْ${a}َا${l}ٌ`,
      ismFail: `مُ${f}ْ${a}ِ${l}ٌ`,
      ismMaful: `مُ${f}ْ${a}َ${l}ٌ`,
      isNoteableWeak: isWeakOrDoubled,
    },
    {
      form: "Form V",
      roman: "V",
      babAr: "تَفَعَّلَ / يَتَفَعَّلُ",
      semanticRole: "Reflexive of Form II — gradual or deliberate inward process.",
      exampleHint: "تَعَلَّمَ (to learn), تَوَهَّمَ (to imagine)",
      madi: `تَ${f}َ${a}َّ${l}َ`,
      mudari: `يَتَ${f}َ${a}َّ${l}ُ`,
      amr: `تَ${f}َ${a}َّ${l}ْ`,
      masdar: `تَ${f}َ${a}ُّ${l}ٌ`,
      ismFail: `مُتَ${f}َ${a}ِّ${l}ٌ`,
      ismMaful: `مُتَ${f}َ${a}َّ${l}ٌ`,
    },
    {
      form: "Form VI",
      roman: "VI",
      babAr: "تَفَاعَلَ / يَتَفَاعَلُ",
      semanticRole: "Mutual / reciprocal action between multiple parties.",
      exampleHint: "تَعَاوَنَ (to cooperate), تَفَاهَمَ (to reach understanding)",
      madi: `تَ${f}َا${a}َ${l}َ`,
      mudari: `يَتَ${f}َا${a}َ${l}ُ`,
      amr: `تَ${f}َا${a}َ${l}ْ`,
      masdar: `تَ${f}َا${a}ُ${l}ٌ`,
      ismFail: `مُتَ${f}َا${a}ِ${l}ٌ`,
      ismMaful: `مُتَ${f}َا${a}َ${l}ٌ`,
    },
    {
      form: "Form VII",
      roman: "VII",
      babAr: "اِنْفَعَلَ / يَنْفَعِلُ",
      semanticRole: "Passive / inchoative / reflexive result (intransitive).",
      exampleHint: "اِنْكَشَفَ (to be uncovered), اِنْقَلَبَ (to be inverted)",
      madi: `اِنْ${f}َ${a}َ${l}َ`,
      mudari: `يَنْ${f}َ${a}ِ${l}ُ`,
      amr: `اِنْ${f}َ${a}ِ${l}ْ`,
      masdar: `اِنْ${f}ِ${a}َا${l}ٌ`,
      ismFail: `مُنْ${f}َ${a}ِ${l}ٌ`,
      ismMaful: "— (intransitive)",
      isNoteableWeak: isWeakOrDoubled,
    },
    {
      form: "Form VIII",
      roman: "VIII",
      babAr: "اِفْتَعَلَ / يَفْتَعِلُ",
      semanticRole: "Reflexive or deliberate personal undertaking.",
      exampleHint: "اِجْتَمَعَ (to gather), اِخْتَارَ (to choose)",
      madi: `اِ${f}ْتَ${a}َ${l}َ`,
      mudari: `يَ${f}ْتَ${a}ِ${l}ُ`,
      amr: `اِ${f}ْتَ${a}ِ${l}ْ`,
      masdar: `اِ${f}ْتِ${a}َا${l}ٌ`,
      ismFail: `مُ${f}ْتَ${a}ِ${l}ٌ`,
      ismMaful: `مُ${f}ْتَ${a}َ${l}ٌ`,
      isNoteableWeak: isWeakOrDoubled,
    },
    {
      form: "Form IX",
      roman: "IX",
      babAr: "اِفْعَلَّ / يَفْعَلُّ",
      semanticRole: "Colors, vivid qualities, or physical defects (rare).",
      exampleHint: "اِحْمَرَّ (to redden), اِسْوَدَّ (to blacken)",
      madi: `اِ${f}ْ${a}َ${l}َّ`,
      mudari: `يَ${f}ْ${a}َ${l}ُّ`,
      amr: `اِ${f}ْ${a}َ${l}َّ`,
      masdar: `اِ${f}ْ${a}ِ${l}َا${l}ٌ`,
      ismFail: `مُ${f}ْ${a}َ${l}ٌّ`,
      ismMaful: "— (intransitive)",
      isNoteableWeak: true,
    },
    {
      form: "Form X",
      roman: "X",
      babAr: "اِسْتَفْعَلَ / يَسْتَفْعِلُ",
      semanticRole: "Seeking, requesting, extracting, or deeming something to be.",
      exampleHint: "اِسْتَنْبَطَ (to deduce), اِسْتَدَلَّ (to infer)",
      madi: `اِسْتَ${f}ْ${a}َ${l}َ`,
      mudari: `يَسْتَ${f}ْ${a}ِ${l}ُ`,
      amr: `اِسْتَ${f}ْ${a}ِ${l}ْ`,
      masdar: isHollow ? `اِسْتِ${f}َا${l}َةٌ` : `اِسْتِ${f}ْ${a}َا${l}ٌ`,
      ismFail: `مُسْتَ${f}ْ${a}ِ${l}ٌ`,
      ismMaful: `مُسْتَ${f}ْ${a}َ${l}ٌ`,
      isNoteableWeak: isWeakOrDoubled,
    },
  ];

  return {
    root: clean,
    radicals,
    rootClass: classes,
    classSummary: summary,
    warnings,
    forms,
  };
}
