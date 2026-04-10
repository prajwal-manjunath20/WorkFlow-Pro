import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import SummaryCard from "../components/common/SummaryCard";
import DashboardCharts from "../components/charts/DashboardCharts";
import StatusBadge from "../components/common/StatusBadge";
import { daysUntil, formatDateTime } from "../utils/helpers";

const DashboardPage = () => {
  const projects = useSelector((state) => state.projects.items);
  const tasks = useSelector((state) => state.tasks.items);
  const users = useSelector((state) => state.users.items);

  const summary = useMemo(() => {
    const overdue = tasks.filter((task) => daysUntil(task.dueDate) < 0 && task.status !== "Done").length;
    return {
      totalProjects: projects.length,
      activeTasks: tasks.filter((task) => task.status !== "Done").length,
      completedTasks: tasks.filter((task) => task.status === "Done").length,
      overdue
    };
  }, [projects, tasks]);

  const statusData = useMemo(
    () =>
      ["To Do", "In Progress", "Review", "Done"].map((status) => ({
        name: status,
        value: tasks.filter((task) => task.status === status).length
      })),
    [tasks]
  );

  const trendData = useMemo(() => {
    return Array.from({ length: 7 }).map((_, index) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - index));
      const label = date.toLocaleDateString("en-IN", { weekday: "short" });
      const completed = tasks.filter((task) => {
        const updated = new Date(task.updatedAt);
        return task.status === "Done" && updated.toDateString() === date.toDateString();
      }).length;
      return { name: label, completed };
    });
  }, [tasks]);

  const priorityData = useMemo(
    () =>
      ["Low", "Medium", "High", "Critical"].map((priority) => ({
        name: priority,
        value: tasks.filter((task) => task.priority === priority).length
      })),
    [tasks]
  );

  const activity = useMemo(
    () =>
      tasks
        .flatMap((task) =>
          (task.activity ?? []).map((item) => ({
            ...item,
            taskTitle: task.title
          }))
        )
        .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))
        .slice(0, 5),
    [tasks]
  );

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <SummaryCard label="Total Projects" value={summary.totalProjects} accent="text-brand-700" detail="Portfolio-level view" />
        <SummaryCard label="Active Tasks" value={summary.activeTasks} accent="text-sky-700" detail="Currently in flight" />
        <SummaryCard label="Completed Tasks" value={summary.completedTasks} accent="text-emerald-700" detail="Delivery momentum" />
        <SummaryCard label="Overdue Tasks" value={summary.overdue} accent="text-rose-700" detail="Needs escalation" />
      </div>

      <DashboardCharts statusData={statusData} trendData={trendData} priorityData={priorityData} />

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="panel p-5">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="font-semibold">Recent activity</h3>
            <div className="flex gap-3">
              <Link to="/tasks" className="btn-primary">
                Create Task
              </Link>
              <Link to="/projects" className="btn-ghost">
                View All Projects
              </Link>
            </div>
          </div>
          <div className="grid gap-3">
            {activity.length ? (
              activity.map((item) => (
                <div key={item.id} className="rounded-3xl border border-slate-200 bg-white/80 p-4">
                  <div className="text-sm font-semibold">{item.taskTitle}</div>
                  <div className="mt-1 text-sm text-slate-600">{item.message}</div>
                  <div className="mt-2 text-xs text-slate-500">{formatDateTime(item.createdAt)}</div>
                </div>
              ))
            ) : (
              <div className="rounded-3xl bg-slate-50 p-5 text-sm text-slate-500">No activity yet.</div>
            )}
          </div>
        </div>

        <div className="panel p-5">
          <h3 className="font-semibold">Team pulse</h3>
          <div className="mt-5 grid gap-3">
            {users.slice(0, 4).map((user) => {
              const assigned = tasks.filter((task) => task.assigneeId === user.id).length;
              return (
                <div key={user.id} className="rounded-3xl border border-slate-200 bg-white/80 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold">{user.name}</div>
                      <div className="text-sm text-slate-500">{user.title}</div>
                    </div>
                    <StatusBadge value={user.role} />
                  </div>
                  <div className="mt-3 text-sm text-slate-600">{assigned} assigned tasks across active projects.</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
