import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Modal from "../components/common/Modal";
import StatusBadge from "../components/common/StatusBadge";
import { createProject, deleteProject, updateProject } from "../features/projects/projectsSlice";
import { calculateProjectProgress, formatDate } from "../utils/helpers";
import { useAuth } from "../context/AuthContext";

const emptyProject = {
  name: "",
  description: "",
  deadline: "",
  status: "Active",
  memberIds: []
};

const ProjectsPage = () => {
  const dispatch = useDispatch();
  const { currentUser } = useAuth();
  const projects = useSelector((state) => state.projects.items);
  const tasks = useSelector((state) => state.tasks.items);
  const users = useSelector((state) => state.users.items);
  const nameRef = useRef(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortBy, setSortBy] = useState("deadline");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [formState, setFormState] = useState(emptyProject);
  const [error, setError] = useState("");

  const filteredProjects = useMemo(() => {
    const query = search.toLowerCase();
    return [...projects]
      .filter((project) => (!statusFilter ? true : project.status === statusFilter))
      .filter((project) =>
        [project.name, project.description].some((field) => field.toLowerCase().includes(query))
      )
      .sort((left, right) => {
        if (sortBy === "name") return left.name.localeCompare(right.name);
        return new Date(left.deadline) - new Date(right.deadline);
      });
  }, [projects, search, statusFilter, sortBy]);

  const openCreate = () => {
    setEditingProject(null);
    setFormState(emptyProject);
    setError("");
    setModalOpen(true);
  };

  const openEdit = (project) => {
    setEditingProject(project);
    setFormState({
      ...project,
      deadline: project.deadline.slice(0, 10)
    });
    setError("");
    setModalOpen(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!formState.name.trim()) {
      setError("Project name is required.");
      nameRef.current?.focus();
      return;
    }
    const payload = {
      ...formState,
      deadline: new Date(formState.deadline).toISOString()
    };
    if (editingProject) {
      await dispatch(updateProject({ id: editingProject.id, changes: payload }));
    } else {
      await dispatch(createProject(payload));
    }
    setModalOpen(false);
  };

  return (
    <div className="grid gap-6">
      <div className="panel grid gap-4 p-5 lg:grid-cols-[1fr_200px_200px_auto]">
        <input className="field" placeholder="Search projects" value={search} onChange={(event) => setSearch(event.target.value)} />
        <select className="field" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
          <option value="">All statuses</option>
          <option value="Active">Active</option>
          <option value="On Hold">On Hold</option>
          <option value="Completed">Completed</option>
        </select>
        <select className="field" value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
          <option value="deadline">Sort by deadline</option>
          <option value="name">Sort by name</option>
        </select>
        {currentUser.role === "Admin" ? (
          <button className="btn-primary" type="button" onClick={openCreate}>
            Create Project
          </button>
        ) : null}
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        {filteredProjects.map((project) => {
          const projectTasks = tasks.filter((task) => task.projectId === project.id);
          const progress = calculateProjectProgress(project.id, tasks);
          return (
            <article key={project.id} className="panel p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-display text-2xl font-bold">{project.name}</h3>
                  <p className="mt-2 text-sm text-slate-600">{project.description}</p>
                </div>
                <StatusBadge value={project.status} />
              </div>

              <div className="mt-5">
                <div className="mb-2 flex justify-between text-sm">
                  <span>Progress</span>
                  <span>{progress}%</span>
                </div>
                <div className="h-3 rounded-full bg-slate-200">
                  <div className="h-3 rounded-full bg-brand-500" style={{ width: `${progress}%` }} />
                </div>
              </div>

              <div className="mt-5 grid gap-2 text-sm text-slate-600">
                <div>Deadline: {formatDate(project.deadline)}</div>
                <div>Members: {project.memberIds.map((id) => users.find((user) => user.id === id)?.name).join(", ")}</div>
                <div>Tasks: {projectTasks.length}</div>
              </div>

              <div className="mt-5 flex flex-wrap gap-3">
                <Link to={`/projects/${project.id}`} className="btn-secondary">
                  View details
                </Link>
                {currentUser.role === "Admin" ? (
                  <>
                    <button type="button" className="btn-ghost" onClick={() => openEdit(project)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn-ghost text-rose-700"
                      onClick={() => window.confirm("Delete this project and its tasks?") && dispatch(deleteProject(project.id))}
                    >
                      Delete
                    </button>
                  </>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>

      <Modal title={editingProject ? "Edit project" : "Create project"} open={modalOpen} onClose={() => setModalOpen(false)}>
        <form className="grid gap-4" onSubmit={handleSubmit}>
          <input
            ref={nameRef}
            className="field"
            placeholder="Project name"
            value={formState.name}
            onChange={(event) => setFormState((current) => ({ ...current, name: event.target.value }))}
          />
          <textarea
            className="field min-h-28"
            placeholder="Project description"
            value={formState.description}
            onChange={(event) => setFormState((current) => ({ ...current, description: event.target.value }))}
          />
          <div className="grid gap-4 md:grid-cols-2">
            <input
              type="date"
              className="field"
              value={formState.deadline}
              onChange={(event) => setFormState((current) => ({ ...current, deadline: event.target.value }))}
            />
            <select
              className="field"
              value={formState.status}
              onChange={(event) => setFormState((current) => ({ ...current, status: event.target.value }))}
            >
              <option value="Active">Active</option>
              <option value="On Hold">On Hold</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">Assigned members</label>
            <div className="grid gap-3 md:grid-cols-2">
              {users.map((user) => (
                <label key={user.id} className="flex items-center gap-3 rounded-2xl border border-slate-200 p-3">
                  <input
                    type="checkbox"
                    checked={formState.memberIds.includes(user.id)}
                    onChange={(event) =>
                      setFormState((current) => ({
                        ...current,
                        memberIds: event.target.checked
                          ? [...current.memberIds, user.id]
                          : current.memberIds.filter((memberId) => memberId !== user.id)
                      }))
                    }
                  />
                  <span>{user.name}</span>
                </label>
              ))}
            </div>
          </div>

          {error ? <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div> : null}

          <div className="flex justify-end gap-3">
            <button type="button" className="btn-ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editingProject ? "Save project" : "Create project"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ProjectsPage;
