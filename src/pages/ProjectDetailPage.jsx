import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import StatusBadge from "../components/common/StatusBadge";
import { calculateProjectProgress, formatDate } from "../utils/helpers";

const ProjectDetailPage = () => {
  const { projectId } = useParams();
  const projects = useSelector((state) => state.projects.items);
  const tasks = useSelector((state) => state.tasks.items);
  const users = useSelector((state) => state.users.items);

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

  if (!project) {
    return <div className="panel p-6">Project not found.</div>;
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
      <section className="panel p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-bold">{project.name}</h2>
            <p className="mt-3 text-slate-600">{project.description}</p>
          </div>
          <StatusBadge value={project.status} />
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
            <div className="h-3 rounded-full bg-brand-500" style={{ width: `${progress}%` }} />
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
                <div className="mt-2 text-sm text-slate-600">{task.description.slice(0, 90)}...</div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default ProjectDetailPage;
