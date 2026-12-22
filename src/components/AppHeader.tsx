"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  History,
  Layers,
  Moon,
  Search,
  Settings,
  Sparkles,
  Sun,
  Table2,
  WifiOff,
} from "lucide-react";
import { useTheme } from "./ThemeProvider";
import { CommandPalette } from "./CommandPalette";

interface AppHeaderProps {
  dueCount?: number;
  onOpenSettings?: () => void;
  onOpenHistory?: () => void;
  historyCount?: number;
  onSelectCuratedId?: (passageId: string) => void;
}

export function AppHeader({
  dueCount = 0,
  onOpenSettings,
  onOpenHistory,
  historyCount = 0,
  onSelectCuratedId,
}: AppHeaderProps) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [cmdOpen, setCmdOpen] = useState(false);
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    const syncOnline = () => setIsOffline(!navigator.onLine);
    const id = window.setTimeout(syncOnline, 0);
    window.addEventListener("online", syncOnline);
    window.addEventListener("offline", syncOnline);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("online", syncOnline);
      window.removeEventListener("offline", syncOnline);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      } else if (e.key === "Escape" && cmdOpen) {
        setCmdOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cmdOpen]);

  return (
    <>
      <header className="app-header">
        <div className="header-inner">
          <Link href="/" className="brand" aria-label="Bayān Lab Home">
            <span className="brand-mark" aria-hidden="true">
              ب
            </span>
            <span className="brand-text">
              <span className="brand-title">Bayān Lab</span>
              <span className="brand-sub">مُختَبَرُ البَيَانِ · Offline-First</span>
            </span>
          </Link>

          <nav className="header-nav" aria-label="Primary Navigation">
            <Link
              href="/"
              className={`nav-link ${pathname === "/" ? "active" : ""}`}
              id="nav-studio"
            >
              <BookOpen size={14} />
              <span>Studio</span>
            </Link>
            <Link
              href="/roots"
              className={`nav-link ${pathname === "/roots" ? "active" : ""}`}
              id="nav-roots"
            >
              <Layers size={14} />
              <span>Roots</span>
            </Link>
            <Link
              href="/sarf"
              className={`nav-link ${pathname === "/sarf" ? "active" : ""}`}
              id="nav-sarf"
            >
              <Table2 size={14} />
              <span>Ṣarf</span>
            </Link>
            <Link
              href="/review"
              className={`nav-link ${pathname === "/review" ? "active" : ""}`}
              id="nav-review"
            >
              <Sparkles size={14} />
              <span>Review</span>
              {dueCount > 0 && <span className="due-dot">{dueCount}</span>}
            </Link>
          </nav>

          <div className="header-actions">
            {isOffline && (
              <span className="badge badge-local" title="Offline mode — local lexicon & stemmer active">
                <WifiOff size={12} /> Offline
              </span>
            )}
            <button
              type="button"
              className="icon-btn"
              onClick={() => setCmdOpen(true)}
              aria-label="Quick search (Ctrl+K)"
              id="btn-open-cmd"
              title="Quick offline dictionary & root search (Ctrl/Cmd + K)"
            >
              <Search size={14} />
              <span className="cmd-kbd mono">⌘K</span>
            </button>
            {onOpenHistory && (
              <button
                type="button"
                className="icon-btn"
                onClick={onOpenHistory}
                aria-label="Open passage history"
                id="btn-open-history"
              >
                <History size={15} />
                {historyCount > 0 && <span className="mono">{historyCount}</span>}
              </button>
            )}
            {onOpenSettings && (
              <button
                type="button"
                className="icon-btn"
                onClick={onOpenSettings}
                aria-label="Open settings and API keys"
                id="btn-open-settings"
              >
                <Settings size={15} />
              </button>
            )}
            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              id="btn-toggle-theme"
            >
              {theme === "light" ? <Moon size={15} /> : <Sun size={15} />}
            </button>
          </div>
        </div>
      </header>

      <CommandPalette
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        onSelectPassage={onSelectCuratedId}
      />
    </>
  );
}
