import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { useAuth } from "../context/AuthContext";

const ICONS = {
  task: (
    <svg className="h-4 w-4 text-sky-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
    </svg>
  ),
  project: (
    <svg className="h-4 w-4 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
    </svg>
  ),
  user: (
    <svg className="h-4 w-4 text-violet-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  )
};

const highlight = (text, query) => {
  if (!query) return text;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="rounded bg-amber-200 px-0.5 text-amber-900">{text.slice(idx, idx + query.length)}</mark>
      {text.slice(idx + query.length)}
    </>
  );
};

const CommandPalette = ({ onClose }) => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const tasks = useSelector((s) => s.tasks.items);
  const projects = useSelector((s) => s.projects.items);
  const users = useSelector((s) => s.users.items);

  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const results = (() => {
    const q = query.toLowerCase().trim();
    if (!q) return [];
    const items = [];
    tasks
      .filter((t) => t.title.toLowerCase().includes(q) || t.status.toLowerCase().includes(q))
      .slice(0, 5)
      .forEach((t) => items.push({ type: "task", id: t.id, primary: t.title, secondary: t.status, href: `/tasks/${t.id}` }));
    projects
      .filter((p) => p.name.toLowerCase().includes(q))
      .slice(0, 5)
      .forEach((p) => items.push({ type: "project", id: p.id, primary: p.name, secondary: p.status, href: `/projects/${p.id}` }));
    if (currentUser?.role === "Admin") {
      users
        .filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
        .slice(0, 4)
        .forEach((u) => items.push({ type: "user", id: u.id, primary: u.name, secondary: u.role, href: `/users` }));
    }
    return items;
  })();

  useEffect(() => { setActiveIndex(0); }, [query]);

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActiveIndex((i) => Math.min(i + 1, results.length - 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setActiveIndex((i) => Math.max(i - 1, 0)); }
    if (e.key === "Enter" && results[activeIndex]) {
      navigate(results[activeIndex].href);
      onClose();
    }
    if (e.key === "Escape") onClose();
  };

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" />
      <motion.div
        className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-white/20 bg-white shadow-2xl"
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.96, opacity: 0 }}
        transition={{ duration: 0.15 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search input */}
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
          <svg className="h-5 w-5 shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            ref={inputRef}
            className="flex-1 bg-transparent text-slate-800 placeholder:text-slate-400 focus:outline-none"
            placeholder="Search tasks, projects, users…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-label="Command palette search"
          />
          <kbd className="hidden rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-400 sm:block">
            Esc
          </kbd>
        </div>

        {/* Results */}
        <div className="max-h-[360px] overflow-y-auto">
          {results.length === 0 && query && (
            <div className="px-4 py-8 text-center text-sm text-slate-400">No results for "{query}"</div>
          )}
          {results.length === 0 && !query && (
            <div className="px-4 py-6 text-center text-sm text-slate-400">Start typing to search…</div>
          )}
          {results.map((item, i) => (
            <button
              key={`${item.type}-${item.id}`}
              type="button"
              className={`flex w-full items-center gap-3 px-4 py-3 text-left transition ${
                i === activeIndex ? "bg-brand-50" : "hover:bg-slate-50"
              }`}
              onClick={() => { navigate(item.href); onClose(); }}
              onMouseEnter={() => setActiveIndex(i)}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100">
                {ICONS[item.type]}
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-slate-800">
                  {highlight(item.primary, query)}
                </div>
                <div className="mt-0.5 text-xs text-slate-400">{item.secondary}</div>
              </div>
              <span className="shrink-0 text-xs text-slate-300 capitalize">{item.type}</span>
            </button>
          ))}
        </div>

        {/* Footer hint */}
        <div className="flex items-center gap-4 border-t border-slate-100 bg-slate-50 px-4 py-2 text-xs text-slate-400">
          <span><kbd className="mr-1 rounded border border-slate-200 bg-white px-1">↑↓</kbd>Navigate</span>
          <span><kbd className="mr-1 rounded border border-slate-200 bg-white px-1">↵</kbd>Open</span>
          <span><kbd className="mr-1 rounded border border-slate-200 bg-white px-1">Esc</kbd>Close</span>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default CommandPalette;
