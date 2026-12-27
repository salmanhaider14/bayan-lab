"use client";

import { useState } from "react";
import { Loader2, Sparkles, X } from "lucide-react";
import { PassageGenre } from "@/lib/schemas";

interface PasteModalProps {
  open: boolean;
  loading: boolean;
  error: string | null;
  activeEngineLabel: string;
  onClose: () => void;
  onSubmit: (payload: { text: string; title?: string; genre?: PassageGenre }) => void;
}

const QUICK_SNIPPETS = [
  {
    label: "لو كان لي قلبان",
    text: "لو كان لي قلبان عشت بواحد ... وتركت قلبا في هواك يعذب",
    genre: "poetry" as PassageGenre,
  },
  {
    label: "Al-Jāḥiẓ (Prose)",
    text: "إن البيان اسم جامع لكل شيء كشف لك قناع المعنى، وهتك الحجب دون الضمير، حتى يفضي السامع إلى حقيقته.",
    genre: "prose" as PassageGenre,
  },
  {
    label: "Poetry (Verse)",
    text: "إذا غامرت في شرف مروم ... فلا تقنع بما دون النجوم",
    genre: "poetry" as PassageGenre,
  },
  {
    label: "Logic (Syllogism)",
    text: "كل جسم متحرك فهو متغير، والعلم في النفس حركة معنوية، فهو قابل للنمو والكمال.",
    genre: "logic" as PassageGenre,
  },
];

export function PasteModal({
  open,
  loading,
  error,
  activeEngineLabel,
  onClose,
  onSubmit,
}: PasteModalProps) {
  const [text, setText] = useState("");
  const [title, setTitle] = useState("");
  const [genre, setGenre] = useState<PassageGenre | "auto">("auto");

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || loading) return;
    onSubmit({
      text: text.trim(),
      title: title.trim() || undefined,
      genre: genre === "auto" ? undefined : genre,
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="paste-modal-title">
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <h2 id="paste-modal-title" className="modal-title">
              Analyze Any Arabic Passage
            </h2>
            <p style={{ margin: "2px 0 0", fontSize: 12.5, color: "var(--text-muted)" }}>
              Active engine: <strong>{activeEngineLabel}</strong>
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <label className="field-label" htmlFor="arabic-paste-input" style={{ margin: 0 }}>
                Arabic text (use <code>...</code> to split poetry hemistichs)
              </label>
              <span className="mono" style={{ fontSize: 11, color: "var(--text-muted)" }}>
                {text.length}/2500
              </span>
            </div>
            <textarea
              id="arabic-paste-input"
              className="text-area text-area-ar"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="اكتب أو الصق أي نص عربي هنا..."
              maxLength={2500}
              required
            />
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
              {QUICK_SNIPPETS.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  className="btn-secondary"
                  style={{ height: 28, padding: "0 10px", fontSize: 12 }}
                  onClick={() => {
                    setText(s.text);
                    setGenre(s.genre);
                  }}
                >
                  Try: {s.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 12 }}>
            <div>
              <label className="field-label" htmlFor="passage-title-input">
                Title (optional)
              </label>
              <input
                id="passage-title-input"
                className="text-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Excerpt from Al-Bukhala"
              />
            </div>
            <div>
              <label className="field-label" htmlFor="passage-genre-select">
                Format
              </label>
              <select
                id="passage-genre-select"
                className="select-input"
                value={genre}
                onChange={(e) => setGenre(e.target.value as PassageGenre | "auto")}
              >
                <option value="auto">Auto-detect</option>
                <option value="prose">Classical Prose (نثر)</option>
                <option value="poetry">Poetry / Bayt (شعر)</option>
                <option value="logic">Logic / Philosophy (منطق)</option>
                <option value="modern">Modern Fuṣḥā</option>
              </select>
            </div>
          </div>

          {error && <div className="error-text">{error}</div>}

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={loading || !text.trim()}
              id="btn-submit-analyze"
            >
              {loading ? <Loader2 size={15} className="spin" /> : <Sparkles size={15} />}
              <span>{loading ? "Analyzing..." : "Break Down Text"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
