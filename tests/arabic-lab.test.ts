import test from "node:test";
import assert from "node:assert/strict";
import {
  compactRoot,
  formatRootSpaced,
  keepFinalCaseEnding,
  normalizeArabic,
  stableHash,
  stripTashkil,
  tokenizeArabicText,
} from "../src/lib/arabic/normalize";
import { analyzeMorphology, segmentClitics } from "../src/lib/arabic/patterns";
import { buildDictionaryLinks } from "../src/lib/arabic/dictionaries";
import { analyzeLocally, detectGenre } from "../src/lib/arabic/local-analyzer";
import { CURATED_PASSAGES, findCuratedPassageByText } from "../src/lib/curated/passages";
import { AnalysisResultSchema } from "../src/lib/schemas";
import { applySm2Review, exportCardsToAnkiCsv, getStarterReviewCards } from "../src/lib/sm2";

test("stripTashkil and normalizeArabic clean classical diacritics cleanly", () => {
  assert.equal(stripTashkil("الْعَزَائِمُ"), "العزائم");
  assert.equal(normalizeArabic("إِقَامَةِ"), "اقامه");
  assert.equal(normalizeArabic("عَلَى"), "علي");
  assert.equal(formatRootSpaced("كتب"), "ك ت ب");
  assert.equal(compactRoot("ك ت ب"), "كتب");
});

test("keepFinalCaseEnding isolates only the final i'rab mark", () => {
  const res = keepFinalCaseEnding("الْعَزَائِمُ");
  assert.equal(res.stem, "العزائم");
  assert.equal(res.ending, "ُ");

  const tanwin = keepFinalCaseEnding("كُفْؤًا");
  assert.equal(tanwin.stem, "كفؤ");
  assert.equal(tanwin.ending, "ًا");
});

test("tokenizeArabicText detects poetry hemistich separators", () => {
  const tokens = tokenizeArabicText("هل غادر الشعراء ... أم هل عرفت الدار");
  assert.ok(tokens.some((t) => t.isPoetrySeparator));
  assert.equal(tokens.filter((t) => !t.isPoetrySeparator).length, 7);
});

test("segmentClitics and analyzeMorphology recover roots and forms", () => {
  assert.deepEqual(segmentClitics("وبالبيان").prefix, "وبال");
  assert.equal(segmentClitics("وبالبيان").stem, "بيان");

  const formX = analyzeMorphology("الاستنباط");
  assert.equal(formX.candidateRoot, "نبط");
  assert.equal(formX.verbForm, "Form X");

  const participle = analyzeMorphology("الكاتب");
  assert.equal(participle.candidateRoot, "كتب");
  assert.equal(participle.pattern, "فَاعِل");
});

test("buildDictionaryLinks generates verified Doha P13761 and Almaany URLs", () => {
  const links = buildDictionaryLinks({ word: "الْكِتَابُ", lemma: "كِتَاب", root: "كتب" });
  const doha = links.find((l) => l.id === "doha");
  const almaanyEn = links.find((l) => l.id === "almaany-en");
  const almaanyAr = links.find((l) => l.id === "almaany-ar");
  const almaanyUr = links.find((l) => l.id === "almaany-ur");

  assert.equal(doha?.url, "https://www.dohadictionary.org/root/%D9%83%D8%AA%D8%A8");
  assert.equal(almaanyEn?.url, "https://www.almaany.com/en/dict/ar-en/%D9%83%D8%AA%D8%A7%D8%A8/");
  assert.ok(almaanyAr?.url.includes("/ar/dict/ar-ar/"));
  assert.ok(almaanyUr?.url.includes("/ur/dict/ar-ur/"));
});

test("all curated passages validate strictly against AnalysisResultSchema", () => {
  assert.ok(CURATED_PASSAGES.length >= 5);
  for (const passage of CURATED_PASSAGES) {
    const parsed = AnalysisResultSchema.safeParse(passage);
    assert.equal(parsed.success, true, `Failed schema for ${passage.id}`);
    assert.ok(passage.tokens.length > 5);
  }
  const matched = findCuratedPassageByText("هَلْ غَادَرَ الشُّعَرَاءُ مِنْ مُتَرَدَّمِ ... أَمْ هَلْ عَرَفْتَ الدَّارَ بَعْدَ تَوَهُّمِ");
  assert.equal(matched?.id, "curated-antara");
});

test("analyzeLocally handles arbitrary pasted text and propagates prepositional jarr", () => {
  const sample = "في الكتاب علم كثير ... ومن العقل بيان عظيم";
  assert.equal(detectGenre(sample), "poetry");
  const result = analyzeLocally(sample);
  assert.equal(result.engine, "local-morph");
  assert.equal(result.hash, stableHash(sample));
  assert.equal(result.tokens[0].pos, "particle");
  assert.equal(result.tokens[1].caseOrMood, "jarr"); // الكتاب after في
  assert.equal(result.tokens[1].root, "كتب");
  assert.equal(result.tokens[5].caseOrMood, "jarr"); // العقل after من
  assert.equal(result.tokens[5].root, "عقل");
});

test("SM-2 scheduler advances intervals and exports valid Anki CSV", () => {
  const starters = getStarterReviewCards();
  const base = starters[0];
  const r1 = applySm2Review(base, 3, new Date("2026-01-01T00:00:00Z"));
  assert.equal(r1.repetitions, 1);
  assert.equal(r1.intervalDays, 1);

  const r2 = applySm2Review(r1, 3, new Date("2026-01-02T00:00:00Z"));
  assert.equal(r2.repetitions, 2);
  assert.equal(r2.intervalDays, 6);

  const lapsed = applySm2Review(r2, 1, new Date("2026-01-08T00:00:00Z"));
  assert.equal(lapsed.repetitions, 0);
  assert.equal(lapsed.intervalDays, 1);

  const csv = exportCardsToAnkiCsv(starters);
  assert.ok(csv.startsWith("Front,Back,Tags\n"));
  assert.ok(csv.includes("bayan-lab"));
});
