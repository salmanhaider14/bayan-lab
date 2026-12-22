/**
 * Reversible Arabic <-> Buckwalter ASCII transliteration.
 * Used by open Arabic corpus APIs such as al-nuqta.com/api/v1/roots/{root_bw}.
 */

import { stripTashkil } from "./normalize";

const ARABIC_TO_BW: Record<string, string> = {
  "\u0621": "'", // ء
  "\u0622": "|", // آ
  "\u0623": ">", // أ
  "\u0624": "&", // ؤ
  "\u0625": "<", // إ
  "\u0626": "}", // ئ
  "\u0627": "A", // ا
  "\u0628": "b", // ب
  "\u0629": "p", // ة
  "\u062A": "t", // ت
  "\u062B": "v", // ث
  "\u062C": "j", // ج
  "\u062D": "H", // ح
  "\u062E": "x", // خ
  "\u062F": "d", // د
  "\u0630": "*", // ذ
  "\u0631": "r", // ر
  "\u0632": "z", // ز
  "\u0633": "s", // س
  "\u0634": "$", // ش
  "\u0635": "S", // ص
  "\u0636": "D", // ض
  "\u0637": "T", // ط
  "\u0638": "Z", // ظ
  "\u0639": "E", // ع
  "\u063A": "g", // غ
  "\u0640": "_", // tatweel
  "\u0641": "f", // ف
  "\u0642": "q", // ق
  "\u0643": "k", // ك
  "\u0644": "l", // ل
  "\u0645": "m", // م
  "\u0646": "n", // ن
  "\u0647": "h", // ه
  "\u0648": "w", // و
  "\u0649": "Y", // ى
  "\u064A": "y", // ي
  "\u0671": "{", // ٱ
};

const BW_TO_ARABIC: Record<string, string> = Object.fromEntries(
  Object.entries(ARABIC_TO_BW).map(([ar, bw]) => [bw, ar])
);

export function arabicToBuckwalter(text: string): string {
  const clean = stripTashkil(text).replace(/[\s\-]/g, "");
  let out = "";
  for (const ch of clean) {
    out += ARABIC_TO_BW[ch] ?? ch;
  }
  return out;
}

export function buckwalterToArabic(bw: string): string {
  let out = "";
  for (const ch of bw) {
    out += BW_TO_ARABIC[ch] ?? ch;
  }
  return out;
}
