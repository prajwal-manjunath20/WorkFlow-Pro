import { useMemo } from "react";
import { useSelector } from "react-redux";
import { buildCsv, daysUntil, downloadTextFile } from "../utils/helpers";
import TaskHeatmap from "../components/charts/TaskHeatmap";
import TeamVelocityChart from "../components/charts/TeamVelocityChart";

const ReportsPage = () => {
  const users = useSelector((state) => state.users.items);
  const tasks = useSelector((state) => state.tasks.items);

  const rows = useMemo(
    () =>
      users.map((user) => {
        const userTasks = tasks.filter((task) => task.assigneeId === user.id);
        const loggedSeconds = 0; // placeholder — time_logs would need a separate fetch
        return {
          user: user.name,
          role: user.role,
          total: userTasks.length,
          completed: userTasks.filter((task) => task.status === "Done").length,
          overdue: userTasks.filter((task) => daysUntil(task.dueDate) < 0 && task.status !== "Done").length,
          loggedTime: loggedSeconds > 0 ? `${Math.floor(loggedSeconds / 3600)}h ${Math.floor((loggedSeconds % 3600) / 60)}m` : "—"
        };
      }),
    [users, tasks]
  );

  const exportReport = () => {
    const csv = buildCsv([
      ["User", "Role", "Total Tasks", "Completed", "Overdue"],
      ...rows.map((row) => [row.user, row.role, row.total, row.completed, row.overdue])
    ]);
    downloadTextFile("workflow-pro-report.csv", csv);
  };

  return (
    <div className="grid gap-6">
      <div className="panel no-print flex flex-wrap justify-end gap-3 p-5">
        <button type="button" className="btn-ghost" onClick={() => window.print()} aria-label="Print report">
          Print report
        </button>
        <button type="button" className="btn-primary" onClick={exportReport} aria-label="Export CSV">
          Export CSV
        </button>
      </div>

      {/* Heatmap */}
      <TaskHeatmap tasks={tasks} />

      {/* Velocity */}
      <TeamVelocityChart tasks={tasks} users={users} />

      {/* Delivery table */}
      <div className="panel p-6">
        <h2 className="font-display text-3xl font-bold">Admin delivery report</h2>
        <p className="mt-2 text-slate-500">Task performance by user with a print-friendly layout.</p>

        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full" aria-label="Admin delivery report">
            <thead className="bg-slate-50 text-left text-sm text-slate-500">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Total Tasks</th>
                <th className="px-4 py-3">Completed</th>
                <th className="px-4 py-3">Overdue</th>
                <th className="px-4 py-3">Logged Time</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.user} className="border-t border-slate-100">
                  <td className="px-4 py-4 font-semibold">{row.user}</td>
                  <td className="px-4 py-4">{row.role}</td>
                  <td className="px-4 py-4">{row.total}</td>
                  <td className="px-4 py-4">{row.completed}</td>
                  <td className="px-4 py-4">
                    <span className={row.overdue > 0 ? "text-rose-700 font-semibold" : ""}>{row.overdue}</span>
                  </td>
                  <td className="px-4 py-4 text-slate-500">{row.loggedTime}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;
