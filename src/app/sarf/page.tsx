"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AlertTriangle, ExternalLink } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { generateSarfMatrix } from "@/lib/arabic/sarf";
import { buildDictionaryLinks } from "@/lib/arabic/dictionaries";
import { lookupLexiconByRoot } from "@/lib/arabic/lexicon";
import { compactRoot, formatRootSpaced } from "@/lib/arabic/normalize";
import { loadReviewCards } from "@/lib/storage";

const PRESET_ROOTS = [
  { root: "كتب", hint: "write" },
  { root: "علم", hint: "know" },
  { root: "عزم", hint: "resolve" },
  { root: "نبط", hint: "deduce" },
  { root: "درك", hint: "grasp" },
  { root: "عرف", hint: "recognize" },
  { root: "حكم", hint: "judge / wisdom" },
  { root: "دلل", hint: "guide / prove" },
  { root: "قول", hint: "say (hollow)" },
  { root: "وقف", hint: "halt (assimilated)" },
  { root: "عني", hint: "mean (defective)" },
];

function SarfLabInner() {
  const searchParams = useSearchParams();
  const initialParam = searchParams.get("root");
  const [rootInput, setRootInput] = useState(initialParam ? compactRoot(initialParam) : "كتب");
  const [dueCount, setDueCount] = useState(0);

  useEffect(() => {
    const id = window.setTimeout(() => {
      const cards = loadReviewCards();
      setDueCount(cards.filter((c) => new Date(c.dueAt).getTime() <= Date.now()).length);
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const matrix = useMemo(() => generateSarfMatrix(rootInput), [rootInput]);
  const lexEntry = useMemo(() => lookupLexiconByRoot(matrix.root), [matrix.root]);
  const dictLinks = useMemo(
    () => buildDictionaryLinks({ word: matrix.root, root: matrix.root }),
    [matrix.root]
  );

  return (
    <>
      <AppHeader dueCount={dueCount} />

      <main className="page-container">
        <div className="studio-hero">
          <div>
            <div className="hero-eyebrow">Arabic Morphology · أَوْزَانُ الْفِعْلِ (Forms I–X)</div>
            <h1 className="hero-title">Interactive Ṣarf Verb Matrix</h1>
            <p className="hero-sub">
              Enter any triliteral root to generate its Forms I–X template offline — complete with semantic shift notes, weak/doubled root warnings, and direct Doha, al-nuqta, Almaany &amp; Hans Wehr lookups.
            </p>
          </div>
        </div>

        <section className="card-panel" style={{ padding: 20, marginBottom: 20 }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 14, alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <label htmlFor="sarf-root-input" className="field-label" style={{ margin: 0 }}>
                Root (جذر):
              </label>
              <input
                id="sarf-root-input"
                className="text-input ar-display"
                style={{ width: 150, fontSize: 28, textAlign: "center", padding: "6px 12px" }}
                value={rootInput}
                onChange={(e) => setRootInput(e.target.value)}
                placeholder="كتب"
                dir="rtl"
              />
              <div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>
                  {formatRootSpaced(matrix.root) || "—"}
                </div>
                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                  {matrix.classSummary}
                </div>
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {dictLinks.slice(0, 5).map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="badge badge-ai"
                  style={{ padding: "5px 10px" }}
                >
                  {link.name} <ExternalLink size={10} />
                </a>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 14 }}>
            {PRESET_ROOTS.map((p) => (
              <button
                key={p.root}
                type="button"
                className={`btn-secondary ${compactRoot(rootInput) === p.root ? "active-chip" : ""}`}
                style={{
                  height: 30,
                  padding: "0 10px",
                  fontSize: 12.5,
                  borderColor: compactRoot(rootInput) === p.root ? "var(--accent-primary)" : undefined,
                  background: compactRoot(rootInput) === p.root ? "var(--accent-emerald-soft)" : undefined,
                }}
                onClick={() => setRootInput(p.root)}
              >
                <span className="ar-ui" style={{ fontSize: 14, fontWeight: 600 }}>
                  {formatRootSpaced(p.root)}
                </span>
                <span style={{ color: "var(--text-muted)" }}>{p.hint}</span>
              </button>
            ))}
          </div>

          {lexEntry && (
            <div className="note-callout" style={{ marginTop: 14 }}>
              <strong>Lexicon sense:</strong> {lexEntry.coreMeaning} ({lexEntry.semanticField})
              {lexEntry.urduCognates && (
                <div style={{ marginTop: 4 }}>
                  <strong>Urdu cognates:</strong> {lexEntry.urduCognates}
                </div>
              )}
              {lexEntry.classicalNote && (
                <div style={{ marginTop: 4 }}>{lexEntry.classicalNote}</div>
              )}
            </div>
          )}

          {matrix.warnings.length > 0 && (
            <div className="notice-bar" style={{ margin: "14px 0 0", flexDirection: "column", alignItems: "flex-start", gap: 4 }}>
              {matrix.warnings.map((w, i) => (
                <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 6 }}>
                  <AlertTriangle size={14} style={{ marginTop: 2, flexShrink: 0 }} />
                  <span>{w}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card-panel" style={{ overflowX: "auto" }}>
          <table className="sarf-table">
            <thead>
              <tr>
                <th>Form</th>
                <th>Template</th>
                <th>Past (المَاضِي)</th>
                <th>Present (المُضَارِع)</th>
                <th>Command (الأَمْر)</th>
                <th>Maṣdar (المَصْدَر)</th>
                <th>Active (اسم الفَاعِل)</th>
                <th>Passive (اسم المَفْعُول)</th>
                <th>Semantic Shift</th>
              </tr>
            </thead>
            <tbody>
              {matrix.forms.map((row) => (
                <tr key={row.form}>
                  <td>
                    <span className="badge badge-meter">{row.form}</span>
                  </td>
                  <td className="ar-display" style={{ fontSize: 19, color: "var(--text-muted)" }}>
                    {row.babAr}
                  </td>
                  <td className="ar-display sarf-cell">
                    {row.madi}
                    {row.isNoteableWeak && <span className="weak-dot" title="Check iʿlāl / assimilation for weak or doubled roots">*</span>}
                  </td>
                  <td className="ar-display sarf-cell">{row.mudari}</td>
                  <td className="ar-display sarf-cell">{row.amr}</td>
                  <td className="ar-display sarf-cell">{row.masdar}</td>
                  <td className="ar-display sarf-cell">{row.ismFail}</td>
                  <td className="ar-display sarf-cell" style={{ color: row.ismMaful.startsWith("—") ? "var(--text-muted)" : undefined, fontSize: row.ismMaful.startsWith("—") ? 12 : undefined, fontFamily: row.ismMaful.startsWith("—") ? "var(--font-sans)" : undefined }}>
                    {row.ismMaful}
                  </td>
                  <td style={{ fontSize: 12.5, color: "var(--text-secondary)", minWidth: 200 }}>
                    <div>{row.semanticRole}</div>
                    <div className="ar-ui" style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2, textAlign: "left", direction: "ltr" }}>
                      {row.exampleHint}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>
    </>
  );
}

export default function SarfPage() {
  return (
    <Suspense fallback={<div className="page-container">Loading Ṣarf Matrix…</div>}>
      <SarfLabInner />
    </Suspense>
  );
}
