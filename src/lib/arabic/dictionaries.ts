/**
 * Deep-link builders for respected public Arabic dictionaries & lexicons.
 * Uses verified URL structures without scraping or bypassing access controls.
 */

import { arabicToBuckwalter } from "./buckwalter";
import { compactRoot, stripTashkil } from "./normalize";

export interface DictionaryLink {
  id: string;
  name: string;
  arabicName: string;
  subtitle: string;
  url: string;
  queryUsed: string;
  kind: "root" | "word" | "portal";
}

export function buildDictionaryLinks(params: {
  word: string;
  lemma?: string | null;
  root?: string | null;
}): DictionaryLink[] {
  const cleanWord = stripTashkil(params.lemma || params.word).trim();
  const cleanRoot = compactRoot(params.root);
  const encWord = encodeURIComponent(cleanWord);
  const encRoot = encodeURIComponent(cleanRoot || cleanWord);
  const bwRoot = cleanRoot ? encodeURIComponent(arabicToBuckwalter(cleanRoot)) : "";

  const links: DictionaryLink[] = [];

  if (cleanRoot) {
    // Verified via Wikidata Property P13761 formatter URL: https://www.dohadictionary.org/root/$1
    links.push({
      id: "doha",
      name: "Doha Historical",
      arabicName: "معجم الدوحة التاريخي",
      subtitle: "Historical usage & semantic evolution by root",
      url: `https://www.dohadictionary.org/root/${encRoot}`,
      queryUsed: cleanRoot,
      kind: "root",
    });

    // Verified open classical lexicon & Semitic cognates portal (Ibn Faris, Lisan, Lane, Raghib)
    links.push({
      id: "al-nuqta",
      name: "al-nuqta Lexicon",
      arabicName: "معاجم التراث + اللغات السامية",
      subtitle: "Ibn Fāris, Lisān al-ʿArab, Lane & Semitic cognates",
      url: `https://al-nuqta.com/dictionary/${bwRoot}`,
      queryUsed: cleanRoot,
      kind: "root",
    });
  }

  // Verified Almaany URL structures (ar-en, ar-ar, ar-ur)
  links.push({
    id: "almaany-en",
    name: "Almaany (AR→EN)",
    arabicName: "المعاني إنجليزي",
    subtitle: "Contextual meanings & idioms",
    url: `https://www.almaany.com/en/dict/ar-en/${encWord}/`,
    queryUsed: cleanWord,
    kind: "word",
  });

  links.push({
    id: "almaany-ar",
    name: "Almaany (AR→AR)",
    arabicName: "المعاني عربي",
    subtitle: "Al-Wasīt, Lisān al-ʿArab & Al-Ghanī",
    url: `https://www.almaany.com/ar/dict/ar-ar/${encWord}/`,
    queryUsed: cleanWord,
    kind: "word",
  });

  links.push({
    id: "almaany-ur",
    name: "Almaany (AR→UR)",
    arabicName: "المعاني أردو",
    subtitle: "Arabic to Urdu meanings",
    url: `https://www.almaany.com/ur/dict/ar-ur/${encWord}/`,
    queryUsed: cleanWord,
    kind: "word",
  });

  links.push({
    id: "hans-wehr",
    name: "Hans Wehr Online",
    arabicName: "هانز فير (حديث)",
    subtitle: "Fast root-based Hans Wehr web reader",
    url: "https://hanswehr.app/",
    queryUsed: cleanRoot || cleanWord,
    kind: "portal",
  });

  links.push({
    id: "asd",
    name: "Arabic Student's Dict.",
    arabicName: "قاموس الطالب (هانز فير)",
    subtitle: "Searchable Hans Wehr root explorer",
    url: "https://www.arabicstudentsdictionary.com/",
    queryUsed: cleanRoot || cleanWord,
    kind: "portal",
  });

  links.push({
    id: "ejtaal",
    name: "Ejtaal Mawrid",
    arabicName: "قارئ المورد",
    subtitle: "Lane's Lexicon, Hans Wehr & Lisān al-ʿArab",
    url: "https://ejtaal.net/aa/",
    queryUsed: cleanRoot || cleanWord,
    kind: "portal",
  });

  links.push({
    id: "sharjah",
    name: "Sharjah Historical",
    arabicName: "المعجم التاريخي بالشارقة",
    subtitle: "Union of Arab Language Academies corpus",
    url: "https://www.almojam.org/",
    queryUsed: cleanRoot || cleanWord,
    kind: "portal",
  });

  links.push({
    id: "wiktionary",
    name: "Wiktionary",
    arabicName: "ويكاموس",
    subtitle: "Etymology, roots & inflection tables",
    url: `https://en.wiktionary.org/wiki/${encWord}#Arabic`,
    queryUsed: cleanWord,
    kind: "word",
  });

  return links;
}
