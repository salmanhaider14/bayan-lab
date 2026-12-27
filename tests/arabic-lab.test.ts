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
import { arabicToBuckwalter, buckwalterToArabic } from "../src/lib/arabic/buckwalter";
import { analyzeMorphology, segmentClitics } from "../src/lib/arabic/patterns";
import { buildDictionaryLinks } from "../src/lib/arabic/dictionaries";
import { analyzeLocally, detectGenre } from "../src/lib/arabic/local-analyzer";
import { lookupParticle } from "../src/lib/arabic/particles";
import { CLASSICAL_LEXICON, searchLexicon } from "../src/lib/arabic/lexicon";
import { classifyRoot, generateSarfMatrix } from "../src/lib/arabic/sarf";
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

test("arabicToBuckwalter round-trips accurately for corpus APIs", () => {
  assert.equal(arabicToBuckwalter("كتب"), "ktb");
  assert.equal(arabicToBuckwalter("علم"), "Elm");
  assert.equal(arabicToBuckwalter("صبر"), "Sbr");
  assert.equal(buckwalterToArabic(arabicToBuckwalter("شعر")), "شعر");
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

test("generateSarfMatrix generates all 10 verb forms and diagnoses weak roots", () => {
  const sound = generateSarfMatrix("كتب");
  assert.equal(sound.forms.length, 10);
  assert.deepEqual(sound.rootClass, ["sound"]);
  assert.equal(sound.forms[0].madi, "كَتَبَ");
  assert.equal(sound.forms[8].masdar, "اِكْتِبَابٌ");
  assert.equal(sound.forms[9].form, "Form X");
  assert.equal(generateSarfMatrix("حمر").forms[8].masdar, "اِحْمِرَارٌ");

  const hollow = classifyRoot("قول");
  assert.ok(hollow.classes.includes("hollow"));
  assert.ok(hollow.warnings.length > 0);

  const defective = classifyRoot("عني");
  assert.ok(defective.classes.includes("defective"));

  const doubled = classifyRoot("دلل");
  assert.ok(doubled.classes.includes("doubled"));
});

test("expanded offline classical lexicon supports Urdu cognates and furuq search", () => {
  assert.ok(CLASSICAL_LEXICON.length >= 100, `Expected >=100 roots, got ${CLASSICAL_LEXICON.length}`);
  const urduMatch = searchLexicon("manzil");
  assert.ok(urduMatch.some((r) => r.root === "نزل"));

  const furuqMatch = searchLexicon("reverent awe");
  assert.ok(furuqMatch.some((r) => r.root === "خشى"));
});

test("buildDictionaryLinks generates verified Doha, al-nuqta, Almaany, and Hans Wehr URLs", () => {
  const links = buildDictionaryLinks({ word: "الْكِتَابُ", lemma: "كِتَاب", root: "كتب" });
  assert.equal(links.find((l) => l.id === "doha")?.url, "https://www.dohadictionary.org/root/%D9%83%D8%AA%D8%A8");
  assert.equal(links.find((l) => l.id === "al-nuqta")?.url, "https://al-nuqta.com/dictionary/ktb");
  assert.equal(links.find((l) => l.id === "almaany-en")?.url, "https://www.almaany.com/en/dict/ar-en/%D9%83%D8%AA%D8%A7%D8%A8/");
  assert.ok(links.find((l) => l.id === "hans-wehr"));
  assert.ok(links.find((l) => l.id === "almaany-ur"));
});

test("all 9 curated passages validate strictly against AnalysisResultSchema", () => {
  assert.equal(CURATED_PASSAGES.length, 9);
  for (const passage of CURATED_PASSAGES) {
    const parsed = AnalysisResultSchema.safeParse(passage);
    assert.equal(parsed.success, true, `Failed schema for ${passage.id}`);
    assert.ok(passage.tokens.length >= 9);
  }
  const matched = findCuratedPassageByText("هَلْ غَادَرَ الشُّعَرَاءُ مِنْ مُتَرَدَّمِ ... أَمْ هَلْ عَرَفْتَ الدَّارَ بَعْدَ تَوَهُّمِ");
  assert.equal(matched?.id, "curated-antara");
});

test("analyzeLocally handles لو كان لي قلبان with preposed khabar kāna and dual noun", () => {
  const result = analyzeLocally("لو كان لي قلبان عشت بواحد");
  assert.equal(result.tokens[0].surface, "لو");
  assert.equal(result.tokens[0].pos, "particle");
  assert.ok(result.tokens[0].irabRoleEn.toLowerCase().includes("conditional"));

  assert.equal(result.tokens[1].surface, "كان");
  assert.equal(result.tokens[1].pos, "verb");

  assert.equal(result.tokens[2].surface, "لي");
  assert.equal(result.tokens[2].voweled, "لِي");
  assert.equal(result.tokens[2].morphology.prefix, "ل");
  assert.equal(result.tokens[2].morphology.stem, "ي");
  assert.ok(result.tokens[2].irabRoleEn.includes("preposed khabar kāna"));

  assert.equal(result.tokens[3].surface, "قلبان");
  assert.equal(result.tokens[3].root, "قلب");
  assert.equal(result.tokens[3].caseOrMood, "raf");
  assert.ok(result.tokens[3].irabRoleAr.includes("مُثَنًّى"));
  assert.ok(result.tokens[3].irabRoleEn.toLowerCase().includes("delayed subject of kāna"));
  assert.equal(result.tokens[3].confidence, "high");
});

test("lookupParticle decomposes compound clitics and avoids false positives on content words", () => {
  assert.equal(lookupParticle("ولكنه")?.prefixPart, "ولكن");
  assert.equal(lookupParticle("ففيها")?.prefixPart, "ففي");
  assert.equal(lookupParticle("عليه")?.voweled, "عَلَيْهِ");
  assert.equal(lookupParticle("بها")?.prefixPart, "ب");
  assert.equal(lookupParticle("منا")?.voweled, "مِنَّا");
  assert.equal(lookupParticle("إنهم")?.category, "inna");
  assert.equal(lookupParticle("كانت")?.category, "kana");
  assert.equal(lookupParticle("لست")?.category, "kana");
  assert.equal(lookupParticle("إنا")?.voweled, "إِنَّا");
  assert.equal(lookupParticle("أنا")?.voweled, "أَنَا");
  assert.equal(lookupParticle("عنا")?.voweled, "عَنَّا");

  // Guard against false positives on normal verbs/nouns
  assert.equal(lookupParticle("كتب"), null);
  assert.equal(lookupParticle("لعب"), null);
  assert.equal(lookupParticle("علم"), null);
  assert.equal(lookupParticle("كتاب"), null);
  assert.equal(lookupParticle("بني"), null);
});

test("analyzeLocally handles arbitrary pasted text, preserves definite article, and propagates jarr", () => {
  const sample = "في الكتاب علم كثير ... ومن العقل بيان عظيم";
  assert.equal(detectGenre(sample), "poetry");
  const result = analyzeLocally(sample);
  assert.equal(result.engine, "local-morph");
  assert.equal(result.hash, stableHash(sample));
  assert.equal(result.tokens[0].pos, "particle");
  assert.equal(result.tokens[1].caseOrMood, "jarr");
  assert.equal(result.tokens[1].voweled, "الكتاب");
  assert.equal(result.tokens[1].root, "كتب");
  assert.equal(result.tokens[5].caseOrMood, "jarr");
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
