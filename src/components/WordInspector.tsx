"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookmarkPlus,
  Check,
  ChevronDown,
  ChevronUp,
  Edit3,
  ExternalLink,
  Loader2,
  RefreshCw,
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
import { compactRoot, formatRootSpaced, stripTashkil } from "@/lib/arabic/normalize";
import { lookupLexiconByRoot } from "@/lib/arabic/lexicon";
import type { LookupPayload } from "@/lib/arabic/live-lookup";

interface WordInspectorProps {
  passage: AnalysisResult;
  token: TokenAnalysis | null;
  showUrduBridges?: boolean;
  autoLookup?: boolean;
  onSelectToken: (token: TokenAnalysis) => void;
  onSaveCard: (token: TokenAnalysis, cardType: "root" | "irab" | "meaning" | "pattern") => boolean;
  onSaveOverride: (token: TokenAnalysis, override: TokenOverride) => void;
  onLiveGlossResolved?: (tokenId: string, gloss: string) => void;
}

interface LookupState {
  loading: boolean;
  status: "idle" | "ok" | "not_found" | "unavailable" | "skipped";
  wiktionaryQueryUsed: string | null;
  wiktionary: LookupPayload["wiktionary"];
  classicalEntries: LookupPayload["classicalEntries"];
  cognates: LookupPayload["cognates"];
  poetryComparison: LookupPayload["poetryComparison"];
  corpusStats: LookupPayload["corpusStats"];
}

// Client-side session cache so revisiting words renders live lexicons instantaneously
const clientLookupCache = new Map<string, LookupPayload>();

function makeCacheKey(token: TokenAnalysis): string {
  const queryWord = stripTashkil(token.lemma || token.morphology.stem || token.surface);
  const root = compactRoot(token.root) || "";
  return `${queryWord}::${root}::${token.pos === "particle" || token.pos === "pronoun" ? "p" : "w"}`;
}

function shouldAutoLookupToken(token: TokenAnalysis | null, autoLookup: boolean): boolean {
  if (!token || !autoLookup) return false;
  // Closed-class particles/pronouns without a root are already completely parsed locally
  if (!token.root && token.verified && (token.pos === "particle" || token.pos === "pronoun")) {
    return false;
  }
  return true;
}

function payloadToLookupState(data: LookupPayload): LookupState {
  return {
    loading: false,
    status: data.wiktionaryStatus || "ok",
    wiktionaryQueryUsed: data.wiktionaryQueryUsed || null,
    wiktionary: data.wiktionary || [],
    classicalEntries: data.classicalEntries || [],
    cognates: data.cognates || [],
    poetryComparison: data.poetryComparison || null,
    corpusStats: data.corpusStats || null,
  };
}

function emptyLookupState(loading: boolean): LookupState {
  return {
    loading,
    status: "idle",
    wiktionaryQueryUsed: null,
    wiktionary: [],
    classicalEntries: [],
    cognates: [],
    poetryComparison: null,
    corpusStats: null,
  };
}

function extractInlineGloss(data: LookupPayload): string | null {
  const firstDef = data.wiktionary?.[0]?.definitions?.[0];
  if (firstDef) {
    const compact = firstDef.split(";")[0].trim();
    return compact.length > 72 ? `${compact.slice(0, 70).trimEnd()}…` : compact;
  }
  const classical = data.classicalEntries?.[0]?.excerpt;
  if (classical) {
    const sentence = classical.split(".")[0].trim();
    return sentence.length > 72 ? `${sentence.slice(0, 70).trimEnd()}…` : sentence;
  }
  return null;
}

async function fetchLookupApi(
  token: TokenAnalysis,
  signal?: AbortSignal
): Promise<LookupPayload> {
  const isClosedParticle =
    !token.root && (token.pos === "particle" || token.pos === "pronoun");
  const primaryWord = stripTashkil(token.lemma || token.morphology.stem || token.surface);
  const fallbackWord = stripTashkil(token.surface);
  const q = new URLSearchParams({
    word: primaryWord || fallbackWord,
    root: token.root || "",
  });
  if (fallbackWord && fallbackWord !== primaryWord) {
    q.set("fallback", fallbackWord);
  }
  if (isClosedParticle) {
    q.set("skipWikt", "1");
  }

  const res = await fetch(`/api/lookup?${q.toString()}`, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as LookupPayload;
}

export function WordInspector({
  passage,
  token,
  showUrduBridges = true,
  autoLookup = true,
  onSelectToken,
  onSaveCard,
  onSaveOverride,
  onLiveGlossResolved,
}: WordInspectorProps) {
  const [savedFeedback, setSavedFeedback] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [expandedClassical, setExpandedClassical] = useState<number | null>(null);
  const [draftRoot, setDraftRoot] = useState(token?.root || "");
  const [draftGloss, setDraftGloss] = useState(token?.gloss || "");
  const [draftIrabEn, setDraftIrabEn] = useState(token?.irabRoleEn || "");
  const [draftCase, setDraftCase] = useState<CaseOrMood>(token?.caseOrMood || "none");
  const [draftExplain, setDraftExplain] = useState(token?.explanation || "");

  const cacheKey = token ? makeCacheKey(token) : "";
  const cachedPayload = cacheKey ? clientLookupCache.get(cacheKey) : undefined;
  const wantAutoFetch = !cachedPayload && shouldAutoLookupToken(token, autoLookup);

  const [lookup, setLookup] = useState<LookupState>(() =>
    cachedPayload ? payloadToLookupState(cachedPayload) : emptyLookupState(wantAutoFetch)
  );

  // Automatically fetch live dictionary/classical/corpus data on word selection
  useEffect(() => {
    if (!token || !wantAutoFetch) return;
    const controller = new AbortController();

    fetchLookupApi(token, controller.signal)
      .then((data) => {
        clientLookupCache.set(cacheKey, data);
        setLookup(payloadToLookupState(data));
        if (
          onLiveGlossResolved &&
          (token.gloss.startsWith("Fetching live") ||
            token.gloss.startsWith("No offline entry") ||
            token.gloss.startsWith("Offline mode"))
        ) {
          const best = extractInlineGloss(data);
          if (best) onLiveGlossResolved(token.id, best);
        }
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setLookup({
          ...emptyLookupState(false),
          status: "unavailable",
        });
      });

    return () => controller.abort();
  }, [cacheKey, onLiveGlossResolved, token, wantAutoFetch]);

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

  const handleManualRefresh = async () => {
    if (!token) return;
    setLookup(emptyLookupState(true));
    try {
      const data = await fetchLookupApi(token);
      clientLookupCache.set(cacheKey, data);
      setLookup(payloadToLookupState(data));
    } catch {
      setLookup({
        ...emptyLookupState(false),
        status: "unavailable",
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
            Click a word in the passage to see its morphology, root family, iʿrāb case role, classical lexicons, cognates, and Quranic corpus citations right here on-site.
          </p>
        </div>
      </aside>
    );
  }

  const liveTopGloss =
    lookup.wiktionary[0]?.definitions[0] ||
    (token.gloss.startsWith("Fetching live") ||
    token.gloss.startsWith("No offline entry") ||
    token.gloss.startsWith("Offline mode")
      ? null
      : null);

  const displayedGloss =
    (token.gloss.startsWith("Fetching live") ||
      token.gloss.startsWith("No offline entry") ||
      token.gloss.startsWith("Offline mode")) &&
    liveTopGloss
      ? liveTopGloss.split(";")[0]
      : token.gloss;

  const hasAnyLiveContent =
    lookup.wiktionary.length > 0 ||
    lookup.classicalEntries.length > 0 ||
    lookup.cognates.length > 0 ||
    Boolean(lookup.poetryComparison) ||
    Boolean(lookup.corpusStats);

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

        <p className="inspector-gloss">{displayedGloss}</p>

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
                    {token.rootMeaning ||
                      lexEntry?.coreMeaning ||
                      lookup.classicalEntries[0]?.excerpt.split(".")[0] ||
                      "Loading classical root sense…"}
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

            {/* Balagha / Furuq / Dialect / Urdu bridges */}
            {(token.balaghaNote || token.dialectNote || lexEntry?.furuqNote || (showUrduBridges && lexEntry?.urduCognates)) && (
              <div className="inspector-section">
                <div className="section-label">Nuance &amp; Bridges</div>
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

            {/* Inline On-Site Dictionary & Classical Lexicons */}
            <div className="inspector-section">
              <div className="section-label">
                <span>On-Site Lexicons &amp; Corpus</span>
                <button
                  type="button"
                  onClick={handleManualRefresh}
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
                  title="Refresh live Wiktionary, al-nuqta & Quranic corpus data"
                >
                  {lookup.loading ? (
                    <Loader2 size={12} className="spin" />
                  ) : (
                    <RefreshCw size={12} />
                  )}
                  <span>{lookup.loading ? "Fetching…" : hasAnyLiveContent ? "Refresh" : "Fetch Live"}</span>
                </button>
              </div>

              {lookup.loading && !hasAnyLiveContent && (
                <div className="wikt-box" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Loader2 size={14} className="spin" />
                  <span>Loading Wiktionary, Kitāb al-ʿAyn / Lisān al-ʿArab, cognates &amp; corpus…</span>
                </div>
              )}

              {lookup.wiktionary.length > 0 && (
                <div className="wikt-box">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                    <strong style={{ color: "var(--text-primary)" }}>Wiktionary Definitions</strong>
                    {lookup.wiktionaryQueryUsed && lookup.wiktionaryQueryUsed !== stripTashkil(token.surface) && (
                      <span className="ar-ui" style={{ fontSize: 12, color: "var(--text-muted)" }}>
                        stem: {lookup.wiktionaryQueryUsed}
                      </span>
                    )}
                  </div>
                  {lookup.wiktionary.map((entry, idx) => (
                    <div key={idx} style={{ marginBottom: idx < lookup.wiktionary.length - 1 ? 8 : 0 }}>
                      <span style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", color: "var(--accent-lapis)" }}>
                        {entry.partOfSpeech}
                      </span>
                      <ul>
                        {entry.definitions.map((def, i) => (
                          <li key={i}>{def}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}

              {lookup.classicalEntries.length > 0 && (
                <div className="wikt-box">
                  <strong style={{ color: "var(--accent-emerald)" }}>Classical Lexicons (al-nuqta)</strong>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 6 }}>
                    {lookup.classicalEntries.map((ce, i) => {
                      const isExpanded = expandedClassical === i;
                      const canExpand = ce.fullText.length > ce.excerpt.length;
                      return (
                        <div
                          key={i}
                          style={{
                            fontSize: 12.2,
                            lineHeight: 1.5,
                            paddingTop: i > 0 ? 7 : 0,
                            borderTop: i > 0 ? "1px solid var(--border-subtle)" : "none",
                          }}
                        >
                          <div>
                            <strong style={{ color: "var(--text-primary)" }}>{ce.author}</strong>{" "}
                            <span style={{ color: "var(--text-muted)", fontSize: 11 }}>({ce.work})</span>
                          </div>
                          <div style={{ marginTop: 2 }}>
                            {isExpanded ? ce.fullText : ce.excerpt}
                          </div>
                          {canExpand && (
                            <button
                              type="button"
                              onClick={() => setExpandedClassical(isExpanded ? null : i)}
                              style={{
                                marginTop: 3,
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 3,
                                fontSize: 11,
                                fontWeight: 600,
                                color: "var(--accent-emerald)",
                              }}
                            >
                              {isExpanded ? (
                                <>
                                  Show less <ChevronUp size={12} />
                                </>
                              ) : (
                                <>
                                  Read full entry <ChevronDown size={12} />
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {lookup.poetryComparison && (
                <div className="wikt-box" style={{ borderColor: "color-mix(in srgb, var(--accent-amber) 40%, transparent)" }}>
                  <strong style={{ color: "var(--accent-amber)" }}>
                    Pre-Islamic Poetry Usage
                    {lookup.poetryComparison.shiftType ? ` · ${lookup.poetryComparison.shiftType}` : ""}
                  </strong>
                  {lookup.poetryComparison.summary && (
                    <p style={{ margin: "4px 0 0", fontSize: 12 }}>{lookup.poetryComparison.summary}</p>
                  )}
                  {lookup.poetryComparison.examples.length > 0 && (
                    <ul style={{ marginTop: 6, fontSize: 11.8 }}>
                      {lookup.poetryComparison.examples.map((ex, i) => (
                        <li key={i}>{ex}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {lookup.cognates.length > 0 && (
                <div className="wikt-box">
                  <strong style={{ color: "var(--text-primary)" }}>Semitic Cognates</strong>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: 6 }}>
                    {lookup.cognates.map((c, i) => (
                      <span key={i} className="badge badge-meter" style={{ fontSize: 11 }}>
                        {c.language}: {c.form}{c.gloss ? ` (${c.gloss})` : ""}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {lookup.corpusStats && (
                <div className="wikt-box">
                  <strong style={{ color: "var(--text-primary)" }}>
                    Quranic Corpus ({lookup.corpusStats.totalOccurrences} occurrences
                    {lookup.corpusStats.surahsCount ? ` · ${lookup.corpusStats.surahsCount} surahs` : ""})
                  </strong>
                  <div className="sibling-list" style={{ marginTop: 6 }}>
                    {lookup.corpusStats.sampleDerivatives.map((d) => (
                      <span key={d} className="sibling-pill" style={{ fontSize: 15 }}>
                        {d}
                      </span>
                    ))}
                  </div>
                  {lookup.corpusStats.sampleVerses.length > 0 && (
                    <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 6 }}>
                      {lookup.corpusStats.sampleVerses.map((v) => (
                        <div
                          key={v.location}
                          style={{
                            padding: "6px 8px",
                            borderRadius: "var(--radius-sm)",
                            background: "var(--bg-subtle)",
                          }}
                        >
                          <div style={{ fontSize: 10.5, fontWeight: 600, color: "var(--text-muted)" }}>
                            {v.surahName} ({v.location})
                          </div>
                          <div
                            className="ar-ui"
                            style={{ fontSize: 14, lineHeight: 1.85, textAlign: "right", direction: "rtl", marginTop: 2 }}
                          >
                            {v.ayahText}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {!lookup.loading && lookup.status === "unavailable" && !hasAnyLiveContent && (
                <div className="wikt-box">
                  Offline or live APIs unreachable — built-in grammar rules &amp; lexicon remain active. Click Refresh when online.
                </div>
              )}

              {!lookup.loading && lookup.status === "skipped" && !hasAnyLiveContent && (
                <div className="wikt-box" style={{ fontSize: 12 }}>
                  Closed-class particle / compound analyzed locally with exact grammar rules. Click &ldquo;Fetch Live&rdquo; if you want external root checks.
                </div>
              )}
            </div>

            {/* External Dictionary Deep Links (collapsed secondary bonus) */}
            <details className="inspector-section no-print external-dicts-details">
              <summary className="section-label" style={{ cursor: "pointer", userSelect: "none" }}>
                <span>Open externally ({dictLinks.length} dictionaries)</span>
                <ChevronDown size={13} />
              </summary>
              <div className="dict-grid" style={{ marginTop: 8 }}>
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
            </details>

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
