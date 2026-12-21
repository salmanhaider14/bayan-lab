"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Download, RotateCcw, Trash2 } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { ReviewCard } from "@/lib/schemas";
import {
  applySm2Review,
  exportCardsToAnkiCsv,
  getStarterReviewCards,
  previewIntervalLabel,
  Sm2Rating,
} from "@/lib/sm2";
import { loadReviewCards, saveReviewCards } from "@/lib/storage";

export default function ReviewPage() {
  const [cards, setCards] = useState<ReviewCard[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [nowMs, setNowMs] = useState<number>(0);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setCards(loadReviewCards());
      setNowMs(Date.now());
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const dueCards = useMemo(() => {
    if (!hydrated) return [];
    return cards
      .filter((c) => new Date(c.dueAt).getTime() <= nowMs)
      .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime());
  }, [cards, hydrated, nowMs]);

  const masteredCount = useMemo(
    () => cards.filter((c) => c.intervalDays >= 6).length,
    [cards]
  );

  const activeCard = dueCards[0] || null;

  const handleRate = (rating: Sm2Rating) => {
    if (!activeCard) return;
    const now = new Date();
    const updated = applySm2Review(activeCard, rating, now);
    const next = cards.map((c) => (c.id === updated.id ? updated : c));
    setCards(next);
    setNowMs(now.getTime());
    saveReviewCards(next);
    setRevealed(false);
  };

  const handleDeleteCard = (id: string) => {
    const next = cards.filter((c) => c.id !== id);
    setCards(next);
    saveReviewCards(next);
    setRevealed(false);
  };

  const handleExportAnki = () => {
    const csv = exportCardsToAnkiCsv(cards);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "bayan-lab-anki-deck.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleResetDemo = () => {
    const starters = getStarterReviewCards();
    setCards(starters);
    saveReviewCards(starters);
    setRevealed(false);
  };

  return (
    <>
      <AppHeader dueCount={dueCards.length} />

      <main className="page-container">
        <div className="review-stage">
          <div className="studio-hero">
            <div>
              <div className="hero-eyebrow">SM-2 Spaced Repetition · المُرَاجَعَةُ</div>
              <h1 className="hero-title">Contextual Drill Deck</h1>
              <p className="hero-sub">
                Review roots, patterns, and real iʿrāb nuances pulled directly from passages you read — or export to Anki anytime.
              </p>
            </div>
            <div className="hero-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={handleExportAnki}
                disabled={cards.length === 0}
                id="btn-export-anki"
              >
                <Download size={14} /> Export Anki CSV
              </button>
            </div>
          </div>

          <div className="review-stats">
            <div className="stat-card">
              <div className="stat-value" style={{ color: "var(--accent-terracotta)" }}>
                {hydrated ? dueCards.length : "—"}
              </div>
              <div className="stat-label">Due now</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{hydrated ? cards.length : "—"}</div>
              <div className="stat-label">Total saved cards</div>
            </div>
            <div className="stat-card">
              <div className="stat-value" style={{ color: "var(--accent-emerald)" }}>
                {hydrated ? masteredCount : "—"}
              </div>
              <div className="stat-label">Interval ≥ 6 days</div>
            </div>
          </div>

          {!hydrated ? (
            <div className="card-panel flashcard">
              <div style={{ margin: "auto", color: "var(--text-muted)" }}>Loading your deck…</div>
            </div>
          ) : activeCard ? (
            <div className="card-panel flashcard">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="badge badge-ai">{activeCard.cardType}</span>
                <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                  {activeCard.passageTitle}
                </span>
                <button
                  type="button"
                  className="icon-btn"
                  style={{ height: 30, width: 30, padding: 0 }}
                  onClick={() => handleDeleteCard(activeCard.id)}
                  aria-label="Delete card"
                >
                  <Trash2 size={13} />
                </button>
              </div>

              <div>
                <div className="flashcard-target">{activeCard.arabicTarget}</div>
                <p style={{ margin: "12px 0 14px", fontSize: 15.5, color: "var(--text-primary)", fontWeight: 500 }}>
                  {activeCard.prompt}
                </p>
                <div className="flashcard-context">{activeCard.contextLine}</div>
              </div>

              {revealed ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  <div className="irab-box" style={{ textAlign: "left" }}>
                    <div style={{ fontSize: 15.5, fontWeight: 600, color: "var(--accent-emerald)" }}>
                      {activeCard.answer}
                    </div>
                    <p className="irab-explain">{activeCard.detail}</p>
                  </div>

                  <div className="rating-row">
                    {(
                      [
                        { rating: 1 as Sm2Rating, label: "Again", cls: "rate-again" },
                        { rating: 2 as Sm2Rating, label: "Hard", cls: "rate-hard" },
                        { rating: 3 as Sm2Rating, label: "Good", cls: "rate-good" },
                        { rating: 4 as Sm2Rating, label: "Easy", cls: "rate-easy" },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.rating}
                        type="button"
                        className={`rate-btn ${opt.cls}`}
                        onClick={() => handleRate(opt.rating)}
                        id={`rate-${opt.label.toLowerCase()}`}
                      >
                        <span>{opt.label}</span>
                        <span className="mono" style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 400 }}>
                          {previewIntervalLabel(activeCard, opt.rating)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  className="btn-primary"
                  style={{ width: "100%", height: 44 }}
                  onClick={() => setRevealed(true)}
                  id="btn-reveal-answer"
                >
                  Reveal Answer
                </button>
              )}
            </div>
          ) : (
            <div className="card-panel flashcard" style={{ justifyContent: "center" }}>
              <div style={{ margin: "0 auto" }}>
                <CheckCircle2 size={38} style={{ color: "var(--accent-emerald)", marginBottom: 10 }} />
                <h2 style={{ margin: "0 0 8px", fontFamily: "var(--font-serif)", fontSize: 24 }}>
                  All caught up for today!
                </h2>
                <p style={{ margin: "0 auto 18px", maxWidth: 420, fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.55 }}>
                  Head back to the Studio to read another passage and bookmark tricky roots or iʿrāb patterns to grow your deck.
                </p>
                <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
                  <Link href="/" className="btn-primary">
                    Open Reading Studio
                  </Link>
                  <button type="button" className="btn-secondary" onClick={handleResetDemo}>
                    <RotateCcw size={14} /> Reset Starter Cards
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
