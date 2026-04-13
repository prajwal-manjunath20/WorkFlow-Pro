import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import SummaryCard from "../components/common/SummaryCard";
import DashboardCharts from "../components/charts/DashboardCharts";
import StatusBadge from "../components/common/StatusBadge";
import Skeleton from "../components/ui/Skeleton";
import { daysUntil, formatDateTime } from "../utils/helpers";
import { useAuth } from "../context/AuthContext";

const DashboardPage = () => {
  const { currentUser } = useAuth();
  const projects = useSelector((state) => state.projects.items);
  const tasks = useSelector((state) => state.tasks.items);
  const users = useSelector((state) => state.users.items);
  const taskStatus = useSelector((state) => state.tasks.status);
  const projectStatus = useSelector((state) => state.projects.status);

  const isAdmin = currentUser?.role === "Admin";

  const overdueTasks = useMemo(
    () => tasks.filter((task) => daysUntil(task.dueDate) < 0 && task.status !== "Done"),
    [tasks]
  );

  const pendingReviewTasks = useMemo(
    () => tasks.filter((task) => task.status === "Review"),
    [tasks]
  );

  const summary = useMemo(() => ({
    totalProjects: projects.length,
    activeTasks: tasks.filter((task) => task.status !== "Done").length,
    completedTasks: tasks.filter((task) => task.status === "Done").length,
    overdue: overdueTasks.length
  }), [projects, tasks, overdueTasks]);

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
          (task.activity ?? []).map((item) => ({ ...item, taskTitle: task.title }))
        )
        .sort((l, r) => new Date(r.createdAt) - new Date(l.createdAt))
        .slice(0, 5),
    [tasks]
  );

  const isLoading = taskStatus === "loading" || projectStatus === "loading";

  return (
    <div className="grid gap-6">
      {/* Overdue alert banner */}
      {overdueTasks.length > 0 && (
        <div className="flex items-center gap-3 rounded-2xl border border-orange-200 bg-orange-50 px-5 py-4" role="alert">
          <svg className="h-5 w-5 shrink-0 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126z" />
          </svg>
          <p className="flex-1 text-sm font-semibold text-orange-800">
            {overdueTasks.length} task{overdueTasks.length !== 1 ? "s are" : " is"} overdue and need attention
          </p>
          <Link
            to="/tasks"
            className="btn bg-orange-500 text-white hover:bg-orange-600"
            aria-label="View overdue tasks"
          >
            View Overdue
          </Link>
        </div>
      )}

      {/* Pending review banner (admin only) */}
      {isAdmin && pendingReviewTasks.length > 0 && (
        <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4" role="status">
          <svg className="h-5 w-5 shrink-0 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
          </svg>
          <p className="flex-1 text-sm font-semibold text-amber-800">
            <span className="mr-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1.5 text-xs font-bold text-white">
              {pendingReviewTasks.length}
            </span>
            task{pendingReviewTasks.length !== 1 ? "s" : ""} pending your review
          </p>
          <Link to="/tasks" className="btn bg-amber-500 text-white hover:bg-amber-600">
            Review Now
          </Link>
        </div>
      )}

      {/* Stat cards with skeletons */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {isLoading ? (
          [1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28 rounded-3xl" />)
        ) : (
          <>
            <SummaryCard label="Total Projects" value={summary.totalProjects} accent="text-brand-700" detail="Portfolio-level view" />
            <SummaryCard label="Active Tasks" value={summary.activeTasks} accent="text-sky-700" detail="Currently in flight" />
            <SummaryCard label="Completed Tasks" value={summary.completedTasks} accent="text-emerald-700" detail="Delivery momentum" />
            <SummaryCard label="Overdue Tasks" value={summary.overdue} accent="text-rose-700" detail="Needs escalation" />
          </>
        )}
      </div>

      <DashboardCharts statusData={statusData} trendData={trendData} priorityData={priorityData} />

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        {/* Recent activity */}
        <div className="panel p-5">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="font-semibold">Recent activity</h3>
            <div className="flex gap-3">
              {isAdmin && (
                <Link to="/tasks" className="btn-primary" aria-label="Create a new task">
                  Create Task
                </Link>
              )}
              <Link to="/projects" className="btn-ghost">
                View All Projects
              </Link>
            </div>
          </div>
          <div className="grid gap-3">
            {isLoading ? (
              [1, 2, 3].map((i) => <Skeleton key={i} className="h-20 rounded-3xl" />)
            ) : activity.length ? (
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

        {/* Team pulse */}
        <div className="panel p-5">
          <h3 className="font-semibold">Team pulse</h3>
          <div className="mt-5 grid gap-3">
            {isLoading ? (
              [1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-20 rounded-3xl" />)
            ) : (
              users.slice(0, 4).map((user) => {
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
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
