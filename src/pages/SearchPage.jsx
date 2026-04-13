import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/common/StatusBadge";

const FILTER_TABS = ["All", "Tasks", "Projects", "Users"];

const HighlightMatch = ({ text, query }) => {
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

const SearchPage = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [activeTab, setActiveTab] = useState("All");
  const [activeResultIndex, setActiveResultIndex] = useState(-1);
  const timeoutRef = useRef(null);

  const tasks = useSelector((state) => state.tasks.items);
  const projects = useSelector((state) => state.projects.items);
  const users = useSelector((state) => state.users.items);

  const debounceUpdate = useCallback(
    (value) => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
      timeoutRef.current = window.setTimeout(() => {
        setDebouncedQuery(value);
        setSearchParams(value ? { q: value } : {});
      }, 300);
    },
    [setSearchParams]
  );

  useEffect(() => {
    debounceUpdate(query);
    return () => { if (timeoutRef.current) window.clearTimeout(timeoutRef.current); };
  }, [query, debounceUpdate]);

  const isAdmin = currentUser?.role === "Admin";

  const allResults = useMemo(() => {
    const normalized = debouncedQuery.toLowerCase();
    if (!normalized) return { tasks: [], projects: [], users: [] };
    return {
      tasks: tasks.filter((task) =>
        [task.title, task.description, task.priority, task.status].some((f) => f.toLowerCase().includes(normalized))
      ),
      projects: projects.filter((project) =>
        [project.name, project.description, project.status].some((f) => f.toLowerCase().includes(normalized))
      ),
      users: isAdmin
        ? users.filter((user) =>
            [user.name, user.email, user.role, user.title].some((f) => f.toLowerCase().includes(normalized))
          )
        : []
    };
  }, [debouncedQuery, tasks, projects, users, isAdmin]);

  // Flat list of all results for keyboard nav
  const flatResults = useMemo(() => {
    const items = [];
    if (activeTab === "All" || activeTab === "Tasks") allResults.tasks.forEach((t) => items.push({ type: "task", item: t, href: `/tasks/${t.id}` }));
    if (activeTab === "All" || activeTab === "Projects") allResults.projects.forEach((p) => items.push({ type: "project", item: p, href: `/projects/${p.id}` }));
    if ((activeTab === "All" || activeTab === "Users") && isAdmin) allResults.users.forEach((u) => items.push({ type: "user", item: u, href: `/users` }));
    return items;
  }, [allResults, activeTab, isAdmin]);

  useEffect(() => { setActiveResultIndex(-1); }, [debouncedQuery, activeTab]);

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActiveResultIndex((i) => Math.min(i + 1, flatResults.length - 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setActiveResultIndex((i) => Math.max(i - 1, -1)); }
    if (e.key === "Enter" && activeResultIndex >= 0 && flatResults[activeResultIndex]) {
      navigate(flatResults[activeResultIndex].href);
    }
  };

  const showTasks = activeTab === "All" || activeTab === "Tasks";
  const showProjects = activeTab === "All" || activeTab === "Projects";
  const showUsers = (activeTab === "All" || activeTab === "Users") && isAdmin;

  return (
    <div className="grid gap-6">
      <div className="panel p-6">
        <h2 className="font-display text-3xl font-bold">Global Search</h2>
        <p className="mt-2 text-slate-500">Search across tasks, projects, and users with debounced results.</p>
        <input
          id="global-search-input"
          className="field mt-5"
          placeholder="Search everything"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={handleKeyDown}
          aria-label="Global search"
          autoFocus
        />

        {/* Filter chips */}
        <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Search filter">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              className={activeTab === tab ? "btn-primary" : "btn-ghost"}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
              {tab === "Tasks" && ` (${allResults.tasks.length})`}
              {tab === "Projects" && ` (${allResults.projects.length})`}
              {tab === "Users" && isAdmin && ` (${allResults.users.length})`}
            </button>
          ))}
        </div>
      </div>

      {debouncedQuery && (
        <div className="grid gap-6">
          {/* Tasks */}
          {showTasks && allResults.tasks.length > 0 && (
            <section className="panel p-5" aria-label="Task results">
              <h3 className="mb-4 font-semibold text-sm uppercase tracking-wide text-slate-400">Tasks</h3>
              <div className="grid gap-3">
                {allResults.tasks.map((task, i) => {
                  const globalIdx = flatResults.findIndex((r) => r.item === task);
                  return (
                    <Link
                      key={task.id}
                      to={`/tasks/${task.id}`}
                      className={`rounded-3xl border p-4 transition ${globalIdx === activeResultIndex ? "border-brand-300 bg-brand-50" : "border-slate-200 hover:border-brand-200"}`}
                    >
                      <div className="font-semibold">
                        <HighlightMatch text={task.title} query={debouncedQuery} />
                      </div>
                      <div className="mt-1 text-sm text-slate-500">
                        <HighlightMatch text={task.description.slice(0, 80)} query={debouncedQuery} />
                        {task.description.length > 80 ? "…" : ""}
                      </div>
                      <div className="mt-3"><StatusBadge value={task.status} /></div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* Projects */}
          {showProjects && allResults.projects.length > 0 && (
            <section className="panel p-5" aria-label="Project results">
              <h3 className="mb-4 font-semibold text-sm uppercase tracking-wide text-slate-400">Projects</h3>
              <div className="grid gap-3">
                {allResults.projects.map((project) => {
                  const globalIdx = flatResults.findIndex((r) => r.item === project);
                  return (
                    <Link
                      key={project.id}
                      to={`/projects/${project.id}`}
                      className={`rounded-3xl border p-4 transition ${globalIdx === activeResultIndex ? "border-brand-300 bg-brand-50" : "border-slate-200 hover:border-brand-200"}`}
                    >
                      <div className="font-semibold">
                        <HighlightMatch text={project.name} query={debouncedQuery} />
                      </div>
                      <div className="mt-1 text-sm text-slate-500">
                        <HighlightMatch text={project.description.slice(0, 80)} query={debouncedQuery} />
                        {project.description.length > 80 ? "…" : ""}
                      </div>
                      <div className="mt-3"><StatusBadge value={project.status} /></div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* Users (admin only) */}
          {showUsers && allResults.users.length > 0 && (
            <section className="panel p-5" aria-label="User results">
              <h3 className="mb-4 font-semibold text-sm uppercase tracking-wide text-slate-400">Users</h3>
              <div className="grid gap-3">
                {allResults.users.map((user) => {
                  const globalIdx = flatResults.findIndex((r) => r.item === user);
                  return (
                    <div
                      key={user.id}
                      className={`rounded-3xl border p-4 transition ${globalIdx === activeResultIndex ? "border-brand-300 bg-brand-50" : "border-slate-200"}`}
                    >
                      <div className="font-semibold">
                        <HighlightMatch text={user.name} query={debouncedQuery} />
                      </div>
                      <div className="mt-1 text-sm text-slate-500">
                        <HighlightMatch text={user.email} query={debouncedQuery} />
                      </div>
                      <div className="mt-3"><StatusBadge value={user.role} /></div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Empty state */}
          {flatResults.length === 0 && (
            <div className="panel p-8 text-center text-slate-400">
              No results found for "{debouncedQuery}"
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchPage;
