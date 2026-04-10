import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import Modal from "../components/common/Modal";
import StatusBadge from "../components/common/StatusBadge";
import TaskFilters from "../components/tasks/TaskFilters";
import TaskForm from "../components/tasks/TaskForm";
import KanbanBoard from "../components/tasks/KanbanBoard";
import { createTask, deleteTask, updateTask } from "../features/tasks/tasksSlice";
import { useTaskFilters } from "../hooks/useTaskFilters";
import { formatDate } from "../utils/helpers";
import { useAuth } from "../context/AuthContext";

const TasksPage = () => {
  const dispatch = useDispatch();
  const { currentUser } = useAuth();
  const tasks = useSelector((state) => state.tasks.items);
  const projects = useSelector((state) => state.projects.items);
  const users = useSelector((state) => state.users.items);

  const [search, setSearch] = useState("");
  const [view, setView] = useState("kanban");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const { filters, setFilters, sortBy, setSortBy, filteredTasks } = useTaskFilters(tasks, search);

  const usersById = useMemo(() => Object.fromEntries(users.map((user) => [user.id, user])), [users]);
  const projectsById = useMemo(() => Object.fromEntries(projects.map((project) => [project.id, project])), [projects]);

  const visibleTasks = currentUser.role === "Admin"
    ? filteredTasks
    : filteredTasks.filter((task) => task.assigneeId === currentUser.id);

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

  return (
    <div className="grid gap-6">
      <div className="panel flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
        <input
          className="field lg:max-w-md"
          placeholder="Search tasks"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <div className="flex flex-wrap gap-3">
          <button type="button" className={view === "kanban" ? "btn-primary" : "btn-ghost"} onClick={() => setView("kanban")}>
            Kanban
          </button>
          <button type="button" className={view === "list" ? "btn-primary" : "btn-ghost"} onClick={() => setView("list")}>
            List
          </button>
          <button type="button" className="btn-secondary" onClick={() => openModal()}>
            Create Task
          </button>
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
        <KanbanBoard tasks={visibleTasks} usersById={usersById} projectsById={projectsById} onMoveTask={handleDropTask} onEditTask={openModal} />
      ) : (
        <div className="panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full">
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
                {visibleTasks.map((task) => (
                  <tr key={task.id} className="border-t border-slate-100">
                    <td className="px-4 py-4 font-semibold">{task.title}</td>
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
                        <button type="button" className="btn-ghost px-3 py-2" onClick={() => openModal(task)}>
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn-ghost px-3 py-2 text-rose-700"
                          onClick={() => window.confirm("Delete this task?") && dispatch(deleteTask(task.id))}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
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
