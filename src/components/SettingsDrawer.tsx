"use client";

import { KeyRound, Trash2, X } from "lucide-react";
import { AnalysisResult, UserSettings } from "@/lib/schemas";

interface SettingsDrawerProps {
  mode: "settings" | "history" | null;
  settings: UserSettings;
  history: AnalysisResult[];
  onClose: () => void;
  onUpdateSettings: (next: UserSettings) => void;
  onSelectHistory: (item: AnalysisResult) => void;
  onDeleteHistory: (hash: string) => void;
}

export function SettingsDrawer({
  mode,
  settings,
  history,
  onClose,
  onUpdateSettings,
  onSelectHistory,
  onDeleteHistory,
}: SettingsDrawerProps) {
  if (!mode) return null;

  return (
    <div className="drawer-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="drawer-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">
            {mode === "settings" ? "Settings & AI Keys" : "Analysis History"}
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
                  <KeyRound size={13} /> Privacy-first BYO keys
                </strong>
                <p style={{ margin: "6px 0 0" }}>
                  Keys entered here are stored <strong>only in your browser&apos;s localStorage</strong> and sent per-request to <code>/api/analyze</code>. Without a key, Bayān Lab still runs offline using the built-in morphological stemmer and classical lexicon.
                </p>
              </div>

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
                  <option value="auto">Auto (use AI key if present, else local)</option>
                  <option value="local">Local Morphological Engine only (free, instant)</option>
                  <option value="gemini">Gemini 2.5 Flash</option>
                  <option value="openai">OpenAI gpt-4o-mini</option>
                </select>
              </div>

              <div>
                <label className="field-label" htmlFor="setting-gemini">
                  Gemini API Key (optional)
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

              <div className="note-callout">
                <strong>Self-hosting tip:</strong> You can also set <code>GEMINI_API_KEY</code> or <code>OPENAI_API_KEY</code> in <code>.env.local</code> (or Vercel project env vars) instead of entering keys in the browser.
              </div>
            </>
          ) : history.length === 0 ? (
            <p style={{ margin: 0, fontSize: 13.5, color: "var(--text-secondary)", lineHeight: 1.55 }}>
              Custom texts you analyze are saved locally here so you can reopen them instantaneously without hitting an API again.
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
