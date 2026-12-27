"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Sparkles } from "lucide-react";
import { CURATED_PASSAGES } from "@/lib/curated/passages";
import {
  AnalysisResult,
  LogicNode,
  PassageGenre,
  TokenAnalysis,
  TokenOverride,
  UserSettings,
} from "@/lib/schemas";
import {
  DEFAULT_SETTINGS,
  addReviewCard,
  deleteFromHistory,
  loadHistory,
  loadOverrides,
  loadReviewCards,
  loadSettings,
  saveSettings,
  saveToHistory,
  saveTokenOverride,
} from "@/lib/storage";
import { buildCardFromToken } from "@/lib/sm2";
import { analyzeLocally } from "@/lib/arabic/local-analyzer";
import { AppHeader } from "@/components/AppHeader";
import { PassageReader } from "@/components/PassageReader";
import { WordInspector } from "@/components/WordInspector";
import { LogicPanel } from "@/components/LogicPanel";
import { PasteModal } from "@/components/PasteModal";
import { SettingsDrawer } from "@/components/SettingsDrawer";

function applyOverrides(
  passage: AnalysisResult,
  overrides: Record<string, TokenOverride>
): AnalysisResult {
  const tokens = passage.tokens.map((tok) => {
    const key = `${passage.hash}:${tok.position}`;
    const ov = overrides[key];
    if (!ov) return tok;
    return {
      ...tok,
      root: ov.root !== undefined ? ov.root : tok.root,
      gloss: ov.gloss ?? tok.gloss,
      irabRoleEn: ov.irabRoleEn ?? tok.irabRoleEn,
      caseOrMood: ov.caseOrMood ?? tok.caseOrMood,
      explanation: ov.explanation ?? tok.explanation,
      verified: true,
    };
  });
  return { ...passage, tokens };
}

export default function HomePage() {
  const [basePassage, setBasePassage] = useState<AnalysisResult>(CURATED_PASSAGES[0]);
  const [selectedTokenId, setSelectedTokenId] = useState<string | null>(
    CURATED_PASSAGES[0].tokens[5]?.id || null
  );
  const [activeLogicNode, setActiveLogicNode] = useState<LogicNode | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [history, setHistory] = useState<AnalysisResult[]>([]);
  const [overrides, setOverrides] = useState<Record<string, TokenOverride>>({});
  const [dueCount, setDueCount] = useState<number>(0);

  const [pasteOpen, setPasteOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState<"settings" | "history" | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  const [quizHidingAnswer, setQuizHidingAnswer] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setSettings(loadSettings());
      setHistory(loadHistory());
      setOverrides(loadOverrides());
      const cards = loadReviewCards();
      const now = Date.now();
      setDueCount(cards.filter((c) => new Date(c.dueAt).getTime() <= now).length);
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const passage = useMemo(
    () => applyOverrides(basePassage, overrides),
    [basePassage, overrides]
  );

  const selectedToken = useMemo(
    () => passage.tokens.find((t) => t.id === selectedTokenId) || null,
    [passage.tokens, selectedTokenId]
  );

  const activeEngineLabel = useMemo(() => {
    if (settings.preferredProvider === "local") return "Offline rules only (no network)";
    if (settings.preferredProvider === "gemini" && settings.geminiApiKey)
      return `Gemini (${settings.geminiModel || "gemini-3.5-flash-lite"})`;
    if (settings.preferredProvider === "groq" && settings.groqApiKey) return "Groq Llama 3.3 70B (BYO key)";
    if (settings.preferredProvider === "openrouter" && settings.openrouterApiKey)
      return `OpenRouter (${settings.openrouterModel || ":free"})`;
    if (settings.preferredProvider === "custom" && settings.customBaseUrl)
      return `Custom / Ollama (${settings.customModel})`;
    if (settings.preferredProvider === "openai" && settings.openaiApiKey) return "OpenAI gpt-4o-mini (BYO key)";
    if (settings.geminiApiKey) return `Gemini (${settings.geminiModel || "gemini-3.5-flash-lite"})`;
    if (settings.groqApiKey) return "Groq Llama 3.3 70B (BYO key)";
    if (settings.openrouterApiKey) return `OpenRouter (${settings.openrouterModel || ":free"})`;
    if (settings.openaiApiKey) return "OpenAI gpt-4o-mini (BYO key)";
    return "Local grammar rules + live Mishkal / Wiktionary / al-nuqta / qurani.ai (no key)";
  }, [settings]);

  const handleSelectCurated = useCallback((item: AnalysisResult) => {
    setBasePassage(item);
    setActiveLogicNode(null);
    setNotice(null);
    setQuizHidingAnswer(false);
    const interesting =
      item.tokens.find((t) => t.root && t.balaghaNote) ||
      item.tokens.find((t) => t.root) ||
      item.tokens[0];
    setSelectedTokenId(interesting?.id || null);
  }, []);

  const handleSelectCuratedId = useCallback(
    (passageId: string) => {
      const found = CURATED_PASSAGES.find((p) => p.id === passageId);
      if (found) handleSelectCurated(found);
    },
    [handleSelectCurated]
  );

  const handleUpdateSettings = useCallback((next: UserSettings) => {
    setSettings(next);
    saveSettings(next);
  }, []);

  const handleSaveCard = useCallback(
    (token: TokenAnalysis, cardType: "root" | "irab" | "meaning" | "pattern"): boolean => {
      const contextLine = passage.tokens
        .filter((t) => t.lineIndex === token.lineIndex)
        .map((t) => t.voweled)
        .join(" ");
      const card = buildCardFromToken({
        token,
        contextLine,
        passageTitle: passage.title,
        cardType,
      });
      const { cards, added } = addReviewCard(card);
      const now = Date.now();
      setDueCount(cards.filter((c) => new Date(c.dueAt).getTime() <= now).length);
      return added;
    },
    [passage.title, passage.tokens]
  );

  // RTL-aware keyboard shortcuts for rapid study
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (pasteOpen || drawerMode) return;

      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        const idx = passage.tokens.findIndex((t) => t.id === selectedTokenId);
        // RTL: ArrowLeft advances forward to the next Arabic word
        const delta = e.key === "ArrowLeft" ? 1 : -1;
        const nextIdx =
          idx === -1
            ? 0
            : (idx + delta + passage.tokens.length) % passage.tokens.length;
        setSelectedTokenId(passage.tokens[nextIdx]?.id || null);
      } else if (e.key === "1") {
        handleUpdateSettings({ ...settings, tashkilMode: "raw" });
      } else if (e.key === "2") {
        handleUpdateSettings({ ...settings, tashkilMode: "endings" });
      } else if (e.key === "3") {
        handleUpdateSettings({ ...settings, tashkilMode: "full" });
      } else if (e.key.toLowerCase() === "p") {
        e.preventDefault();
        setAnalyzeError(null);
        setPasteOpen(true);
      } else if (e.key.toLowerCase() === "s" && selectedToken) {
        handleSaveCard(selectedToken, selectedToken.root ? "root" : "meaning");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    drawerMode,
    handleSaveCard,
    handleUpdateSettings,
    passage.tokens,
    pasteOpen,
    selectedToken,
    selectedTokenId,
    settings,
  ]);

  const handleAnalyzeCustom = async (payload: {
    text: string;
    title?: string;
    genre?: PassageGenre;
  }) => {
    setAnalyzing(true);
    setAnalyzeError(null);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (settings.geminiApiKey.trim()) {
        headers["x-gemini-key"] = settings.geminiApiKey.trim();
        headers["x-gemini-model"] = settings.geminiModel.trim() || "gemini-3.5-flash-lite";
      }
      if (settings.openaiApiKey.trim()) headers["x-openai-key"] = settings.openaiApiKey.trim();
      if (settings.groqApiKey.trim()) headers["x-groq-key"] = settings.groqApiKey.trim();
      if (settings.openrouterApiKey.trim()) {
        headers["x-openrouter-key"] = settings.openrouterApiKey.trim();
        headers["x-openrouter-model"] = settings.openrouterModel.trim();
      }
      if (settings.preferredProvider === "custom" && settings.customBaseUrl.trim()) {
        headers["x-custom-base-url"] = settings.customBaseUrl.trim();
        headers["x-custom-model"] = settings.customModel.trim();
        if (settings.customApiKey.trim()) headers["x-custom-key"] = settings.customApiKey.trim();
      }

      const res = await fetch("/api/analyze", {
        method: "POST",
        headers,
        body: JSON.stringify({
          ...payload,
          provider: settings.preferredProvider,
        }),
      });
      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        throw new Error(`Unexpected HTTP ${res.status} response from /api/analyze.`);
      }
      const data = await res.json();
      if (!res.ok) {
        setAnalyzeError(data.error || "Could not analyze passage.");
        return;
      }

      const result = data.result as AnalysisResult;
      setBasePassage(result);
      setActiveLogicNode(null);
      setNotice(data.notice || null);
      const firstInteresting =
        result.tokens.find((t) => t.subPos === "dual" || t.root) || result.tokens[0];
      setSelectedTokenId(firstInteresting?.id || null);

      if (result.engine !== "curated") {
        setHistory(saveToHistory(result));
      }
      setPasteOpen(false);
    } catch (err) {
      const hasExplicitKey =
        Boolean(settings.geminiApiKey.trim()) ||
        Boolean(settings.openaiApiKey.trim()) ||
        Boolean(settings.groqApiKey.trim()) ||
        Boolean(settings.openrouterApiKey.trim()) ||
        settings.preferredProvider === "custom";
      if (!hasExplicitKey) {
        const localResult = analyzeLocally(payload.text, {
          title: payload.title,
          genre: payload.genre,
        });
        setBasePassage(localResult);
        setActiveLogicNode(null);
        setNotice("Analyzed directly in your browser using rule-based grammar parsing (offline fallback).");
        const firstInteresting =
          localResult.tokens.find((t) => t.root) || localResult.tokens[0];
        setSelectedTokenId(firstInteresting?.id || null);
        setHistory(saveToHistory(localResult));
        setPasteOpen(false);
      } else {
        setAnalyzeError(err instanceof Error ? err.message : "Network error while analyzing.");
      }
    } finally {
      setAnalyzing(false);
    }
  };

  const handleLiveGlossResolved = useCallback((tokenId: string, gloss: string) => {
    setBasePassage((prev) => ({
      ...prev,
      tokens: prev.tokens.map((t) =>
        t.id === tokenId &&
        (t.gloss.startsWith("Fetching live") ||
          t.gloss.startsWith("No offline entry") ||
          t.gloss.startsWith("Offline mode"))
          ? { ...t, gloss }
          : t
      ),
    }));
  }, []);

  const handleSaveOverride = (token: TokenAnalysis, override: TokenOverride) => {
    const key = `${passage.hash}:${token.position}`;
    const next = saveTokenOverride(key, override);
    setOverrides(next);
  };

  return (
    <>
      <AppHeader
        dueCount={dueCount}
        historyCount={history.length}
        onOpenHistory={() => setDrawerMode("history")}
        onOpenSettings={() => setDrawerMode("settings")}
        onSelectCuratedId={handleSelectCuratedId}
      />

      <main className="page-container">
        <div className="studio-hero no-print">
          <div>
            <div className="hero-eyebrow">Classical Arabic Morphology · Iʿrāb · Ṣarf · Manṭiq</div>
            <h1 className="hero-title">Read Arabic like a formal system.</h1>
            <p className="hero-sub">
              Paste any prose, poetry, or logical text to unpack roots, compound clitics, Form I–X patterns, and <em>iʿrāb</em> — with auto-fetched Wiktionary, classical lexicons (<em>Kitāb al-ʿAyn</em>, <em>Lisān</em>), Semitic cognates, and Quranic corpus stats displayed right inside the inspector.
            </p>
          </div>
          <div className="hero-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                setAnalyzeError(null);
                setPasteOpen(true);
              }}
              id="btn-open-paste"
            >
              <Plus size={16} />
              <span>Paste Arabic Text</span>
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setDrawerMode("settings")}
            >
              <Sparkles size={14} />
              <span>AI &amp; Backup</span>
            </button>
          </div>
        </div>

        <div className="passage-strip no-print" role="list" aria-label="Curated Classical Library">
          {CURATED_PASSAGES.map((item) => {
            const isActive = basePassage.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="listitem"
                id={`preset-${item.id}`}
                className={`passage-chip ${isActive ? "active" : ""}`}
                onClick={() => handleSelectCurated(item)}
              >
                <span className="passage-chip-meta">
                  <span>{item.genre}</span>
                  <span>·</span>
                  <span>{item.tokens.length} words</span>
                </span>
                <span className="passage-chip-title">{item.author || item.title}</span>
              </button>
            );
          })}
        </div>

        <div className="workspace-grid">
          <div>
            <PassageReader
              passage={passage}
              selectedTokenId={selectedTokenId}
              onSelectToken={(tok) => setSelectedTokenId(tok.id)}
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              activeLogicNode={activeLogicNode}
              notice={notice}
              onOpenSettings={() => setDrawerMode("settings")}
              onSaveCard={handleSaveCard}
              onQuizSpoilerChange={setQuizHidingAnswer}
            />

            <LogicPanel
              passage={passage}
              activeLogicNode={activeLogicNode}
              onSelectLogicNode={setActiveLogicNode}
            />
          </div>

          {quizHidingAnswer ? (
            <aside className="card-panel inspector-sticky" aria-label="Word Inspector hidden during quiz">
              <div className="inspector-empty">
                <div className="inspector-empty-ar">؟</div>
                <h3 style={{ margin: "0 0 6px", fontFamily: "var(--font-serif)", fontSize: 19 }}>
                  Answer hidden during quiz
                </h3>
                <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.55 }}>
                  Choose <strong>Rafʿ</strong>, <strong>Naṣb</strong>, <strong>Jarr</strong>, <strong>Jazm</strong>, or <strong>Mabnī</strong> in the reader to reveal the full morphological &amp; iʿrāb breakdown.
                </p>
              </div>
            </aside>
          ) : (
            <WordInspector
              key={`${passage.hash}-${selectedToken?.id ?? "empty"}`}
              passage={passage}
              token={selectedToken}
              showUrduBridges={settings.showUrduBridges}
              autoLookup={settings.autoLookup}
              onSelectToken={(tok) => setSelectedTokenId(tok.id)}
              onSaveCard={handleSaveCard}
              onSaveOverride={handleSaveOverride}
              onLiveGlossResolved={handleLiveGlossResolved}
            />
          )}
        </div>
      </main>

      <footer className="app-footer no-print">
        Bayān Lab · Offline-first classical Arabic study studio · References link to Doha Historical Dictionary, al-nuqta Classical Lexicons, Almaany, Hans Wehr, Sharjah Historical Dictionary, Ejtaal Mawrid Reader &amp; Wiktionary.
      </footer>

      <PasteModal
        open={pasteOpen}
        loading={analyzing}
        error={analyzeError}
        activeEngineLabel={activeEngineLabel}
        onClose={() => setPasteOpen(false)}
        onSubmit={handleAnalyzeCustom}
      />

      <SettingsDrawer
        mode={drawerMode}
        settings={settings}
        history={history}
        onClose={() => setDrawerMode(null)}
        onUpdateSettings={handleUpdateSettings}
        onSelectHistory={(item) => {
          setBasePassage(item);
          setSelectedTokenId(item.tokens[0]?.id || null);
          setActiveLogicNode(null);
          setNotice("Loaded from local analysis history.");
        }}
        onDeleteHistory={(hash) => setHistory(deleteFromHistory(hash))}
        onDataImported={(restored) => {
          setHistory(restored.history);
          setSettings(restored.settings);
          setOverrides(loadOverrides());
          const cards = loadReviewCards();
          setDueCount(cards.filter((c) => new Date(c.dueAt).getTime() <= Date.now()).length);
        }}
      />
    </>
  );
}
