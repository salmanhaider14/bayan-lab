"use client";

import { CheckCircle2, Cpu, Eye, Sparkles } from "lucide-react";
import { AnalysisResult, LogicNode, TokenAnalysis } from "@/lib/schemas";
import { compactRoot, keepFinalCaseEnding, stripTashkil } from "@/lib/arabic/normalize";

interface PassageReaderProps {
  passage: AnalysisResult;
  selectedTokenId: string | null;
  onSelectToken: (token: TokenAnalysis) => void;
  tashkilMode: "raw" | "endings" | "full";
  onChangeTashkilMode: (mode: "raw" | "endings" | "full") => void;
  showPosColors: boolean;
  onTogglePosColors: () => void;
  activeLogicNode: LogicNode | null;
  notice?: string | null;
  onOpenSettings: () => void;
}

function renderTokenText(token: TokenAnalysis, mode: "raw" | "endings" | "full") {
  if (mode === "raw") {
    return stripTashkil(token.surface);
  }
  if (mode === "endings") {
    const { stem, ending } = keepFinalCaseEnding(token.voweled);
    return (
      <>
        <span>{stem}</span>
        {ending && <span className="case-ending-mark">{ending}</span>}
      </>
    );
  }
  return token.voweled;
}

export function PassageReader({
  passage,
  selectedTokenId,
  onSelectToken,
  tashkilMode,
  onChangeTashkilMode,
  showPosColors,
  onTogglePosColors,
  activeLogicNode,
  notice,
  onOpenSettings,
}: PassageReaderProps) {
  const selectedToken = passage.tokens.find((t) => t.id === selectedTokenId) || null;
  const activeRoot = compactRoot(selectedToken?.root);

  const renderTokenButton = (token: TokenAnalysis) => {
    const tokenRoot = compactRoot(token.root);
    const isSelected = token.id === selectedTokenId;
    const isRootMatch =
      !isSelected && Boolean(activeRoot) && Boolean(tokenRoot) && tokenRoot === activeRoot;
    const isLogicHighlighted =
      activeLogicNode !== null &&
      token.position >= activeLogicNode.tokenStart &&
      token.position <= activeLogicNode.tokenEnd;

    const classNames = [
      "token-btn",
      `token-pos-${token.pos}`,
      isSelected ? "selected" : "",
      isRootMatch ? "root-match" : "",
      isLogicHighlighted && !isSelected ? "logic-highlight" : "",
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <span key={token.id}>
        {token.leadingPunct && <span className="punct-span">{token.leadingPunct}</span>}
        <button
          type="button"
          id={`token-${token.position}`}
          className={classNames}
          onClick={() => onSelectToken(token)}
          title={`${token.gloss}${token.root ? ` · root: ${token.root}` : ""}`}
          aria-pressed={isSelected}
        >
          {renderTokenText(token, tashkilMode)}
        </button>
        {token.trailingPunct && <span className="punct-span">{token.trailingPunct}</span>}{" "}
      </span>
    );
  };

  // Group poetry tokens by lineIndex and hemistich
  const lineIndices = Array.from(new Set(passage.tokens.map((t) => t.lineIndex))).sort(
    (a, b) => a - b
  );
  const isPoetryLayout =
    passage.genre === "poetry" && passage.tokens.some((t) => t.hemistich === "ajuz");

  return (
    <section className="card-panel" aria-label="Interactive Arabic Passage Reader">
      <div className="reader-toolbar">
        <div className="segmented" role="group" aria-label="Vocalization mode">
          <button
            type="button"
            id="tashkil-raw"
            className={`seg-btn ${tashkilMode === "raw" ? "active" : ""}`}
            onClick={() => onChangeTashkilMode("raw")}
          >
            Unvoweled
          </button>
          <button
            type="button"
            id="tashkil-endings"
            className={`seg-btn ${tashkilMode === "endings" ? "active" : ""}`}
            onClick={() => onChangeTashkilMode("endings")}
          >
            Case Endings
          </button>
          <button
            type="button"
            id="tashkil-full"
            className={`seg-btn ${tashkilMode === "full" ? "active" : ""}`}
            onClick={() => onChangeTashkilMode("full")}
          >
            Full Tashkīl
          </button>
        </div>

        <button
          type="button"
          id="btn-toggle-pos"
          className="icon-btn"
          onClick={onTogglePosColors}
          aria-pressed={showPosColors}
        >
          <Eye size={14} />
          <span>{showPosColors ? "POS colors on" : "POS colors off"}</span>
        </button>
      </div>

      <div className="reader-meta-header">
        <div>
          {(() => {
            const match = passage.title.match(/^(.*?)\s*\(([\s\S]*[\u0600-\u06FF][\s\S]*)\)\s*$/);
            if (match) {
              return (
                <h2 className="reader-title reader-title-bilingual">
                  <span>{match[1]}</span>
                  <span className="title-sep" aria-hidden="true">·</span>
                  <span className="ar-display reader-title-ar" dir="rtl">
                    {match[2]}
                  </span>
                </h2>
              );
            }
            return <h2 className="reader-title">{passage.title}</h2>;
          })()}
          <p className="reader-byline">
            {passage.author && <span>{passage.author}</span>}
            {passage.era && <span>· {passage.era}</span>}
            {passage.source && <span>· {passage.source}</span>}
          </p>
        </div>

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {passage.meter && <span className="badge badge-meter">{passage.meter}</span>}
          {passage.engine === "curated" && (
            <span className="badge badge-verified">
              <CheckCircle2 size={12} /> Verified
            </span>
          )}
          {passage.engine === "local-morph" && (
            <span className="badge badge-local">
              <Cpu size={12} /> Local Stemmer
            </span>
          )}
          {(passage.engine === "gemini" || passage.engine === "openai") && (
            <span className="badge badge-ai">
              <Sparkles size={12} /> {passage.engine === "gemini" ? "Gemini" : "OpenAI"}
            </span>
          )}
        </div>
      </div>

      {notice && (
        <div className="notice-bar" role="status">
          <span>{notice}</span>
          {passage.engine === "local-morph" && (
            <button
              type="button"
              className="btn-secondary"
              style={{ height: 28, padding: "0 10px", fontSize: 12, flexShrink: 0 }}
              onClick={onOpenSettings}
            >
              Add API key
            </button>
          )}
        </div>
      )}

      <div className={`reading-canvas ${showPosColors ? "pos-colors" : ""}`}>
        {isPoetryLayout ? (
          <div className="poetry-grid">
            {lineIndices.map((lineIdx) => {
              const sadr = passage.tokens.filter(
                (t) => t.lineIndex === lineIdx && t.hemistich !== "ajuz"
              );
              const ajuz = passage.tokens.filter(
                (t) => t.lineIndex === lineIdx && t.hemistich === "ajuz"
              );
              return (
                <div key={lineIdx} className="poetry-bayt">
                  <div className="hemistich">{sadr.map(renderTokenButton)}</div>
                  <div className="bayt-divider" aria-hidden="true">
                    ✦
                  </div>
                  <div className="hemistich">{ajuz.map(renderTokenButton)}</div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="prose-flow">{passage.tokens.map(renderTokenButton)}</div>
        )}
      </div>

      <div className="pos-legend">
        <div className="legend-items">
          <span className="legend-dot">
            <span className="swatch swatch-noun" /> Noun (اسم)
          </span>
          <span className="legend-dot">
            <span className="swatch swatch-verb" /> Verb (فعل)
          </span>
          <span className="legend-dot">
            <span className="swatch swatch-particle" /> Particle (حرف)
          </span>
          <span className="legend-dot">
            <span className="swatch swatch-root" /> Shared root highlight
          </span>
        </div>
        <span>
          {passage.tokens.length} tokens · Click any word to inspect
        </span>
      </div>
    </section>
  );
}
