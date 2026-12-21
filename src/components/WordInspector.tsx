"use client";

import { useMemo, useState } from "react";
import {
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
  onSelectToken: (token: TokenAnalysis) => void;
  onSaveCard: (token: TokenAnalysis, cardType: "root" | "irab" | "meaning" | "pattern") => boolean;
  onSaveOverride: (token: TokenAnalysis, override: TokenOverride) => void;
}

interface WiktState {
  loading: boolean;
  status: "idle" | "ok" | "not_found" | "unavailable";
  entries: Array<{ partOfSpeech: string; definitions: string[] }>;
}

export function WordInspector({
  passage,
  token,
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
  const [wikt, setWikt] = useState<WiktState>({ loading: false, status: "idle", entries: [] });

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

  const lexEntry = useMemo(() => {
    return lookupLexiconByRoot(token?.root);
  }, [token?.root]);

  const handleFetchWiktionary = async () => {
    if (!token) return;
    setWikt({ loading: true, status: "idle", entries: [] });
    try {
      const q = new URLSearchParams({
        word: token.lemma || token.surface,
        root: token.root || "",
      });
      const res = await fetch(`/api/lookup?${q.toString()}`);
      const data = await res.json();
      setWikt({
        loading: false,
        status: data.wiktionaryStatus || "unavailable",
        entries: data.wiktionary || [],
      });
    } catch {
      setWikt({ loading: false, status: "unavailable", entries: [] });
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
            Click a word in the passage to inspect its root family, morphological pattern, iʿrāb case role, classical notes, and live dictionary entries.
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
              <label className="field-label" htmlFor="edit-root">
                Root (جذر)
              </label>
              <input
                id="edit-root"
                className="text-input ar-ui"
                value={draftRoot}
                onChange={(e) => setDraftRoot(e.target.value)}
                placeholder="e.g. كتب"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="edit-gloss">
                Contextual gloss
              </label>
              <input
                id="edit-gloss"
                className="text-input"
                value={draftGloss}
                onChange={(e) => setDraftGloss(e.target.value)}
              />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 8 }}>
              <div>
                <label className="field-label" htmlFor="edit-irab">
                  Grammatical role
                </label>
                <input
                  id="edit-irab"
                  className="text-input"
                  value={draftIrabEn}
                  onChange={(e) => setDraftIrabEn(e.target.value)}
                />
              </div>
              <div>
                <label className="field-label" htmlFor="edit-case">
                  Case / Mood
                </label>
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
              <label className="field-label" htmlFor="edit-explain">
                Explanation
              </label>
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
                  {lexEntry && (
                    <span style={{ textTransform: "none", fontWeight: 500 }}>
                      {lexEntry.semanticField}
                    </span>
                  )}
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
                        {lexEntry.derivatives.slice(0, 5).map((d) => (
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

            {/* Balagha / Dialect notes */}
            {(token.balaghaNote || token.dialectNote) && (
              <div className="inspector-section">
                <div className="section-label">Nuance & Bridges</div>
                {token.balaghaNote && (
                  <div className="wikt-box" style={{ borderColor: "color-mix(in srgb, var(--accent-terracotta) 35%, transparent)" }}>
                    <strong style={{ color: "var(--accent-terracotta)" }}>Balāgha / Note:</strong>{" "}
                    {token.balaghaNote}
                  </div>
                )}
                {token.dialectNote && (
                  <div className="wikt-box">
                    <strong>Dialect Bridge:</strong> {token.dialectNote}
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

            {/* Live Wiktionary Lookup */}
            <div className="inspector-section">
              <div className="section-label">
                <span>Live Reference</span>
                <button
                  type="button"
                  onClick={handleFetchWiktionary}
                  disabled={wikt.loading}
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
                  {wikt.loading ? (
                    <Loader2 size={12} className="spin" />
                  ) : (
                    <Globe size={12} />
                  )}
                  <span>Query Wiktionary</span>
                </button>
              </div>
              {wikt.status === "ok" && (
                <div className="wikt-box">
                  {wikt.entries.map((entry, idx) => (
                    <div key={idx} style={{ marginBottom: idx < wikt.entries.length - 1 ? 8 : 0 }}>
                      <strong style={{ color: "var(--text-primary)" }}>{entry.partOfSpeech}</strong>
                      <ul>
                        {entry.definitions.map((def, i) => (
                          <li key={i}>{def}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
              {wikt.status === "not_found" && (
                <div className="wikt-box">No direct Arabic entry found on Wiktionary for this exact form — try Almaany or Doha below.</div>
              )}
              {wikt.status === "unavailable" && (
                <div className="wikt-box">Wiktionary live lookup is offline right now — use the direct dictionary links below.</div>
              )}
            </div>

            {/* External Dictionary Deep Links */}
            <div className="inspector-section">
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
            <div className="inspector-section">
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
