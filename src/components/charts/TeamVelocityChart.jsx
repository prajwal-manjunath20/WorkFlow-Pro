import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";

const MEMBER_COLORS = [
  "#5b7541", "#d6a84f", "#4f8fd6", "#d6674f",
  "#9b59b6", "#1abc9c", "#e74c3c", "#34495e"
];

/**
 * Stacked BarChart showing tasks completed per week for the last 8 weeks,
 * grouped by team member. Derives completions from task_activity "Moved to Done".
 */
const TeamVelocityChart = ({ tasks, users }) => {
  const { data, members } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Build week bins for last 8 weeks
    const weeks = Array.from({ length: 8 }).map((_, i) => {
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - (7 - i) * 7 - today.getDay());
      weekStart.setHours(0, 0, 0, 0);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      weekEnd.setHours(23, 59, 59, 999);
      const label = weekStart.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
      return { weekStart, weekEnd, label };
    });

    // Map userId → completions per week
    const memberSet = new Set();
    const usersById = Object.fromEntries(users.map((u) => [u.id, u]));

    const completionMap = {}; // { "Week Label": { userId: count } }
    weeks.forEach(({ label }) => { completionMap[label] = {}; });

    tasks.forEach((task) => {
      const userId = task.assigneeId;
      if (!userId) return;
      (task.activity ?? []).forEach((entry) => {
        if (!entry.message?.includes("Moved to Done")) return;
        const entryDate = new Date(entry.createdAt);
        const week = weeks.find(({ weekStart, weekEnd }) => entryDate >= weekStart && entryDate <= weekEnd);
        if (!week) return;
        memberSet.add(userId);
        completionMap[week.label][userId] = (completionMap[week.label][userId] ?? 0) + 1;
      });
    });

    const memberIds = [...memberSet];
    const chartData = weeks.map(({ label }) => ({
      week: label,
      ...Object.fromEntries(memberIds.map((id) => [usersById[id]?.name ?? id, completionMap[label][id] ?? 0]))
    }));

    return {
      data: chartData,
      members: memberIds.map((id) => usersById[id]?.name ?? id)
    };
  }, [tasks, users]);

  if (members.length === 0) {
    return (
      <div className="panel p-5">
        <h3 className="mb-4 font-semibold">Team velocity (last 8 weeks)</h3>
        <p className="text-sm text-slate-400">No completed tasks data available yet.</p>
      </div>
    );
  }

  return (
    <div className="panel p-5">
      <h3 className="mb-4 font-semibold">Team velocity (last 8 weeks)</h3>
      <div className="h-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
            <XAxis dataKey="week" tick={{ fontSize: 11 }} />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Legend />
            {members.map((name, i) => (
              <Bar
                key={name}
                dataKey={name}
                stackId="team"
                fill={MEMBER_COLORS[i % MEMBER_COLORS.length]}
                radius={i === members.length - 1 ? [6, 6, 0, 0] : [0, 0, 0, 0]}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default TeamVelocityChart;
