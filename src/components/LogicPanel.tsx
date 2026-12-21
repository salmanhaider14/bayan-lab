"use client";

import { useState } from "react";
import { BookOpenText, GitBranch, Sparkles } from "lucide-react";
import { AnalysisResult, LogicNode } from "@/lib/schemas";

interface LogicPanelProps {
  passage: AnalysisResult;
  activeLogicNode: LogicNode | null;
  onSelectLogicNode: (node: LogicNode | null) => void;
}

export function LogicPanel({
  passage,
  activeLogicNode,
  onSelectLogicNode,
}: LogicPanelProps) {
  const [tab, setTab] = useState<"translation" | "mantiq" | "balagha">("translation");

  return (
    <section className="card-panel analysis-tabs-card" aria-label="Passage Commentary">
      <div className="tab-bar" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "translation"}
          className={`tab-btn ${tab === "translation" ? "active" : ""}`}
          onClick={() => setTab("translation")}
          id="tab-translation"
        >
          <BookOpenText size={14} />
          <span>Translation & Syntax</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "mantiq"}
          className={`tab-btn ${tab === "mantiq" ? "active" : ""}`}
          onClick={() => setTab("mantiq")}
          id="tab-mantiq"
        >
          <GitBranch size={14} />
          <span>Manṭiq Structure ({passage.logicNodes.length})</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "balagha"}
          className={`tab-btn ${tab === "balagha" ? "active" : ""}`}
          onClick={() => setTab("balagha")}
          id="tab-balagha"
        >
          <Sparkles size={14} />
          <span>Balāgha ({passage.balaghaHighlights.length})</span>
        </button>
      </div>

      <div className="tab-content">
        {tab === "translation" && (
          <div>
            <p className="translation-text">{passage.translation}</p>
            {passage.sentenceTypeNote && (
              <div className="note-callout">
                <strong>Clause Architecture:</strong> {passage.sentenceTypeNote}
              </div>
            )}
            {passage.summaryNote && (
              <div className="note-callout" style={{ marginTop: 10 }}>
                <strong>Study Note:</strong> {passage.summaryNote}
              </div>
            )}
          </div>
        )}

        {tab === "mantiq" && (
          <div>
            {passage.logicNodes.length === 0 ? (
              <p style={{ margin: 0, fontSize: 13.5, color: "var(--text-secondary)", lineHeight: 1.55 }}>
                No manṭiq argument tree is attached to this local parse yet. Pick a curated passage (like the <strong>First-Figure Syllogism</strong> or <strong>Al-Jāḥiẓ</strong>), or add a Gemini/OpenAI key in Settings to auto-extract claims, premises, contrasts, and conclusions from any pasted text.
              </p>
            ) : (
              <>
                <p style={{ margin: "0 0 12px", fontSize: 12.5, color: "var(--text-muted)" }}>
                  Click any logical step to highlight its corresponding Arabic clause in the reader above.
                </p>
                <div className="logic-grid">
                  {passage.logicNodes.map((node) => {
                    const isActive = activeLogicNode?.id === node.id;
                    return (
                      <button
                        key={node.id}
                        type="button"
                        className={`logic-card ${isActive ? "active" : ""}`}
                        onClick={() => onSelectLogicNode(isActive ? null : node)}
                        aria-pressed={isActive}
                      >
                        <div className="logic-card-head">
                          <span className="logic-type-label">{node.type}</span>
                          <span className="ar-ui" style={{ fontSize: 13, color: "var(--text-primary)", fontWeight: 600 }}>
                            {node.labelAr}
                          </span>
                        </div>
                        <div style={{ fontSize: 14.5, fontWeight: 600, marginBottom: 3 }}>
                          {node.labelEn}
                        </div>
                        <p className="logic-card-summary">{node.summary}</p>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {tab === "balagha" && (
          <div>
            {passage.balaghaHighlights.length === 0 ? (
              <p style={{ margin: 0, fontSize: 13.5, color: "var(--text-secondary)", lineHeight: 1.55 }}>
                No rhetorical highlights recorded for this offline parse yet. Enable AI analysis in Settings to detect ṭibāq, jinās, istiʿāra, qaṣr, and poetic devices on custom texts.
              </p>
            ) : (
              passage.balaghaHighlights.map((item, idx) => (
                <div key={idx} className="balagha-item">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--text-primary)" }}>
                      {item.deviceEn}
                    </span>
                    <span className="ar-ui" style={{ fontSize: 13, color: "var(--accent-terracotta)", fontWeight: 600 }}>
                      {item.deviceAr}
                    </span>
                  </div>
                  <div className="balagha-excerpt">{item.excerpt}</div>
                  <p style={{ margin: 0, fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5 }}>
                    {item.explanation}
                  </p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </section>
  );
}
