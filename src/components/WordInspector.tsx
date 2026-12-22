"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookmarkPlus,
  Check,
  Edit3,
  ExternalLink,
  Globe,
  Loader2,
  Save,
  X,
} from "lucide-react";
import {
  AnalysisResult,
  CaseOrMood,
  TokenAnalysis,
  TokenOverride,
} from "@/lib/schemas";
import { buildDictionaryLinks } from "@/lib/arabic/dictionaries";
import { compactRoot, formatRootSpaced } from "@/lib/arabic/normalize";
import { lookupLexiconByRoot } from "@/lib/arabic/lexicon";

interface WordInspectorProps {
  passage: AnalysisResult;
  token: TokenAnalysis | null;
  showUrduBridges?: boolean;
  onSelectToken: (token: TokenAnalysis) => void;
  onSaveCard: (token: TokenAnalysis, cardType: "root" | "irab" | "meaning" | "pattern") => boolean;
  onSaveOverride: (token: TokenAnalysis, override: TokenOverride) => void;
}

interface LookupState {
  loading: boolean;
  status: "idle" | "ok" | "not_found" | "unavailable";
  wiktionary: Array<{ partOfSpeech: string; definitions: string[] }>;
  classicalEntries: Array<{ author: string; work: string; excerpt: string }>;
  cognates: Array<{ language: string; form: string; gloss: string }>;
  corpusStats: { totalOccurrences: number; sampleDerivatives: string[]; source: string } | null;
}

export function WordInspector({
  passage,
  token,
  showUrduBridges = true,
  onSelectToken,
  onSaveCard,
  onSaveOverride,
}: WordInspectorProps) {
  const [savedFeedback, setSavedFeedback] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [draftRoot, setDraftRoot] = useState(token?.root || "");
  const [draftGloss, setDraftGloss] = useState(token?.gloss || "");
  const [draftIrabEn, setDraftIrabEn] = useState(token?.irabRoleEn || "");
  const [draftCase, setDraftCase] = useState<CaseOrMood>(token?.caseOrMood || "none");
  const [draftExplain, setDraftExplain] = useState(token?.explanation || "");
  const [lookup, setLookup] = useState<LookupState>({
    loading: false,
    status: "idle",
    wiktionary: [],
    classicalEntries: [],
    cognates: [],
    corpusStats: null,
  });

  const siblings = useMemo(() => {
    if (!token?.root) return [];
    const target = compactRoot(token.root);
    return passage.tokens.filter(
      (t) => t.id !== token.id && compactRoot(t.root) === target
    );
  }, [passage.tokens, token]);

  const dictLinks = useMemo(() => {
    if (!token) return [];
    return buildDictionaryLinks({
      word: token.surface,
      lemma: token.lemma,
      root: token.root,
    });
  }, [token]);

  const lexEntry = useMemo(() => lookupLexiconByRoot(token?.root), [token?.root]);

  const handleFetchLiveSources = async () => {
    if (!token) return;
    setLookup({
      loading: true,
      status: "idle",
      wiktionary: [],
      classicalEntries: [],
      cognates: [],
      corpusStats: null,
    });
    try {
      const q = new URLSearchParams({
        word: token.lemma || token.surface,
        root: token.root || "",
      });
      const res = await fetch(`/api/lookup?${q.toString()}`);
      const data = await res.json();
      setLookup({
        loading: false,
        status: data.wiktionaryStatus || "ok",
        wiktionary: data.wiktionary || [],
        classicalEntries: data.classicalEntries || [],
        cognates: data.cognates || [],
        corpusStats: data.corpusStats || null,
      });
    } catch {
      setLookup({
        loading: false,
        status: "unavailable",
        wiktionary: [],
        classicalEntries: [],
        cognates: [],
        corpusStats: null,
      });
    }
  };

  const handleSaveDeckCard = (type: "root" | "irab" | "meaning" | "pattern") => {
    if (!token) return;
    const added = onSaveCard(token, type);
    setSavedFeedback(added ? `Saved ${type} drill` : `Already in deck`);
    setTimeout(() => setSavedFeedback(null), 2400);
  };

  const handleSaveEdit = () => {
    if (!token) return;
    onSaveOverride(token, {
      root: draftRoot.trim() || null,
      gloss: draftGloss.trim() || token.gloss,
      irabRoleEn: draftIrabEn.trim() || token.irabRoleEn,
      caseOrMood: draftCase,
      explanation: draftExplain.trim() || token.explanation,
      updatedAt: new Date().toISOString(),
    });
    setEditing(false);
    setSavedFeedback("Local parse updated");
    setTimeout(() => setSavedFeedback(null), 2000);
  };

  if (!token) {
    return (
      <aside className="card-panel inspector-sticky" aria-label="Word Inspector">
        <div className="inspector-empty">
          <div className="inspector-empty-ar">جَذْر</div>
          <h3 style={{ margin: "0 0 6px", fontFamily: "var(--font-serif)", fontSize: 19 }}>
            Select any word to inspect
          </h3>
          <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.55 }}>
            Click a word in the passage to inspect its root family, Form I–X matrix, iʿrāb case role, Urdu/dialect bridges, and live classical lexicons.
          </p>
        </div>
      </aside>
    );
  }

  return (
    <aside className="card-panel inspector-sticky" aria-label="Word Inspector">
      <div className="inspector-header">
        <div className="inspector-word-row">
          <div style={{ minWidth: 0 }}>
            <div className="inspector-word">{token.voweled}</div>
            {token.transliteration && (
              <div className="inspector-translit">{token.transliteration}</div>
            )}
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setEditing((v) => !v)}
            aria-label={editing ? "Cancel edit" : "Edit parse"}
            id="btn-edit-token"
          >
            {editing ? <X size={14} /> : <Edit3 size={14} />}
          </button>
        </div>

        <p className="inspector-gloss">{token.gloss}</p>

        <div className="inspector-chips">
          <span className="badge badge-ai">{token.pos}</span>
          {token.subPos && <span className="badge badge-meter">{token.subPos}</span>}
          {token.pattern && (
            <span className="badge badge-meter ar-ui" style={{ fontSize: 12 }}>
              {token.pattern}
            </span>
          )}
          {token.verbForm && <span className="badge badge-verified">{token.verbForm}</span>}
          <span
            className={`badge ${
              token.confidence === "high"
                ? "badge-verified"
                : token.confidence === "medium"
                ? "badge-local"
                : "badge-meter"
            }`}
          >
            {token.verified ? "Verified" : `${token.confidence} confidence`}
          </span>
        </div>
      </div>

      <div className="inspector-body">
        {editing ? (
          <div className="inspector-section" style={{ gap: 10 }}>
            <div className="section-label">Edit Local Parse Override</div>
            <div>
              <label className="field-label" htmlFor="edit-root">Root (جذر)</label>
              <input
                id="edit-root"
                className="text-input ar-ui"
                value={draftRoot}
                onChange={(e) => setDraftRoot(e.target.value)}
                placeholder="e.g. كتب"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="edit-gloss">Contextual gloss</label>
              <input
                id="edit-gloss"
                className="text-input"
                value={draftGloss}
                onChange={(e) => setDraftGloss(e.target.value)}
              />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 8 }}>
              <div>
                <label className="field-label" htmlFor="edit-irab">Grammatical role</label>
                <input
                  id="edit-irab"
                  className="text-input"
                  value={draftIrabEn}
                  onChange={(e) => setDraftIrabEn(e.target.value)}
                />
              </div>
              <div>
                <label className="field-label" htmlFor="edit-case">Case / Mood</label>
                <select
                  id="edit-case"
                  className="select-input"
                  value={draftCase}
                  onChange={(e) => setDraftCase(e.target.value as CaseOrMood)}
                >
                  <option value="raf">rafʿ (مرفوع)</option>
                  <option value="nasb">naṣb (منصوب)</option>
                  <option value="jarr">jarr (مجرور)</option>
                  <option value="jazm">jazm (مجزوم)</option>
                  <option value="mabni">mabnī (مبني)</option>
                  <option value="none">none</option>
                </select>
              </div>
            </div>
            <div>
              <label className="field-label" htmlFor="edit-explain">Explanation</label>
              <textarea
                id="edit-explain"
                className="text-area"
                rows={3}
                value={draftExplain}
                onChange={(e) => setDraftExplain(e.target.value)}
              />
            </div>
            <button type="button" className="btn-primary" onClick={handleSaveEdit}>
              <Save size={14} /> Save override locally
            </button>
          </div>
        ) : (
          <>
            {/* Morphology Strip */}
            <div className="inspector-section">
              <div className="section-label">
                <span>Morphology</span>
                {token.lemma && (
                  <span className="ar-ui" style={{ fontSize: 12, textTransform: "none" }}>
                    Lemma: {token.lemma}
                  </span>
                )}
              </div>
              <div className="morph-strip">
                {token.morphology.prefix && (
                  <span className="morph-chip">
                    {token.morphology.prefix}
                    <span className="morph-chip-tag">prefix</span>
                  </span>
                )}
                <span className="morph-chip stem">
                  {token.morphology.stem}
                  <span className="morph-chip-tag">stem</span>
                </span>
                {token.morphology.suffix && (
                  <span className="morph-chip">
                    {token.morphology.suffix}
                    <span className="morph-chip-tag">suffix</span>
                  </span>
                )}
              </div>
              {token.verbFormNuance && (
                <p style={{ margin: "2px 0 0", fontSize: 12.5, color: "var(--text-secondary)" }}>
                  {token.verbFormNuance}
                </p>
              )}
            </div>

            {/* Root & Siblings */}
            {token.root && (
              <div className="inspector-section">
                <div className="section-label">
                  <span>Root (الجَذْر)</span>
                  <Link
                    href={`/sarf?root=${encodeURIComponent(compactRoot(token.root))}`}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 3,
                      color: "var(--accent-emerald)",
                      textTransform: "none",
                      fontWeight: 600,
                      fontSize: 11.5,
                    }}
                  >
                    Form I–X Ṣarf <ArrowRight size={11} />
                  </Link>
                </div>
                <div className="root-box">
                  <div className="root-letters">{formatRootSpaced(token.root)}</div>
                  <div className="root-meaning">
                    {token.rootMeaning || lexEntry?.coreMeaning || "Verify root sense in Doha Dictionary below."}
                  </div>

                  {siblings.length > 0 && (
                    <div style={{ marginTop: 10 }}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)" }}>
                        Also in this passage ({siblings.length}):
                      </div>
                      <div className="sibling-list">
                        {siblings.map((sib) => (
                          <button
                            key={sib.id}
                            type="button"
                            className="sibling-pill"
                            onClick={() => onSelectToken(sib)}
                          >
                            {sib.voweled}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {lexEntry && lexEntry.derivatives.length > 0 && (
                    <div style={{ marginTop: 10 }}>
                      <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text-muted)" }}>
                        Related derivatives:
                      </div>
                      <div className="sibling-list">
                        {lexEntry.derivatives.slice(0, 6).map((d) => (
                          <span
                            key={d.lemma + d.voweled}
                            className="sibling-pill"
                            title={`${d.gloss} (${d.pattern})`}
                          >
                            {d.voweled}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* I'rab Box */}
            <div className="inspector-section">
              <div className="section-label">
                <span>Syntax (الإِعْرَاب)</span>
                {token.caseOrMood !== "none" && (
                  <span className="mono" style={{ textTransform: "none" }}>
                    case: {token.caseOrMood}
                  </span>
                )}
              </div>
              <div className="irab-box">
                <div className="irab-ar">{token.irabRoleAr}</div>
                <div className="irab-en">{token.irabRoleEn}</div>
                <p className="irab-explain">{token.explanation}</p>
              </div>
            </div>

            {/* Balagha / Furuq / Dialect / Urdu bridges */}
            {(token.balaghaNote || token.dialectNote || lexEntry?.furuqNote || (showUrduBridges && lexEntry?.urduCognates)) && (
              <div className="inspector-section">
                <div className="section-label">Nuance & Bridges</div>
                {token.balaghaNote && (
                  <div className="wikt-box" style={{ borderColor: "color-mix(in srgb, var(--accent-terracotta) 35%, transparent)" }}>
                    <strong style={{ color: "var(--accent-terracotta)" }}>Balāgha / Note:</strong>{" "}
                    {token.balaghaNote}
                  </div>
                )}
                {lexEntry?.furuqNote && (
                  <div className="wikt-box" style={{ borderColor: "color-mix(in srgb, var(--accent-amber) 40%, transparent)" }}>
                    <strong style={{ color: "var(--accent-amber)" }}>Furūq (Near-Synonym):</strong>{" "}
                    {lexEntry.furuqNote}
                  </div>
                )}
                {showUrduBridges && lexEntry?.urduCognates && (
                  <div className="wikt-box" style={{ borderColor: "color-mix(in srgb, var(--accent-emerald) 35%, transparent)" }}>
                    <strong style={{ color: "var(--accent-emerald)" }}>Urdu Cognates:</strong>{" "}
                    {lexEntry.urduCognates}
                  </div>
                )}
                {(token.dialectNote || lexEntry?.dialectBridge) && (
                  <div className="wikt-box">
                    <strong>Dialect Bridge:</strong> {token.dialectNote || lexEntry?.dialectBridge}
                  </div>
                )}
              </div>
            )}

            {/* Alternatives */}
            {token.alternatives.length > 0 && (
              <div className="inspector-section">
                <div className="section-label">Scholarly Alternative</div>
                {token.alternatives.map((alt, i) => (
                  <div key={i} className="wikt-box">
                    <strong>{alt.irabRoleEn}</strong> — {alt.gloss}
                    <div style={{ marginTop: 4 }}>{alt.note}</div>
                  </div>
                ))}
              </div>
            )}

            {/* Multi-Source Live Public API Lookup */}
            <div className="inspector-section">
              <div className="section-label">
                <span>Live Lexicons &amp; Cognates</span>
                <button
                  type="button"
                  onClick={handleFetchLiveSources}
                  disabled={lookup.loading}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                    color: "var(--accent-lapis)",
                    fontSize: 11.5,
                    fontWeight: 600,
                    textTransform: "none",
                  }}
                  id="btn-fetch-wiktionary"
                >
                  {lookup.loading ? (
                    <Loader2 size={12} className="spin" />
                  ) : (
                    <Globe size={12} />
                  )}
                  <span>Query APIs</span>
                </button>
              </div>

              {lookup.classicalEntries.length > 0 && (
                <div className="wikt-box">
                  <strong style={{ color: "var(--accent-emerald)" }}>Classical Lexicons (al-nuqta):</strong>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 6 }}>
                    {lookup.classicalEntries.map((ce, i) => (
                      <div key={i} style={{ fontSize: 12 }}>
                        <strong>{ce.author}</strong> <span style={{ color: "var(--text-muted)" }}>({ce.work})</span>: {ce.excerpt}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {lookup.cognates.length > 0 && (
                <div className="wikt-box">
                  <strong>Semitic Cognates:</strong>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 5 }}>
                    {lookup.cognates.map((c, i) => (
                      <span key={i} className="badge badge-meter">
                        {c.language}: {c.form}{c.gloss ? ` (${c.gloss})` : ""}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {lookup.corpusStats && (
                <div className="wikt-box">
                  <strong>Quranic Corpus ({lookup.corpusStats.totalOccurrences} occurrences):</strong>
                  <div className="sibling-list" style={{ marginTop: 6 }}>
                    {lookup.corpusStats.sampleDerivatives.map((d) => (
                      <span key={d} className="sibling-pill" style={{ fontSize: 15 }}>
                        {d}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {lookup.status === "ok" && lookup.wiktionary.length > 0 && (
                <div className="wikt-box">
                  {lookup.wiktionary.map((entry, idx) => (
                    <div key={idx} style={{ marginBottom: idx < lookup.wiktionary.length - 1 ? 8 : 0 }}>
                      <strong style={{ color: "var(--text-primary)" }}>Wiktionary · {entry.partOfSpeech}</strong>
                      <ul>
                        {entry.definitions.map((def, i) => (
                          <li key={i}>{def}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}

              {lookup.status === "unavailable" &&
                lookup.classicalEntries.length === 0 &&
                lookup.cognates.length === 0 &&
                !lookup.corpusStats && (
                  <div className="wikt-box">
                    Offline or live APIs unreachable right now — your built-in classical lexicon and direct dictionary links remain fully ready.
                  </div>
                )}
            </div>

            {/* External Dictionary Deep Links */}
            <div className="inspector-section no-print">
              <div className="section-label">Open in Dictionaries</div>
              <div className="dict-grid">
                {dictLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="dict-link-card"
                    title={`${link.subtitle} (${link.queryUsed})`}
                  >
                    <span className="dict-link-top">
                      <span>{link.name}</span>
                      <ExternalLink size={11} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
                    </span>
                    <span className="dict-link-ar">{link.arabicName}</span>
                  </a>
                ))}
              </div>
            </div>

            {/* Save to Review Deck */}
            <div className="inspector-section no-print">
              <div className="section-label">
                <span>Save to SM-2 Deck</span>
                {savedFeedback && (
                  <span
                    style={{
                      color: "var(--accent-emerald)",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 3,
                      textTransform: "none",
                    }}
                  >
                    <Check size={12} /> {savedFeedback}
                  </span>
                )}
              </div>
              <div className="inspector-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ flex: 1 }}
                  onClick={() => handleSaveDeckCard("meaning")}
                >
                  <BookmarkPlus size={14} /> Meaning
                </button>
                {token.root && (
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ flex: 1 }}
                    onClick={() => handleSaveDeckCard("root")}
                  >
                    <BookmarkPlus size={14} /> Root
                  </button>
                )}
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ flex: 1 }}
                  onClick={() => handleSaveDeckCard("irab")}
                >
                  <BookmarkPlus size={14} /> Iʿrāb
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
