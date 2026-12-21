/**
 * Browser localStorage helpers for history, SM-2 review deck,
 * manual token parse overrides, and BYO API key settings.
 */

import { AnalysisResult, ReviewCard, TokenOverride, UserSettings } from "./schemas";
import { getStarterReviewCards } from "./sm2";

const KEYS = {
  history: "bayan-lab:history:v1",
  cards: "bayan-lab:cards:v1",
  overrides: "bayan-lab:overrides:v1",
  settings: "bayan-lab:settings:v1",
  theme: "bayan-lab:theme:v1",
} as const;

export const DEFAULT_SETTINGS: UserSettings = {
  preferredProvider: "auto",
  geminiApiKey: "",
  openaiApiKey: "",
  showPosColors: true,
  tashkilMode: "full",
};

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function loadHistory(): AnalysisResult[] {
  if (!canUseStorage()) return [];
  try {
    const raw = localStorage.getItem(KEYS.history);
    return raw ? (JSON.parse(raw) as AnalysisResult[]) : [];
  } catch {
    return [];
  }
}

export function saveToHistory(result: AnalysisResult): AnalysisResult[] {
  if (!canUseStorage()) return [result];
  const existing = loadHistory().filter((item) => item.hash !== result.hash);
  const next = [result, ...existing].slice(0, 25);
  try {
    localStorage.setItem(KEYS.history, JSON.stringify(next));
  } catch {
    // Ignore quota errors gracefully
  }
  return next;
}

export function deleteFromHistory(hash: string): AnalysisResult[] {
  if (!canUseStorage()) return [];
  const next = loadHistory().filter((item) => item.hash !== hash);
  try {
    localStorage.setItem(KEYS.history, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function loadReviewCards(): ReviewCard[] {
  if (!canUseStorage()) return getStarterReviewCards();
  try {
    const raw = localStorage.getItem(KEYS.cards);
    if (!raw) {
      const starters = getStarterReviewCards();
      localStorage.setItem(KEYS.cards, JSON.stringify(starters));
      return starters;
    }
    return JSON.parse(raw) as ReviewCard[];
  } catch {
    return getStarterReviewCards();
  }
}

export function saveReviewCards(cards: ReviewCard[]): void {
  if (!canUseStorage()) return;
  try {
    localStorage.setItem(KEYS.cards, JSON.stringify(cards));
  } catch {
    // ignore
  }
}

export function addReviewCard(card: ReviewCard): { cards: ReviewCard[]; added: boolean } {
  const existing = loadReviewCards();
  if (existing.some((c) => c.id === card.id)) {
    return { cards: existing, added: false };
  }
  const next = [card, ...existing];
  saveReviewCards(next);
  return { cards: next, added: true };
}

export function loadOverrides(): Record<string, TokenOverride> {
  if (!canUseStorage()) return {};
  try {
    const raw = localStorage.getItem(KEYS.overrides);
    return raw ? (JSON.parse(raw) as Record<string, TokenOverride>) : {};
  } catch {
    return {};
  }
}

export function saveTokenOverride(key: string, override: TokenOverride): Record<string, TokenOverride> {
  const current = loadOverrides();
  const next = { ...current, [key]: override };
  if (canUseStorage()) {
    try {
      localStorage.setItem(KEYS.overrides, JSON.stringify(next));
    } catch {
      // ignore
    }
  }
  return next;
}

export function loadSettings(): UserSettings {
  if (!canUseStorage()) return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(KEYS.settings);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<UserSettings>) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: UserSettings): void {
  if (!canUseStorage()) return;
  try {
    localStorage.setItem(KEYS.settings, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function loadTheme(): "light" | "dark" {
  if (!canUseStorage()) return "light";
  const saved = localStorage.getItem(KEYS.theme);
  if (saved === "light" || saved === "dark") return saved;
  return "light";
}

export function saveTheme(theme: "light" | "dark"): void {
  if (!canUseStorage()) return;
  localStorage.setItem(KEYS.theme, theme);
}
