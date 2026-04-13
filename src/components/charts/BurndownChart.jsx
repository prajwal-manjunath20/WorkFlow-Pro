import { useMemo } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

/**
 * Burndown chart showing Ideal vs Actual remaining tasks over the project timeline.
 * "Actual" is derived from task_activity entries that say "Moved to Done".
 */
const BurndownChart = ({ project, projectTasks }) => {
  const data = useMemo(() => {
    if (!project?.deadline) return [];

    const start = project.createdAt ? new Date(project.createdAt) : new Date(project.deadline);
    start.setDate(start.getDate() - 14); // fallback: 14 days before deadline
    const end = new Date(project.deadline);
    const total = projectTasks.length;

    if (total === 0) return [];

    // Build a map of date → cumulative completions derived from activity logs
    const completionsByDate = {};
    projectTasks.forEach((task) => {
      (task.activity ?? []).forEach((entry) => {
        if (entry.message?.includes("Moved to Done")) {
          const day = new Date(entry.createdAt).toISOString().slice(0, 10);
          completionsByDate[day] = (completionsByDate[day] ?? 0) + 1;
        }
      });
    });

    const days = [];
    let cursor = new Date(start);
    cursor.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const totalMs = end.getTime() - start.getTime();
    let cumulativeCompleted = 0;

    while (cursor <= end) {
      const dayStr = cursor.toISOString().slice(0, 10);
      const label = cursor.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
      const elapsedMs = cursor.getTime() - start.getTime();
      const idealRemaining = Math.max(0, Math.round(total - (total * elapsedMs) / totalMs));

      cumulativeCompleted += completionsByDate[dayStr] ?? 0;
      const actualRemaining = cursor <= today ? total - cumulativeCompleted : undefined;

      days.push({ label, ideal: idealRemaining, actual: actualRemaining });
      cursor = new Date(cursor);
      cursor.setDate(cursor.getDate() + 1);
    }

    return days;
  }, [project, projectTasks]);

  if (data.length === 0) return null;

  return (
    <div className="panel p-5">
      <h3 className="mb-4 font-semibold">Burndown chart</h3>
      <div className="h-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
            <XAxis dataKey="label" tick={{ fontSize: 11 }} interval="preserveStartEnd" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="ideal"
              name="Ideal"
              stroke="#94a3b8"
              strokeWidth={2}
              strokeDasharray="6 3"
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="actual"
              name="Actual"
              stroke="#d6674f"
              strokeWidth={2.5}
              dot={false}
              connectNulls={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default BurndownChart;
