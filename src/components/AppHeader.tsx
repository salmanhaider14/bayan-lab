"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, History, Layers, Moon, Settings, Sparkles, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";

interface AppHeaderProps {
  dueCount?: number;
  onOpenSettings?: () => void;
  onOpenHistory?: () => void;
  historyCount?: number;
}

export function AppHeader({
  dueCount = 0,
  onOpenSettings,
  onOpenHistory,
  historyCount = 0,
}: AppHeaderProps) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="app-header">
      <div className="header-inner">
        <Link href="/" className="brand" aria-label="Bayān Lab Home">
          <span className="brand-mark" aria-hidden="true">
            ب
          </span>
          <span className="brand-text">
            <span className="brand-title">Bayān Lab</span>
            <span className="brand-sub">مُختَبَرُ البَيَانِ · Arabic Reader</span>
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
  );
}
