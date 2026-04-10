import { useMemo, useState } from "react";

const defaultFilters = {
  status: "",
  assigneeId: "",
  priority: "",
  due: ""
};

const matchesDueFilter = (task, dueFilter) => {
  if (!dueFilter) return true;
  const due = new Date(task.dueDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (dueFilter === "overdue") return due < today && task.status !== "Done";
  if (dueFilter === "week") {
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);
    return due >= today && due <= nextWeek;
  }
  return true;
};

export const useTaskFilters = (tasks, search = "") => {
  const [filters, setFilters] = useState(defaultFilters);
  const [sortBy, setSortBy] = useState("dueDate");

  const filteredTasks = useMemo(() => {
    const query = search.toLowerCase();
    const priorityOrder = {
      Critical: 0,
      High: 1,
      Medium: 2,
      Low: 3
    };
    return [...tasks]
      .filter((task) => (!filters.status ? true : task.status === filters.status))
      .filter((task) => (!filters.assigneeId ? true : task.assigneeId === filters.assigneeId))
      .filter((task) => (!filters.priority ? true : task.priority === filters.priority))
      .filter((task) => matchesDueFilter(task, filters.due))
      .filter((task) =>
        [task.title, task.description, task.status, task.priority].some((value) =>
          value?.toLowerCase().includes(query)
        )
      )
      .sort((left, right) => {
        if (sortBy === "priority") return priorityOrder[left.priority] - priorityOrder[right.priority];
        return new Date(left.dueDate) - new Date(right.dueDate);
      });
  }, [tasks, filters, sortBy, search]);

  return {
    filters,
    setFilters,
    sortBy,
    setSortBy,
    filteredTasks,
    resetFilters: () => setFilters(defaultFilters)
  };
};
