import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import StatusBadge from "../components/common/StatusBadge";

const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const timeoutRef = useRef(null);

  const tasks = useSelector((state) => state.tasks.items);
  const projects = useSelector((state) => state.projects.items);
  const users = useSelector((state) => state.users.items);

  const debounceUpdate = useCallback((value) => {
    if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => {
      setDebouncedQuery(value);
      setSearchParams(value ? { q: value } : {});
    }, 300);
  }, [setSearchParams]);

  useEffect(() => {
    debounceUpdate(query);
    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    };
  }, [query, debounceUpdate]);

  const results = useMemo(() => {
    const normalized = debouncedQuery.toLowerCase();
    if (!normalized) {
      return { tasks: [], projects: [], users: [] };
    }
    return {
      tasks: tasks.filter((task) =>
        [task.title, task.description, task.priority, task.status].some((field) => field.toLowerCase().includes(normalized))
      ),
      projects: projects.filter((project) =>
        [project.name, project.description, project.status].some((field) => field.toLowerCase().includes(normalized))
      ),
      users: users.filter((user) =>
        [user.name, user.email, user.role, user.title].some((field) => field.toLowerCase().includes(normalized))
      )
    };
  }, [debouncedQuery, tasks, projects, users]);

  return (
    <div className="grid gap-6">
      <div className="panel p-6">
        <h2 className="font-display text-3xl font-bold">Global Search</h2>
        <p className="mt-2 text-slate-500">Search across tasks, projects, and users with debounced results.</p>
        <input
          className="field mt-5"
          placeholder="Search everything"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <section className="panel p-5">
          <h3 className="font-semibold">Tasks</h3>
          <div className="mt-4 grid gap-3">
            {results.tasks.map((task) => (
              <Link key={task.id} to={`/tasks/${task.id}`} className="rounded-3xl border border-slate-200 p-4">
                <div className="font-semibold">{task.title}</div>
                <div className="mt-2 text-sm text-slate-600">{task.description.slice(0, 70)}...</div>
                <div className="mt-3"><StatusBadge value={task.status} /></div>
              </Link>
            ))}
          </div>
        </section>

        <section className="panel p-5">
          <h3 className="font-semibold">Projects</h3>
          <div className="mt-4 grid gap-3">
            {results.projects.map((project) => (
              <Link key={project.id} to={`/projects/${project.id}`} className="rounded-3xl border border-slate-200 p-4">
                <div className="font-semibold">{project.name}</div>
                <div className="mt-2 text-sm text-slate-600">{project.description.slice(0, 70)}...</div>
                <div className="mt-3"><StatusBadge value={project.status} /></div>
              </Link>
            ))}
          </div>
        </section>

        <section className="panel p-5">
          <h3 className="font-semibold">Users</h3>
          <div className="mt-4 grid gap-3">
            {results.users.map((user) => (
              <div key={user.id} className="rounded-3xl border border-slate-200 p-4">
                <div className="font-semibold">{user.name}</div>
                <div className="mt-1 text-sm text-slate-600">{user.email}</div>
                <div className="mt-3"><StatusBadge value={user.role} /></div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default SearchPage;
