"use client";

import { useRef, useState } from "react";
import { Download, KeyRound, Keyboard, Trash2, Upload, X } from "lucide-react";
import { AnalysisResult, UserSettings } from "@/lib/schemas";
import { exportAllDataAsJson, importAllDataFromJson } from "@/lib/storage";

interface SettingsDrawerProps {
  mode: "settings" | "history" | null;
  settings: UserSettings;
  history: AnalysisResult[];
  onClose: () => void;
  onUpdateSettings: (next: UserSettings) => void;
  onSelectHistory: (item: AnalysisResult) => void;
  onDeleteHistory: (hash: string) => void;
  onDataImported?: (data: {
    history: AnalysisResult[];
    settings: UserSettings;
  }) => void;
}

export function SettingsDrawer({
  mode,
  settings,
  history,
  onClose,
  onUpdateSettings,
  onSelectHistory,
  onDeleteHistory,
  onDataImported,
}: SettingsDrawerProps) {
  const [backupMsg, setBackupMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  if (!mode) return null;

  const handleExport = () => {
    const json = exportAllDataAsJson();
    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bayan-lab-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMsg("Backup exported (API keys excluded for safety).");
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const restored = importAllDataFromJson(text);
      onDataImported?.({ history: restored.history, settings: restored.settings });
      setBackupMsg(`Restored ${restored.cards.length} cards & ${restored.history.length} saved passages.`);
    } catch (err) {
      setBackupMsg(err instanceof Error ? err.message : "Could not import backup file.");
    }
    e.target.value = "";
  };

  return (
    <div className="drawer-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="drawer-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            {mode === "settings" ? "Settings, Backup & AI" : "Analysis History"}
          </h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close drawer">
            <X size={16} />
          </button>
        </div>

        <div className="modal-body" style={{ flex: 1 }}>
          {mode === "settings" ? (
            <>
              <div className="note-callout" style={{ marginTop: 0 }}>
                <strong style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <KeyRound size={13} /> Zero-key live mode + free AI tiers
                </strong>
                <p style={{ margin: "6px 0 0" }}>
                  Works with <strong>no key at all</strong> using our grammar engine + Mishkal + Wiktionary + al-nuqta + qurani.ai. Want full contextual <em>iʿrāb</em> &amp; <em>manṭiq</em> trees? Add a free key from <strong>Google AI Studio (Gemini)</strong>, <strong>Groq</strong>, <strong>OpenRouter (:free models)</strong>, or point to local <strong>Ollama</strong>. Keys stay strictly in your browser&apos;s <code>localStorage</code>.
                </p>
              </div>

              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 10,
                  padding: "10px 12px",
                  borderRadius: "var(--radius-sm)",
                  border: "1px solid var(--border-subtle)",
                  background: "var(--bg-elevated)",
                  fontSize: 13,
                  cursor: "pointer",
                }}
              >
                <span>
                  <strong>Auto-fetch live lexicons on click</strong>
                  <span style={{ display: "block", fontSize: 11.5, color: "var(--text-muted)" }}>
                    Loads Wiktionary, Kitāb al-ʿAyn / Lisān, cognates &amp; Quranic stats automatically inside the inspector.
                  </span>
                </span>
                <input
                  type="checkbox"
                  checked={settings.autoLookup}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, autoLookup: e.target.checked })
                  }
                />
              </label>

              <div>
                <label className="field-label" htmlFor="setting-provider">
                  Preferred Analysis Engine
                </label>
                <select
                  id="setting-provider"
                  className="select-input"
                  value={settings.preferredProvider}
                  onChange={(e) =>
                    onUpdateSettings({
                      ...settings,
                      preferredProvider: e.target.value as UserSettings["preferredProvider"],
                    })
                  }
                >
                  <option value="auto">Auto (AI key if set → else rules + live APIs)</option>
                  <option value="local">Offline rules only (no network requests)</option>
                  <option value="gemini">Gemini Helium / 3.5 Flash-Lite (free tier)</option>
                  <option value="groq">Groq Llama 3.3 70B (free tier available)</option>
                  <option value="openrouter">OpenRouter (:free models supported)</option>
                  <option value="custom">Local Ollama / Custom OpenAI-compatible</option>
                  <option value="openai">OpenAI gpt-4o-mini</option>
                </select>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, alignItems: "end" }}>
                <div>
                  <label className="field-label" htmlFor="setting-gemini">
                    Gemini API Key
                  </label>
                  <input
                    id="setting-gemini"
                    type="password"
                    className="text-input mono"
                    value={settings.geminiApiKey}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, geminiApiKey: e.target.value })
                    }
                    placeholder="AIza..."
                    autoComplete="off"
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="setting-gemini-model">
                    Gemini Model
                  </label>
                  <input
                    id="setting-gemini-model"
                    list="gemini-model-options"
                    className="text-input mono"
                    value={settings.geminiModel}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, geminiModel: e.target.value })
                    }
                    placeholder="gemini-3.5-flash-lite"
                  />
                  <datalist id="gemini-model-options">
                    <option value="gemini-3.5-flash-lite" />
                    <option value="gemini-helium" />
                    <option value="gemini-3.6-flash" />
                  </datalist>
                </div>
              </div>

              <div>
                <label className="field-label" htmlFor="setting-groq">
                  Groq API Key (free tier, super fast)
                </label>
                <input
                  id="setting-groq"
                  type="password"
                  className="text-input mono"
                  value={settings.groqApiKey}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, groqApiKey: e.target.value })
                  }
                  placeholder="gsk_..."
                  autoComplete="off"
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, alignItems: "end" }}>
                <div>
                  <label className="field-label" htmlFor="setting-openrouter">
                    OpenRouter Key
                  </label>
                  <input
                    id="setting-openrouter"
                    type="password"
                    className="text-input mono"
                    value={settings.openrouterApiKey}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, openrouterApiKey: e.target.value })
                    }
                    placeholder="sk-or-..."
                    autoComplete="off"
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="setting-openrouter-model">
                    OpenRouter Model
                  </label>
                  <input
                    id="setting-openrouter-model"
                    className="text-input mono"
                    value={settings.openrouterModel}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, openrouterModel: e.target.value })
                    }
                    placeholder="meta-llama/llama-3.3-70b-instruct:free"
                  />
                </div>
              </div>

              <div>
                <label className="field-label" htmlFor="setting-openai">
                  OpenAI API Key (optional)
                </label>
                <input
                  id="setting-openai"
                  type="password"
                  className="text-input mono"
                  value={settings.openaiApiKey}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, openaiApiKey: e.target.value })
                  }
                  placeholder="sk-..."
                  autoComplete="off"
                />
              </div>

              <div className="inspector-section" style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: 12 }}>
                <div className="section-label">Local Ollama / Custom Endpoint</div>
                <div>
                  <label className="field-label" htmlFor="setting-custom-url">
                    Base URL (https:// or http://localhost)
                  </label>
                  <input
                    id="setting-custom-url"
                    className="text-input mono"
                    value={settings.customBaseUrl}
                    onChange={(e) =>
                      onUpdateSettings({ ...settings, customBaseUrl: e.target.value })
                    }
                    placeholder="http://localhost:11434/v1"
                  />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, alignItems: "end" }}>
                  <div>
                    <label className="field-label" htmlFor="setting-custom-model">
                      Model Name
                    </label>
                    <input
                      id="setting-custom-model"
                      className="text-input mono"
                      value={settings.customModel}
                      onChange={(e) =>
                        onUpdateSettings({ ...settings, customModel: e.target.value })
                      }
                      placeholder="qwen2.5:7b"
                    />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="setting-custom-key">
                      API Key (optional)
                    </label>
                    <input
                      id="setting-custom-key"
                      type="password"
                      className="text-input mono"
                      value={settings.customApiKey}
                      onChange={(e) =>
                        onUpdateSettings({ ...settings, customApiKey: e.target.value })
                      }
                      placeholder="(blank for Ollama)"
                      autoComplete="off"
                    />
                  </div>
                </div>
              </div>

              <div className="inspector-section" style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: 14 }}>
                <div className="section-label">Local Data Backup (JSON)</div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={handleExport}>
                    <Download size={14} /> Export Backup
                  </button>
                  <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => fileRef.current?.click()}>
                    <Upload size={14} /> Import Backup
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="application/json"
                    style={{ display: "none" }}
                    onChange={handleImportFile}
                  />
                </div>
                {backupMsg && (
                  <div style={{ fontSize: 12, color: "var(--accent-emerald)", marginTop: 4 }}>
                    {backupMsg}
                  </div>
                )}
              </div>

              <div className="inspector-section" style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: 14 }}>
                <div className="section-label">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                    <Keyboard size={12} /> Keyboard Shortcuts
                  </span>
                </div>
                <div className="shortcuts-grid">
                  <span><kbd className="mono">⌘/Ctrl + K</kbd> Quick dictionary</span>
                  <span><kbd className="mono">← / →</kbd> Next / prev word (RTL)</span>
                  <span><kbd className="mono">1 / 2 / 3</kbd> Tashkīl modes</span>
                  <span><kbd className="mono">S</kbd> Save word root to SM-2</span>
                  <span><kbd className="mono">P</kbd> Paste Arabic text</span>
                </div>
              </div>
            </>
          ) : history.length === 0 ? (
            <p style={{ margin: 0, fontSize: 13.5, color: "var(--text-secondary)", lineHeight: 1.55 }}>
              Custom texts you analyze are saved locally here so you can reopen them instantaneously offline without hitting an API again.
            </p>
          ) : (
            history.map((item) => (
              <div key={item.hash} className="history-item">
                <button
                  type="button"
                  style={{ flex: 1, textAlign: "left", minWidth: 0 }}
                  onClick={() => {
                    onSelectHistory(item);
                    onClose();
                  }}
                >
                  <div style={{ fontSize: 13.5, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {item.title}
                  </div>
                  <div style={{ fontSize: 11.5, color: "var(--text-muted)", marginTop: 2 }}>
                    {item.tokens.length} tokens · {item.engine} · {item.genre}
                  </div>
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  style={{ width: 32, height: 32, padding: 0 }}
                  onClick={() => onDeleteHistory(item.hash)}
                  aria-label="Delete from history"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
