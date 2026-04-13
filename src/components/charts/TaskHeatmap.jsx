import { useMemo, useState } from "react";

const COLORS = ["", "#d6e8ce", "#73c25a", "#3d8b27"];
const getColor = (count) => {
  if (count === 0) return "#e2e8f0";
  if (count === 1) return COLORS[1];
  if (count <= 3) return COLORS[2];
  return COLORS[3];
};

/**
 * GitHub-style 52-week activity heatmap.
 * Derives completions from task_activity entries containing "Moved to Done".
 */
const TaskHeatmap = ({ tasks }) => {
  const [tooltip, setTooltip] = useState(null);

  const { weeks, monthLabels } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Build a map of YYYY-MM-DD → count of completions
    const countMap = {};
    tasks.forEach((task) => {
      (task.activity ?? []).forEach((entry) => {
        if (entry.message?.includes("Moved to Done")) {
          const day = new Date(entry.createdAt).toISOString().slice(0, 10);
          countMap[day] = (countMap[day] ?? 0) + 1;
        }
      });
    });

    // Build 52 full weeks going back from today, aligned to Sunday
    const startOfWeek = new Date(today);
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay()); // this Sunday
    startOfWeek.setDate(startOfWeek.getDate() - 51 * 7); // go back 51 more weeks

    const weeksList = [];
    const monthSet = new Map();
    let cursor = new Date(startOfWeek);

    for (let w = 0; w < 52; w++) {
      const week = [];
      for (let d = 0; d < 7; d++) {
        const dateStr = cursor.toISOString().slice(0, 10);
        if (cursor <= today) {
          week.push({ date: dateStr, count: countMap[dateStr] ?? 0 });
          const monthKey = cursor.toLocaleDateString("en-IN", { month: "short" });
          if (!monthSet.has(monthKey)) monthSet.set(monthKey, w);
        } else {
          week.push(null);
        }
        cursor = new Date(cursor);
        cursor.setDate(cursor.getDate() + 1);
      }
      weeksList.push(week);
    }

    return { weeks: weeksList, monthLabels: [...monthSet.entries()] };
  }, [tasks]);

  return (
    <div className="panel p-5">
      <h3 className="mb-4 font-semibold">Task completion heatmap</h3>
      <div style={{ overflowX: "auto" }}>
        {/* Month labels */}
        <div style={{ display: "flex", marginLeft: 20, marginBottom: 4 }}>
          {monthLabels.map(([month, col]) => (
            <div
              key={month}
              style={{ position: "absolute", left: col * 14 + 20, fontSize: 10, color: "#94a3b8" }}
            >
              {month}
            </div>
          ))}
          <div style={{ height: 14, position: "relative", width: weeks.length * 14 }} />
        </div>

        {/* Day-of-week labels + grid */}
        <div style={{ display: "flex", gap: 2, alignItems: "flex-start" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 2, marginRight: 4, marginTop: 2 }}>
            {["", "M", "", "W", "", "F", ""].map((label, i) => (
              <div key={i} style={{ fontSize: 9, color: "#94a3b8", height: 12, lineHeight: "12px" }}>
                {label}
              </div>
            ))}
          </div>

          <div style={{ display: "flex", gap: 2 }}>
            {weeks.map((week, wi) => (
              <div key={wi} style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                {week.map((day, di) => (
                  <div
                    key={di}
                    style={{
                      width: 12,
                      height: 12,
                      borderRadius: 2,
                      backgroundColor: day ? getColor(day.count) : "transparent",
                      cursor: day ? "pointer" : "default",
                      position: "relative"
                    }}
                    onMouseEnter={(e) => {
                      if (!day) return;
                      const rect = e.currentTarget.getBoundingClientRect();
                      setTooltip({ day, x: rect.left, y: rect.top });
                    }}
                    onMouseLeave={() => setTooltip(null)}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 8 }}>
          <span style={{ fontSize: 10, color: "#94a3b8" }}>Less</span>
          {[0, 1, 2, 4].map((n) => (
            <div
              key={n}
              style={{ width: 12, height: 12, borderRadius: 2, backgroundColor: getColor(n) }}
            />
          ))}
          <span style={{ fontSize: 10, color: "#94a3b8" }}>More</span>
        </div>
      </div>

      {/* Portal-style tooltip */}
      {tooltip && (
        <div
          style={{
            position: "fixed",
            left: tooltip.x + 16,
            top: tooltip.y - 8,
            background: "#1e293b",
            color: "#f1f5f9",
            padding: "4px 8px",
            borderRadius: 6,
            fontSize: 12,
            pointerEvents: "none",
            zIndex: 9999,
            whiteSpace: "nowrap"
          }}
        >
          {tooltip.day.date} — {tooltip.day.count} task{tooltip.day.count !== 1 ? "s" : ""} completed
        </div>
      )}
    </div>
  );
};

export default TaskHeatmap;
