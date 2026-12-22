"use client";

import { useMemo, useState } from "react";
import {
  BookmarkPlus,
  CheckCircle2,
  Cpu,
  GraduationCap,
  Printer,
  Sparkles,
  Type,
  X,
} from "lucide-react";
import {
  AnalysisResult,
  ArabicFontChoice,
  CaseOrMood,
  LogicNode,
  TokenAnalysis,
  UserSettings,
} from "@/lib/schemas";
import {
  compactRoot,
  formatRootSpaced,
  keepFinalCaseEnding,
  stripTashkil,
} from "@/lib/arabic/normalize";

interface PassageReaderProps {
  passage: AnalysisResult;
  selectedTokenId: string | null;
  onSelectToken: (token: TokenAnalysis) => void;
  settings: UserSettings;
  onUpdateSettings: (next: UserSettings) => void;
  activeLogicNode: LogicNode | null;
  notice?: string | null;
  onOpenSettings: () => void;
  onSaveCard?: (token: TokenAnalysis, cardType: "root" | "irab" | "meaning" | "pattern") => boolean;
  onQuizSpoilerChange?: (hidden: boolean) => void;
}

const FONT_VARS: Record<ArabicFontChoice, string> = {
  amiri: "var(--font-amiri), 'Amiri', Georgia, serif",
  "noto-naskh": "var(--font-noto-naskh), 'Noto Naskh Arabic', serif",
  "plex-arabic": "var(--font-plex-arabic), 'IBM Plex Sans Arabic', sans-serif",
};

const CASE_OPTIONS: Array<{ value: CaseOrMood; label: string; ar: string }> = [
  { value: "raf", label: "Rafʿ", ar: "مرفوع" },
  { value: "nasb", label: "Naṣb", ar: "منصوب" },
  { value: "jarr", label: "Jarr", ar: "مجرور" },
  { value: "jazm", label: "Jazm", ar: "مجزوم" },
  { value: "mabni", label: "Mabnī", ar: "مبني" },
];

function renderTokenText(
  token: TokenAnalysis,
  mode: "raw" | "endings" | "full",
  quizActive: boolean
) {
  if (quizActive || mode === "raw") {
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
  settings,
  onUpdateSettings,
  activeLogicNode,
  notice,
  onOpenSettings,
  onSaveCard,
  onQuizSpoilerChange,
}: PassageReaderProps) {
  const [showTypeMenu, setShowTypeMenu] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizScore, setQuizScore] = useState({ right: 0, total: 0 });
  const [quizChoice, setQuizChoice] = useState<CaseOrMood | null>(null);
  const [missedSaved, setMissedSaved] = useState(false);

  const selectedToken = passage.tokens.find((t) => t.id === selectedTokenId) || null;
  const activeRoot = compactRoot(selectedToken?.root);

  const quizTokens = useMemo(
    () => passage.tokens.filter((t) => t.caseOrMood !== "none"),
    [passage.tokens]
  );
  const currentQuizToken = quizTokens[quizIdx] || null;

  const startQuiz = () => {
    setQuizOpen(true);
    setQuizIdx(0);
    setQuizScore({ right: 0, total: 0 });
    setQuizChoice(null);
    setMissedSaved(false);
    onQuizSpoilerChange?.(true);
    if (quizTokens[0]) onSelectToken(quizTokens[0]);
  };

  const exitQuiz = () => {
    setQuizOpen(false);
    onQuizSpoilerChange?.(false);
  };

  const handleQuizAnswer = (choice: CaseOrMood) => {
    if (!currentQuizToken || quizChoice) return;
    setQuizChoice(choice);
    onQuizSpoilerChange?.(false);
    const correct = choice === currentQuizToken.caseOrMood;
    setQuizScore((prev) => ({
      right: prev.right + (correct ? 1 : 0),
      total: prev.total + 1,
    }));
  };

  const nextQuizQuestion = () => {
    const next = quizIdx + 1;
    if (next < quizTokens.length) {
      setQuizIdx(next);
      setQuizChoice(null);
      setMissedSaved(false);
      onQuizSpoilerChange?.(true);
      onSelectToken(quizTokens[next]);
    } else {
      exitQuiz();
    }
  };

  const renderTokenButton = (token: TokenAnalysis) => {
    const tokenRoot = compactRoot(token.root);
    const isSelected = quizOpen
      ? currentQuizToken?.id === token.id
      : token.id === selectedTokenId;
    const isRootMatch =
      !quizOpen &&
      !isSelected &&
      Boolean(activeRoot) &&
      Boolean(tokenRoot) &&
      tokenRoot === activeRoot;
    const isLogicHighlighted =
      !quizOpen &&
      activeLogicNode !== null &&
      token.position >= activeLogicNode.tokenStart &&
      token.position <= activeLogicNode.tokenEnd;

    const caseClass =
      settings.showCaseColors && !quizOpen && token.caseOrMood !== "none"
        ? `case-tint-${token.caseOrMood}`
        : "";

    const classNames = [
      "token-btn",
      `token-pos-${token.pos}`,
      caseClass,
      isSelected ? "selected" : "",
      isRootMatch ? "root-match" : "",
      isLogicHighlighted && !isSelected ? "logic-highlight" : "",
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <span key={token.id} className="token-wrap">
        {token.leadingPunct && <span className="punct-span">{token.leadingPunct}</span>}
        <button
          type="button"
          id={`token-${token.position}`}
          className={classNames}
          onClick={() => {
            if (!quizOpen) onSelectToken(token);
          }}
          title={`${token.gloss}${token.root ? ` · root: ${token.root}` : ""}`}
          aria-pressed={isSelected}
        >
          <span className="token-surface">
            {renderTokenText(token, settings.tashkilMode, quizOpen && !quizChoice && isSelected)}
          </span>
          {settings.showInlineRoots && !quizOpen && (
            <span className="inline-root-hint" aria-hidden={!token.root}>
              {token.root ? formatRootSpaced(token.root) : "\u00A0"}
            </span>
          )}
        </button>
        {token.trailingPunct && <span className="punct-span">{token.trailingPunct}</span>}{" "}
      </span>
    );
  };

  const lineIndices = Array.from(new Set(passage.tokens.map((t) => t.lineIndex))).sort(
    (a, b) => a - b
  );
  const isPoetryLayout =
    passage.genre === "poetry" && passage.tokens.some((t) => t.hemistich === "ajuz");

  const canvasFontStyle = {
    fontFamily: FONT_VARS[settings.arabicFont],
    fontSize: `${settings.arabicFontSize}px`,
    lineHeight: settings.arabicLineHeight,
  } as React.CSSProperties;

  return (
    <section className="card-panel" aria-label="Interactive Arabic Passage Reader">
      <div className="reader-toolbar no-print">
        <div className="segmented" role="group" aria-label="Vocalization mode">
          <button
            type="button"
            id="tashkil-raw"
            className={`seg-btn ${settings.tashkilMode === "raw" ? "active" : ""}`}
            onClick={() => onUpdateSettings({ ...settings, tashkilMode: "raw" })}
          >
            Unvoweled
          </button>
          <button
            type="button"
            id="tashkil-endings"
            className={`seg-btn ${settings.tashkilMode === "endings" ? "active" : ""}`}
            onClick={() => onUpdateSettings({ ...settings, tashkilMode: "endings" })}
          >
            Case Endings
          </button>
          <button
            type="button"
            id="tashkil-full"
            className={`seg-btn ${settings.tashkilMode === "full" ? "active" : ""}`}
            onClick={() => onUpdateSettings({ ...settings, tashkilMode: "full" })}
          >
            Full Tashkīl
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", position: "relative" }}>
          <button
            type="button"
            id="btn-start-quiz"
            className={`icon-btn ${quizOpen ? "btn-active-pill" : ""}`}
            onClick={() => (quizOpen ? exitQuiz() : startQuiz())}
            disabled={quizTokens.length === 0}
            title="Test yourself on iʿrāb case endings"
          >
            <GraduationCap size={14} />
            <span>{quizOpen ? "Exit Quiz" : "Iʿrāb Quiz"}</span>
          </button>

          <button
            type="button"
            id="btn-type-menu"
            className="icon-btn"
            onClick={() => setShowTypeMenu((v) => !v)}
            aria-expanded={showTypeMenu}
            title="Customize typography & visual aids"
          >
            <Type size={14} />
            <span>Aa</span>
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={() => window.print()}
            aria-label="Print study sheet"
            title="Print clean study sheet"
          >
            <Printer size={14} />
          </button>

          {showTypeMenu && (
            <div className="type-popover" role="dialog" aria-label="Reading typography settings">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <strong style={{ fontSize: 13 }}>Reading Customizer</strong>
                <button type="button" onClick={() => setShowTypeMenu(false)} aria-label="Close">
                  <X size={14} />
                </button>
              </div>

              <div className="popover-field">
                <label className="field-label" htmlFor="font-family-select">Arabic Font</label>
                <select
                  id="font-family-select"
                  className="select-input"
                  value={settings.arabicFont}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      arabicFont: e.target.value as ArabicFontChoice,
                    })
                  }
                >
                  <option value="amiri">Amiri (Classical Naskh)</option>
                  <option value="noto-naskh">Noto Naskh Arabic (Crisp Book)</option>
                  <option value="plex-arabic">IBM Plex Sans Arabic (Modern)</option>
                </select>
              </div>

              <div className="popover-field">
                <label className="field-label" htmlFor="font-size-range">
                  Font Size <span className="mono">{settings.arabicFontSize}px</span>
                </label>
                <input
                  id="font-size-range"
                  type="range"
                  min={22}
                  max={44}
                  step={1}
                  value={settings.arabicFontSize}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, arabicFontSize: Number(e.target.value) })
                  }
                  style={{ width: "100%" }}
                />
              </div>

              <div className="popover-field">
                <label className="field-label" htmlFor="line-height-range">
                  Line Spacing <span className="mono">{settings.arabicLineHeight.toFixed(2)}</span>
                </label>
                <input
                  id="line-height-range"
                  type="range"
                  min={1.8}
                  max={2.9}
                  step={0.05}
                  value={settings.arabicLineHeight}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, arabicLineHeight: Number(e.target.value) })
                  }
                  style={{ width: "100%" }}
                />
              </div>

              <div className="toggle-stack">
                <label className="check-row">
                  <input
                    type="checkbox"
                    checked={settings.showPosColors}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, showPosColors: e.target.checked })
                    }
                  />
                  <span>POS underlines (noun / verb / particle)</span>
                </label>
                <label className="check-row">
                  <input
                    type="checkbox"
                    checked={settings.showCaseColors}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, showCaseColors: e.target.checked })
                    }
                  />
                  <span>Color-code case/mood (rafʿ / naṣb / jarr / jazm)</span>
                </label>
                <label className="check-row">
                  <input
                    type="checkbox"
                    checked={settings.showInlineRoots}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, showInlineRoots: e.target.checked })
                    }
                  />
                  <span>Show inline root hints under words</span>
                </label>
                <label className="check-row">
                  <input
                    type="checkbox"
                    checked={settings.showUrduBridges}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, showUrduBridges: e.target.checked })
                    }
                  />
                  <span>Show Urdu cognate bridges</span>
                </label>
              </div>
            </div>
          )}
        </div>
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

      {quizOpen && currentQuizToken && (
        <div className="quiz-banner no-print">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <div>
              <span className="badge badge-ai" style={{ marginRight: 8 }}>
                Question {quizIdx + 1} / {quizTokens.length}
              </span>
              <span style={{ fontSize: 13.5, fontWeight: 600 }}>
                What is the grammatical case / mood of{" "}
                <span className="ar-display" style={{ fontSize: 22, color: "var(--accent-primary)" }}>
                  {stripTashkil(currentQuizToken.surface)}
                </span>{" "}
                here?
              </span>
            </div>
            <span className="mono" style={{ fontSize: 12, color: "var(--text-muted)" }}>
              Score: {quizScore.right}/{quizScore.total}
            </span>
          </div>

          <div className="quiz-options">
            {CASE_OPTIONS.map((opt) => {
              const isPicked = quizChoice === opt.value;
              const isCorrect = opt.value === currentQuizToken.caseOrMood;
              const cls = quizChoice
                ? isCorrect
                  ? "quiz-opt correct"
                  : isPicked
                  ? "quiz-opt wrong"
                  : "quiz-opt"
                : "quiz-opt";
              return (
                <button
                  key={opt.value}
                  type="button"
                  className={cls}
                  disabled={Boolean(quizChoice)}
                  onClick={() => handleQuizAnswer(opt.value)}
                >
                  <span>{opt.label}</span>
                  <span className="ar-ui" style={{ fontSize: 12 }}>{opt.ar}</span>
                </button>
              );
            })}
          </div>

          {quizChoice && (
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginTop: 10 }}>
              <div style={{ fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.45, flex: 1 }}>
                <strong style={{ color: quizChoice === currentQuizToken.caseOrMood ? "var(--accent-emerald)" : "var(--accent-terracotta)" }}>
                  {quizChoice === currentQuizToken.caseOrMood ? "Correct!" : `Answer: ${currentQuizToken.caseOrMood}`}
                </strong>{" "}
                — {currentQuizToken.irabRoleEn}. {currentQuizToken.explanation}
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                {quizChoice !== currentQuizToken.caseOrMood && onSaveCard && !missedSaved && (
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ height: 32, fontSize: 12 }}
                    onClick={() => {
                      onSaveCard(currentQuizToken, "irab");
                      setMissedSaved(true);
                    }}
                  >
                    <BookmarkPlus size={13} /> Save to SM-2
                  </button>
                )}
                <button
                  type="button"
                  className="btn-primary"
                  style={{ height: 32, fontSize: 12.5 }}
                  onClick={nextQuizQuestion}
                >
                  {quizIdx + 1 < quizTokens.length ? "Next Word →" : "Finish Quiz"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {notice && !quizOpen && (
        <div className="notice-bar no-print" role="status">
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

      <div className={`reading-canvas ${settings.showPosColors ? "pos-colors" : ""}`}>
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
                  <div className="hemistich" style={{ ...canvasFontStyle, fontSize: `min(${settings.arabicFontSize}px, 27px)` }}>
                    {sadr.map(renderTokenButton)}
                  </div>
                  <div className="bayt-divider" aria-hidden="true">
                    ✦
                  </div>
                  <div className="hemistich" style={{ ...canvasFontStyle, fontSize: `min(${settings.arabicFontSize}px, 27px)` }}>
                    {ajuz.map(renderTokenButton)}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="prose-flow" style={canvasFontStyle}>
            {passage.tokens.map(renderTokenButton)}
          </div>
        )}
      </div>

      <div className="pos-legend no-print">
        <div className="legend-items">
          {settings.showCaseColors ? (
            <>
              <span className="legend-dot"><span className="swatch swatch-raf" /> Rafʿ</span>
              <span className="legend-dot"><span className="swatch swatch-nasb" /> Naṣb</span>
              <span className="legend-dot"><span className="swatch swatch-jarr" /> Jarr</span>
              <span className="legend-dot"><span className="swatch swatch-jazm" /> Jazm</span>
            </>
          ) : (
            <>
              <span className="legend-dot"><span className="swatch swatch-noun" /> Noun (اسم)</span>
              <span className="legend-dot"><span className="swatch swatch-verb" /> Verb (فعل)</span>
              <span className="legend-dot"><span className="swatch swatch-particle" /> Particle (حرف)</span>
              <span className="legend-dot"><span className="swatch swatch-root" /> Shared root</span>
            </>
          )}
        </div>
        <span>
          {passage.tokens.length} tokens · ← / → keys step words
        </span>
      </div>
    </section>
  );
}
