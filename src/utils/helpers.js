export const formatDate = (value, options = {}) =>
  new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    ...options
  }).format(new Date(value));

export const formatDateTime = (value) =>
  new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));

export const getInitials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

export const slugify = (value = "") =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const daysUntil = (value) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(value);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target - today) / 86400000);
};

export const priorityTone = {
  Low: "bg-emerald-100 text-emerald-700",
  Medium: "bg-amber-100 text-amber-700",
  High: "bg-orange-100 text-orange-700",
  Critical: "bg-rose-100 text-rose-700"
};

export const statusTone = {
  Active: "bg-brand-100 text-brand-700",
  "On Hold": "bg-amber-100 text-amber-700",
  Completed: "bg-emerald-100 text-emerald-700",
  "To Do": "bg-slate-200 text-slate-700",
  "In Progress": "bg-sky-100 text-sky-700",
  Review: "bg-violet-100 text-violet-700",
  Done: "bg-emerald-100 text-emerald-700"
};

const STATUS_WEIGHT = { "To Do": 0, "In Progress": 50, "Review": 80, "Done": 100 };

export const calculateProjectProgress = (projectId, tasks) => {
  const projectTasks = tasks.filter((task) => task.projectId === projectId);
  if (!projectTasks.length) return 0;
  const totalWeight = projectTasks.reduce((sum, task) => sum + (STATUS_WEIGHT[task.status] ?? 0), 0);
  return Math.round(totalWeight / (projectTasks.length * 100) * 100);
};

export const buildCsv = (rows) =>
  rows
    .map((row) =>
      row
        .map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`)
        .join(",")
    )
    .join("\n");

export const downloadTextFile = (filename, content, type = "text/csv;charset=utf-8;") => {
  const blob = new Blob([content], { type });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
};
