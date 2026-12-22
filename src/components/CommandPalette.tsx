"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink, Search, X } from "lucide-react";
import { searchLexicon } from "@/lib/arabic/lexicon";
import { analyzeMorphology } from "@/lib/arabic/patterns";
import { buildDictionaryLinks } from "@/lib/arabic/dictionaries";
import { CURATED_PASSAGES } from "@/lib/curated/passages";
import { containsArabic, formatRootSpaced } from "@/lib/arabic/normalize";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onSelectPassage?: (passageId: string) => void;
}

export function CommandPalette({ open, onClose, onSelectPassage }: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 20);
      return () => window.clearTimeout(id);
    }
  }, [open]);

  const trimmed = query.trim();
  const isArabic = containsArabic(trimmed);

  const morphGuess = useMemo(() => {
    if (!isArabic || !trimmed || trimmed.includes(" ")) return null;
    return analyzeMorphology(trimmed);
  }, [isArabic, trimmed]);

  const lexiconMatches = useMemo(() => {
    const direct = searchLexicon(trimmed);
    if (direct.length > 0 || !morphGuess?.candidateRoot) return direct.slice(0, 8);
    return searchLexicon(morphGuess.candidateRoot).slice(0, 8);
  }, [trimmed, morphGuess]);

  const passageMatches = useMemo(() => {
    if (!trimmed) return CURATED_PASSAGES.slice(0, 4);
    const q = trimmed.toLowerCase();
    return CURATED_PASSAGES.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        (p.author || "").toLowerCase().includes(q) ||
        p.rawText.includes(trimmed) ||
        p.translation.toLowerCase().includes(q)
    ).slice(0, 4);
  }, [trimmed]);

  const quickLinks = useMemo(() => {
    if (!trimmed) return [];
    return buildDictionaryLinks({
      word: trimmed,
      root: morphGuess?.candidateRoot || undefined,
    }).slice(0, 4);
  }, [trimmed, morphGuess]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Quick offline dictionary and passage search"
      onClick={onClose}
    >
      <div className="modal-card cmd-card" onClick={(e) => e.stopPropagation()}>
        <div className="cmd-input-row">
          <Search size={17} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
          <input
            ref={inputRef}
            id="cmd-search-input"
            className="cmd-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search root (كتب), word (وبالبيان), English (logic), or Urdu (hikmat)…"
          />
          <button type="button" className="icon-btn" style={{ height: 30, padding: "0 8px" }} onClick={onClose} aria-label="Close quick search">
            <X size={15} />
          </button>
        </div>

        <div className="cmd-body">
          {morphGuess && (
            <div className="note-callout" style={{ marginTop: 0, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--accent-emerald)" }}>
                  Instant Offline Stemmer
                </div>
                <div style={{ marginTop: 3, fontSize: 13.5 }}>
                  {morphGuess.prefix && <span className="badge badge-meter" style={{ marginRight: 4 }}>+{morphGuess.prefix}</span>}
                  <strong className="ar-display" style={{ fontSize: 20 }}>
                    {formatRootSpaced(morphGuess.candidateRoot)}
                  </strong>
                  {morphGuess.pattern && <span style={{ marginLeft: 8, color: "var(--text-muted)" }} className="ar-ui">{morphGuess.pattern}</span>}
                </div>
              </div>
              {morphGuess.candidateRoot && (
                <Link
                  href={`/sarf?root=${encodeURIComponent(morphGuess.candidateRoot)}`}
                  className="btn-secondary"
                  style={{ height: 30, fontSize: 12 }}
                  onClick={onClose}
                >
                  Open Ṣarf Matrix <ArrowRight size={12} />
                </Link>
              )}
            </div>
          )}

          {lexiconMatches.length > 0 && (
            <div>
              <div className="section-label" style={{ marginBottom: 6 }}>
                Offline Classical Lexicon ({lexiconMatches.length})
              </div>
              <div className="cmd-list">
                {lexiconMatches.map((entry) => (
                  <Link
                    key={entry.root}
                    href={`/sarf?root=${encodeURIComponent(entry.root)}`}
                    className="cmd-row"
                    onClick={onClose}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                      <span className="ar-display" style={{ fontSize: 22, color: "var(--accent-emerald)", minWidth: 58, textAlign: "center" }}>
                        {formatRootSpaced(entry.root)}
                      </span>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {entry.coreMeaning}
                        </div>
                        <div style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
                          {entry.semanticField}
                          {entry.urduCognates ? ` · Urdu: ${entry.urduCognates.split(",")[0]}` : ""}
                        </div>
                      </div>
                    </div>
                    <ArrowRight size={13} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {passageMatches.length > 0 && (
            <div>
              <div className="section-label" style={{ marginBottom: 6 }}>Curated Passages</div>
              <div className="cmd-list">
                {passageMatches.map((p) =>
                  onSelectPassage ? (
                    <button
                      key={p.id}
                      type="button"
                      className="cmd-row"
                      onClick={() => {
                        onSelectPassage(p.id);
                        onClose();
                      }}
                    >
                      <div style={{ textAlign: "left" }}>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>{p.title}</div>
                        <div style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
                          {p.author} · {p.genre}
                        </div>
                      </div>
                      <ArrowRight size={13} style={{ color: "var(--text-muted)" }} />
                    </button>
                  ) : (
                    <Link key={p.id} href="/" className="cmd-row" onClick={onClose}>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>{p.title}</div>
                        <div style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
                          {p.author} · {p.genre}
                        </div>
                      </div>
                      <ArrowRight size={13} style={{ color: "var(--text-muted)" }} />
                    </Link>
                  )
                )}
              </div>
            </div>
          )}

          {quickLinks.length > 0 && (
            <div>
              <div className="section-label" style={{ marginBottom: 6 }}>Open Directly Online</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {quickLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="badge badge-ai"
                    style={{ padding: "6px 10px" }}
                  >
                    {link.name} <ExternalLink size={10} />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
