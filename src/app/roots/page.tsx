"use client";

import { useEffect, useMemo, useState } from "react";
import { ExternalLink, Search } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { CLASSICAL_LEXICON } from "@/lib/arabic/lexicon";
import { CURATED_PASSAGES } from "@/lib/curated/passages";
import { buildDictionaryLinks } from "@/lib/arabic/dictionaries";
import { compactRoot, formatRootSpaced, lightNormalize } from "@/lib/arabic/normalize";
import { loadHistory, loadReviewCards } from "@/lib/storage";

interface AggregatedRoot {
  root: string;
  coreMeaning: string;
  semanticField: string;
  classicalNote?: string;
  dialectBridge?: string;
  forms: Set<string>;
  sources: Set<string>;
}

export default function RootsPage() {
  const [query, setQuery] = useState("");
  const [fieldFilter, setFieldFilter] = useState("all");
  const [dueCount, setDueCount] = useState(0);
  const [historyRoots, setHistoryRoots] = useState<AggregatedRoot[]>([]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      const cards = loadReviewCards();
      setDueCount(cards.filter((c) => new Date(c.dueAt).getTime() <= Date.now()).length);

      const history = loadHistory();
      const map = new Map<string, AggregatedRoot>();
      for (const passage of history) {
        for (const tok of passage.tokens) {
          const key = compactRoot(tok.root);
          if (!key) continue;
          if (!map.has(key)) {
            map.set(key, {
              root: key,
              coreMeaning: tok.rootMeaning || tok.gloss || "From custom analyzed text",
              semanticField: "Your Reading History",
              forms: new Set(),
              sources: new Set(),
            });
          }
          const entry = map.get(key)!;
          entry.forms.add(tok.voweled);
          entry.sources.add(passage.title);
        }
      }
      setHistoryRoots(Array.from(map.values()));
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const allRoots = useMemo(() => {
    const map = new Map<string, AggregatedRoot>();

    for (const item of CLASSICAL_LEXICON) {
      const key = compactRoot(item.root);
      map.set(key, {
        root: key,
        coreMeaning: item.coreMeaning,
        semanticField: item.semanticField,
        classicalNote: item.classicalNote,
        dialectBridge: item.dialectBridge,
        forms: new Set(item.derivatives.map((d) => d.voweled)),
        sources: new Set(["Curated Lexicon"]),
      });
    }

    for (const passage of CURATED_PASSAGES) {
      for (const tok of passage.tokens) {
        const key = compactRoot(tok.root);
        if (!key) continue;
        if (!map.has(key)) {
          map.set(key, {
            root: key,
            coreMeaning: tok.rootMeaning || tok.gloss,
            semanticField: passage.genre === "logic" ? "Knowledge & Logic" : "Classical Literature",
            forms: new Set(),
            sources: new Set(),
          });
        }
        const entry = map.get(key)!;
        entry.forms.add(tok.voweled);
        entry.sources.add(passage.author || passage.title);
      }
    }

    for (const hr of historyRoots) {
      if (!map.has(hr.root)) {
        map.set(hr.root, hr);
      } else {
        const existing = map.get(hr.root)!;
        hr.forms.forEach((f) => existing.forms.add(f));
        hr.sources.forEach((s) => existing.sources.add(s));
      }
    }

    return Array.from(map.values()).sort((a, b) => a.root.localeCompare(b.root, "ar"));
  }, [historyRoots]);

  const semanticFields = useMemo(() => {
    return ["all", ...Array.from(new Set(allRoots.map((r) => r.semanticField))).sort()];
  }, [allRoots]);

  const filtered = useMemo(() => {
    const qNorm = lightNormalize(query).replace(/\s+/g, "").toLowerCase();
    const qLower = query.trim().toLowerCase();
    return allRoots.filter((item) => {
      if (fieldFilter !== "all" && item.semanticField !== fieldFilter) return false;
      if (!qNorm) return true;
      if (item.root.includes(qNorm)) return true;
      if (item.coreMeaning.toLowerCase().includes(qLower)) return true;
      if (item.semanticField.toLowerCase().includes(qLower)) return true;
      return Array.from(item.forms).some((f) => lightNormalize(f).includes(qNorm));
    });
  }, [allRoots, query, fieldFilter]);

  return (
    <>
      <AppHeader dueCount={dueCount} />

      <main className="page-container">
        <div className="studio-hero">
          <div>
            <div className="hero-eyebrow">Lexical Atlas · جُذُور</div>
            <h1 className="hero-title">Arabic Root Explorer</h1>
            <p className="hero-sub">
              Browse {allRoots.length} triliteral and quadriliteral roots gathered from the built-in classical lexicon, curated passages, and texts you&apos;ve analyzed — each linked straight to Doha Historical Dictionary and Almaany.
            </p>
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", marginBottom: 20 }}>
          <div className="search-bar" style={{ margin: 0, flex: "1 1 300px" }}>
            <Search size={16} className="search-icon" />
            <input
              id="roots-search-input"
              className="text-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search root (e.g. كتب or عزم) or meaning (e.g. logic)..."
            />
          </div>
          <select
            className="select-input"
            style={{ width: "auto", minWidth: 220 }}
            value={fieldFilter}
            onChange={(e) => setFieldFilter(e.target.value)}
            aria-label="Filter by semantic field"
          >
            {semanticFields.map((field) => (
              <option key={field} value={field}>
                {field === "all" ? "All semantic fields" : field}
              </option>
            ))}
          </select>
          <span className="mono" style={{ fontSize: 12.5, color: "var(--text-muted)" }}>
            {filtered.length} {filtered.length === 1 ? "root" : "roots"}
          </span>
        </div>

        <div className="roots-grid">
          {filtered.map((item) => {
            const links = buildDictionaryLinks({ word: item.root, root: item.root });
            const doha = links.find((l) => l.id === "doha");
            const almaany = links.find((l) => l.id === "almaany-en");
            return (
              <article key={item.root} className="root-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                  <div>
                    <div className="root-letters">{formatRootSpaced(item.root)}</div>
                    <div style={{ fontSize: 11.5, color: "var(--accent-emerald)", fontWeight: 600, marginTop: 2 }}>
                      {item.semanticField}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    {doha && (
                      <a
                        href={doha.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="badge badge-local"
                        title="Doha Historical Dictionary"
                      >
                        Doha <ExternalLink size={10} />
                      </a>
                    )}
                    {almaany && (
                      <a
                        href={almaany.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="badge badge-ai"
                        title="Almaany AR→EN"
                      >
                        Almaany <ExternalLink size={10} />
                      </a>
                    )}
                  </div>
                </div>

                <div style={{ fontSize: 13.5, color: "var(--text-primary)", lineHeight: 1.45 }}>
                  {item.coreMeaning}
                </div>

                <div className="sibling-list" style={{ marginTop: 2 }}>
                  {Array.from(item.forms).slice(0, 7).map((form) => (
                    <span key={form} className="sibling-pill" style={{ fontSize: 16 }}>
                      {form}
                    </span>
                  ))}
                </div>

                {item.classicalNote && (
                  <p style={{ margin: 0, fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.5 }}>
                    {item.classicalNote}
                  </p>
                )}

                {item.dialectBridge && (
                  <p style={{ margin: 0, fontSize: 11.5, color: "var(--text-muted)", lineHeight: 1.45 }}>
                    <strong>Dialect:</strong> {item.dialectBridge}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </main>
    </>
  );
}
