import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import StatusBadge from "../components/common/StatusBadge";
import Skeleton from "../components/ui/Skeleton";
import BurndownChart from "../components/charts/BurndownChart";
import { calculateProjectProgress, formatDate } from "../utils/helpers";
import { useRealtimeTasks } from "../hooks/useRealtimeTasks";
import { useGeminiAI } from "../hooks/useGeminiAI";

const ProjectDetailPage = () => {
  const { projectId } = useParams();
  const projects = useSelector((state) => state.projects.items);
  const tasks = useSelector((state) => state.tasks.items);
  const users = useSelector((state) => state.users.items);
  const taskStatus = useSelector((state) => state.tasks.status);

  const { isLive } = useRealtimeTasks();
  const { ask, loading: aiLoading, error: aiError } = useGeminiAI();
  const [aiSummary, setAiSummary] = useState(null);

  const project = projects.find((item) => item.id === projectId);
  const projectTasks = tasks.filter((task) => task.projectId === projectId);
  const progress = calculateProjectProgress(projectId, tasks);

  const breakdown = useMemo(
    () =>
      ["To Do", "In Progress", "Review", "Done"].map((status) => ({
        status,
        count: projectTasks.filter((task) => task.status === status).length
      })),
    [projectTasks]
  );

  const handleAiSummary = async () => {
    if (aiSummary) return; // cached
    if (projectTasks.length === 0) {
      setAiSummary("This project currently has no tasks attached to it. Please create some tasks to generate an AI status summary.");
      return;
    }
    const usersById = Object.fromEntries(users.map((u) => [u.id, u]));
    const taskContext = projectTasks
      .map((t) => {
        const lastComment = (t.comments ?? []).sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        )[0];
        return `- Title: "${t.title}", Status: ${t.status}, Assignee: ${usersById[t.assigneeId]?.name ?? "Unassigned"}, Due: ${t.dueDate?.slice(0, 10) ?? "N/A"}${lastComment ? `, Last comment: "${lastComment.message}"` : ""}`;
      })
      .join("\n");

    const prompt = `You are a project manager assistant. Given the following tasks, write a 3-sentence executive summary of the project's current status, what is blocked, and what needs attention next.\n\nProject: ${project?.name}\nTasks:\n${taskContext}`;
    const result = await ask(prompt);
    if (result) setAiSummary(result);
  };

  if (!project) {
    return <div className="panel p-6">Project not found.</div>;
  }

  if (taskStatus === "loading") {
    return (
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="panel p-6">
          <Skeleton className="mb-3 h-8 w-2/3 rounded-2xl" />
          <Skeleton className="h-4 w-full rounded" />
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 rounded-3xl" />)}
          </div>
        </div>
        <div className="grid gap-6">
          <div className="panel p-6">
            <Skeleton className="h-6 w-32 rounded-xl" />
            <div className="mt-4 grid gap-3">
              {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-14 rounded-3xl" />)}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      {/* Main grid */}
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="panel p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-bold">{project.name}</h2>
              <p className="mt-3 text-slate-600">{project.description}</p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <StatusBadge value={project.status} />
              {isLive && (
                <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                  Live
                </span>
              )}
            </div>
          </div>

          {/* AI Summary */}
          <div className="mt-5">
            {!aiSummary && (
              <button
                type="button"
                className="btn bg-violet-600 text-white hover:bg-violet-700"
                onClick={handleAiSummary}
                disabled={aiLoading}
                aria-label="Generate AI project summary"
              >
                {aiLoading ? "Generating…" : "✨ AI Summary"}
              </button>
            )}

            {aiLoading && (
              <div className="mt-4 grid gap-2">
                <Skeleton className="h-4 w-full rounded" />
                <Skeleton className="h-4 w-5/6 rounded" />
                <Skeleton className="h-4 w-4/6 rounded" />
              </div>
            )}

            {aiSummary && (
              <div className="mt-4 rounded-2xl border-l-4 border-violet-500 bg-violet-50 p-4">
                <div className="mb-2 flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-violet-600">AI Generated</span>
                </div>
                <p className="text-sm leading-relaxed text-slate-700">{aiSummary}</p>
              </div>
            )}

            {aiError && (
              <p className="mt-2 text-sm text-rose-600">{aiError}</p>
            )}
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-3xl bg-slate-50 p-4">
              <div className="text-sm text-slate-500">Deadline</div>
              <div className="mt-2 font-semibold">{formatDate(project.deadline)}</div>
            </div>
            <div className="rounded-3xl bg-slate-50 p-4">
              <div className="text-sm text-slate-500">Members</div>
              <div className="mt-2 font-semibold">{project.memberIds.length}</div>
            </div>
            <div className="rounded-3xl bg-slate-50 p-4">
              <div className="text-sm text-slate-500">Progress</div>
              <div className="mt-2 font-semibold">{progress}% complete</div>
            </div>
          </div>

          <div className="mt-6">
            <div className="mb-2 flex justify-between text-sm">
              <span>Delivery progress</span>
              <span>{progress}%</span>
            </div>
            <div className="h-3 rounded-full bg-slate-200">
              <div
                className="h-3 rounded-full bg-brand-500 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="mt-6">
            <h3 className="font-semibold">Team members</h3>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {project.memberIds.map((memberId) => {
                const user = users.find((entry) => entry.id === memberId);
                return (
                  <div key={memberId} className="rounded-3xl border border-slate-200 p-4">
                    <div className="font-semibold">{user?.name}</div>
                    <div className="text-sm text-slate-500">{user?.title}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="grid gap-6">
          <div className="panel p-6">
            <h3 className="font-semibold">Task breakdown</h3>
            <div className="mt-4 grid gap-3">
              {breakdown.map((item) => (
                <div key={item.status} className="flex items-center justify-between rounded-3xl border border-slate-200 p-4">
                  <StatusBadge value={item.status} />
                  <span className="font-semibold">{item.count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="panel p-6">
            <h3 className="font-semibold">Project tasks</h3>
            <div className="mt-4 grid gap-3">
              {projectTasks.map((task) => (
                <Link key={task.id} to={`/tasks/${task.id}`} className="rounded-3xl border border-slate-200 p-4 transition hover:border-brand-300">
                  <div className="flex items-center justify-between">
                    <div className="font-semibold">{task.title}</div>
                    <StatusBadge value={task.priority} kind="priority" />
                  </div>
                  <div className="mt-2 text-sm text-slate-600">{task.description.slice(0, 90)}…</div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Burndown chart — full width below */}
      <BurndownChart project={project} projectTasks={projectTasks} />
    </div>
  );
};

export default ProjectDetailPage;
