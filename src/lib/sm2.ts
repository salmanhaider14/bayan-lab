/**
 * Pure SM-2 spaced-repetition scheduler, contextual card builder,
 * and Anki-compatible CSV exporter.
 */

import { ReviewCard, ReviewCardType, TokenAnalysis } from "./schemas";
import { formatRootSpaced } from "./arabic/normalize";

export type Sm2Rating = 1 | 2 | 3 | 4; // 1=Again, 2=Hard, 3=Good, 4=Easy

export function applySm2Review(
  card: ReviewCard,
  rating: Sm2Rating,
  now: Date = new Date()
): ReviewCard {
  const quality = rating === 1 ? 1 : rating === 2 ? 3 : rating === 3 ? 4 : 5;

  let ease = card.ease;
  let repetitions = card.repetitions;
  let intervalDays = card.intervalDays;

  if (quality < 3) {
    repetitions = 0;
    intervalDays = 1;
    ease = Math.max(1.3, ease - 0.2);
  } else {
    if (repetitions === 0) {
      intervalDays = rating === 4 ? 4 : rating === 3 ? 1 : 1;
    } else if (repetitions === 1) {
      intervalDays = rating === 4 ? 10 : rating === 3 ? 6 : 3;
    } else {
      const bonus = rating === 4 ? 1.3 : rating === 2 ? 0.85 : 1.0;
      intervalDays = Math.max(1, Math.round(intervalDays * ease * bonus));
    }
    repetitions += 1;
    ease = Math.max(
      1.3,
      Number((ease + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))).toFixed(2))
    );
  }

  const dueDate = new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000);

  return {
    ...card,
    ease,
    repetitions,
    intervalDays,
    dueAt: dueDate.toISOString(),
    lastReviewedAt: now.toISOString(),
  };
}

export function previewIntervalLabel(card: ReviewCard, rating: Sm2Rating): string {
  const next = applySm2Review(card, rating);
  if (next.intervalDays === 1) return "1d";
  if (next.intervalDays < 30) return `${next.intervalDays}d`;
  const months = Math.round((next.intervalDays / 30) * 10) / 10;
  return `${months}mo`;
}

export function buildCardFromToken(params: {
  token: TokenAnalysis;
  contextLine: string;
  passageTitle: string;
  cardType: ReviewCardType;
}): ReviewCard {
  const { token, contextLine, passageTitle, cardType } = params;
  const spacedRoot = formatRootSpaced(token.root);

  let prompt = `What does "${token.voweled}" mean in this context?`;
  let answer = token.gloss;
  let detail = [
    spacedRoot ? `Root: ${spacedRoot}` : null,
    token.pattern ? `Pattern: ${token.pattern}` : null,
    token.irabRoleEn ? `Iʿrāb: ${token.irabRoleEn}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  if (cardType === "root" && token.root) {
    prompt = `Identify the root (جَذْر) of: ${token.voweled}`;
    answer = `${spacedRoot}${token.rootMeaning ? ` — ${token.rootMeaning}` : ""}`;
    detail = token.pattern ? `Pattern: ${token.pattern} · Gloss: ${token.gloss}` : `Gloss: ${token.gloss}`;
  } else if (cardType === "irab") {
    prompt = `What is the grammatical role (إِعْرَاب) of ${token.voweled} in this line?`;
    answer = `${token.irabRoleAr} (${token.irabRoleEn})`;
    detail = token.explanation;
  } else if (cardType === "pattern" && token.pattern) {
    prompt = `Name the morphological pattern (وَزْن) of ${token.voweled}`;
    answer = `${token.pattern}${token.verbForm ? ` (${token.verbForm})` : ""}`;
    detail = token.verbFormNuance || `Root: ${spacedRoot} · Gloss: ${token.gloss}`;
  }

  return {
    id: `card-${cardType}-${token.surface}-${token.root || "nr"}-${contextLine.length}`,
    cardType,
    arabicTarget: token.voweled,
    contextLine,
    prompt,
    answer,
    detail,
    root: token.root,
    passageTitle,
    ease: 2.5,
    intervalDays: 0,
    repetitions: 0,
    dueAt: new Date().toISOString(),
  };
}

export function getStarterReviewCards(): ReviewCard[] {
  const now = new Date().toISOString();
  return [
    {
      id: "starter-irab-mutaraddam",
      cardType: "irab",
      arabicTarget: "مُتَرَدَّمِ",
      contextLine: "هَلْ غَادَرَ الشُّعَرَاءُ مِنْ مُتَرَدَّمِ",
      prompt: "Why does مُتَرَدَّمِ end in a kasra even though it is the direct object of غَادَرَ?",
      answer: "مَجْرُورٌ لَفْظًا مَنْصُوبٌ مَحَلًّا (genitive in form, accusative in slot)",
      detail: "Preceded by emphatic redundant مِنْ (ḥarf jarr zāʾid) after interrogation (هَلْ).",
      root: "ردم",
      passageTitle: "ʿAntara — Muʿallaqa",
      ease: 2.5,
      intervalDays: 0,
      repetitions: 0,
      dueAt: now,
    },
    {
      id: "starter-root-azaim",
      cardType: "root",
      arabicTarget: "الْعَزَائِمُ",
      contextLine: "عَلَى قَدْرِ أَهْلِ الْعَزْمِ تَأْتِي الْعَزَائِمُ",
      prompt: "Identify the triliteral root (جَذْر) of الْعَزَائِمُ",
      answer: "ع ز م — firm resolve, decisive determination",
      detail: "Broken plural pattern فَعَائِل of عَزِيمَة; pairs directly with الْعَزْمِ.",
      root: "عزم",
      passageTitle: "Al-Mutanabbī — Ode to Sayf al-Dawla",
      ease: 2.5,
      intervalDays: 0,
      repetitions: 0,
      dueAt: now,
    },
    {
      id: "starter-irab-shan",
      cardType: "irab",
      arabicTarget: "الشَّأْنُ",
      contextLine: "وَإِنَّمَا الشَّأْنُ فِي إِقَامَةِ الْوَزْنِ",
      prompt: "Why is الشَّأْنُ nominative (مَرْفُوع) despite following إِنَّ?",
      answer: "مَا الكافّة neutralizes إِنَّ's accusative governance",
      detail: "إِنَّمَا turns into an exclusivity/restriction particle (adāt ḥaṣr), leaving الشَّأْنُ as ordinary mubtadaʾ.",
      root: "شأن",
      passageTitle: "Al-Jāḥiẓ — Kitāb al-Ḥayawān",
      ease: 2.5,
      intervalDays: 0,
      repetitions: 0,
      dueAt: now,
    },
    {
      id: "starter-pattern-mudrik",
      cardType: "pattern",
      arabicTarget: "مُدْرِكٌ",
      contextLine: "وَكُلُّ نَاطِقٍ مُدْرِكٌ لِلْكُلِّيَّاتِ",
      prompt: "Name the pattern and verb form of مُدْرِكٌ",
      answer: "مُفْعِل — Form IV active participle (from أَدْرَكَ)",
      detail: "Root: د ر ك ('to reach/grasp'). Denotes 'one who apprehends'.",
      root: "درك",
      passageTitle: "Classical Manṭiq Syllogism",
      ease: 2.5,
      intervalDays: 0,
      repetitions: 0,
      dueAt: now,
    },
  ];
}

function escapeCsvCell(value: string): string {
  const safe = value.replace(/\r?\n/g, " ").replace(/"/g, '""');
  return `"${safe}"`;
}

/**
 * Exports review cards as a two-column tab/CSV Anki import file.
 */
export function exportCardsToAnkiCsv(cards: ReviewCard[]): string {
  const header = ["Front", "Back", "Tags"].join(",");
  const rows = cards.map((c) => {
    const front = `${c.prompt}\n\n${c.contextLine}`;
    const back = `${c.answer}\n\n${c.detail} (${c.passageTitle})`;
    const tags = `bayan-lab ${c.cardType}${c.root ? ` root:${c.root}` : ""}`;
    return [escapeCsvCell(front), escapeCsvCell(back), escapeCsvCell(tags)].join(",");
  });
  return [header, ...rows].join("\n");
}
