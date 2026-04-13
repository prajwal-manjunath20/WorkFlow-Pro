import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Modal from "../components/common/Modal";
import StatusBadge from "../components/common/StatusBadge";
import TaskFilters from "../components/tasks/TaskFilters";
import TaskForm from "../components/tasks/TaskForm";
import KanbanBoard from "../components/tasks/KanbanBoard";
import Skeleton from "../components/ui/Skeleton";
import { createTask, deleteTask, updateTask } from "../features/tasks/tasksSlice";
import { useTaskFilters } from "../hooks/useTaskFilters";
import { useRealtimeTasks } from "../hooks/useRealtimeTasks";
import { daysUntil, formatDate } from "../utils/helpers";
import { useAuth } from "../context/AuthContext";

const TasksPage = () => {
  const dispatch = useDispatch();
  const { currentUser } = useAuth();
  const tasks = useSelector((state) => state.tasks.items);
  const taskStatus = useSelector((state) => state.tasks.status);
  const projects = useSelector((state) => state.projects.items);
  const users = useSelector((state) => state.users.items);

  const [search, setSearch] = useState("");
  const [view, setView] = useState("kanban");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [overdueFilter, setOverdueFilter] = useState(false);

  const { isLive } = useRealtimeTasks();
  const { filters, setFilters, sortBy, setSortBy, filteredTasks } = useTaskFilters(tasks, search);

  const usersById = useMemo(() => Object.fromEntries(users.map((user) => [user.id, user])), [users]);
  const projectsById = useMemo(() => Object.fromEntries(projects.map((project) => [project.id, project])), [projects]);

  const isAdmin = currentUser.role === "Admin";

  const visibleTasks = useMemo(() => {
    let list = isAdmin
      ? filteredTasks
      : filteredTasks.filter((task) => task.assigneeId === currentUser.id);
    if (overdueFilter) {
      list = list.filter((task) => daysUntil(task.dueDate) < 0 && task.status !== "Done");
    }
    return list;
  }, [isAdmin, filteredTasks, currentUser.id, overdueFilter]);

  const openModal = (task = null) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleSave = async (payload) => {
    if (editingTask) {
      await dispatch(updateTask({ id: editingTask.id, changes: payload }));
    } else {
      await dispatch(createTask(payload));
    }
    setIsModalOpen(false);
  };

  const handleDropTask = (taskId, status) => {
    dispatch(updateTask({ id: taskId, changes: { status } }));
  };

  if (taskStatus === "loading") {
    return (
      <div className="grid gap-6">
        <div className="panel p-5">
          <Skeleton className="h-10 w-full max-w-md rounded-2xl" />
        </div>
        <div className="grid gap-4 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="panel min-h-[420px] p-4">
              <Skeleton className="mb-4 h-6 w-24 rounded-xl" />
              <div className="grid gap-3">
                {[1, 2, 3].map((j) => (
                  <div key={j} className="rounded-3xl border border-slate-100 p-4">
                    <Skeleton className="mb-2 h-4 w-full rounded" />
                    <Skeleton className="h-4 w-3/4 rounded" />
                    <Skeleton className="mt-4 h-3 w-1/2 rounded" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <div className="panel flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
        <input
          id="task-search"
          className="field lg:max-w-md"
          placeholder="Search tasks"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          aria-label="Search tasks"
        />
        <div className="flex flex-wrap items-center gap-3">
          {/* Live badge */}
          {isLive && (
            <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              Live
            </span>
          )}

          {/* Overdue filter chip */}
          <button
            type="button"
            className={overdueFilter ? "btn-primary" : "btn-ghost"}
            onClick={() => setOverdueFilter((v) => !v)}
            aria-pressed={overdueFilter}
          >
            Overdue
          </button>

          <button
            type="button"
            id="view-kanban"
            className={view === "kanban" ? "btn-primary" : "btn-ghost"}
            onClick={() => setView("kanban")}
            aria-label="Switch to Kanban view"
          >
            Kanban
          </button>
          <button
            type="button"
            id="view-list"
            className={view === "list" ? "btn-primary" : "btn-ghost"}
            onClick={() => setView("list")}
            aria-label="Switch to list view"
          >
            List
          </button>
          {isAdmin && (
            <button
              type="button"
              id="create-task-btn"
              className="btn-secondary"
              onClick={() => openModal()}
            >
              Create Task
            </button>
          )}
        </div>
      </div>

      <TaskFilters
        filters={filters}
        onChange={(field, value) => setFilters((current) => ({ ...current, [field]: value }))}
        sortBy={sortBy}
        onSortChange={setSortBy}
        users={users}
      />

      {view === "kanban" ? (
        <KanbanBoard
          tasks={visibleTasks}
          usersById={usersById}
          projectsById={projectsById}
          onMoveTask={handleDropTask}
          onEditTask={openModal}
          isAdmin={isAdmin}
        />
      ) : (
        <div className="panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full" aria-label="Tasks list">
              <thead className="bg-slate-50 text-left text-sm text-slate-500">
                <tr>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Project</th>
                  <th className="px-4 py-3">Assignee</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Due</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleTasks.map((task) => {
                  const isOverdue = daysUntil(task.dueDate) < 0 && task.status !== "Done";
                  return (
                    <motion.tr
                      key={task.id}
                      className="border-t border-slate-100"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.15 }}
                    >
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">{task.title}</span>
                          {isOverdue && (
                            <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-700">
                              Overdue
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4">{projectsById[task.projectId]?.name}</td>
                      <td className="px-4 py-4">{usersById[task.assigneeId]?.name}</td>
                      <td className="px-4 py-4"><StatusBadge value={task.priority} kind="priority" /></td>
                      <td className="px-4 py-4"><StatusBadge value={task.status} /></td>
                      <td className="px-4 py-4">{formatDate(task.dueDate)}</td>
                      <td className="px-4 py-4">
                        <div className="flex gap-2">
                          <Link to={`/tasks/${task.id}`} className="btn-ghost px-3 py-2">
                            Open
                          </Link>
                          <button
                            type="button"
                            className="btn-ghost px-3 py-2"
                            onClick={() => openModal(task)}
                            aria-label={`Edit task ${task.title}`}
                          >
                            Edit
                          </button>
                          {isAdmin && (
                            <button
                              type="button"
                              className="btn-ghost px-3 py-2 text-rose-700"
                              onClick={() =>
                                window.confirm("Delete this task?") && dispatch(deleteTask(task.id))
                              }
                              aria-label={`Delete task ${task.title}`}
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal title={editingTask ? "Edit task" : "Create task"} open={isModalOpen} onClose={() => setIsModalOpen(false)}>
        <TaskForm
          initialTask={editingTask}
          projects={projects}
          users={users}
          onSubmit={handleSave}
          onCancel={() => setIsModalOpen(false)}
        />
      </Modal>
    </div>
  );
};

export default TasksPage;
