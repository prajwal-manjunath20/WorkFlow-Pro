import { useEffect, useReducer, useRef, useState } from "react";

const formReducer = (state, action) => {
  switch (action.type) {
    case "change":
      return { ...state, [action.field]: action.value };
    case "reset":
      return action.payload;
    default:
      return state;
  }
};

const buildInitialState = (initialTask) => ({
  title: initialTask?.title ?? "",
  description: initialTask?.description ?? "",
  assigneeId: initialTask?.assigneeId ?? "",
  priority: initialTask?.priority ?? "Medium",
  dueDate: initialTask?.dueDate?.slice(0, 10) ?? "",
  projectId: initialTask?.projectId ?? "",
  status: initialTask?.status ?? "To Do"
});

const TaskForm = ({ initialTask, projects, users, onSubmit, onCancel }) => {
  const [formState, dispatch] = useReducer(formReducer, buildInitialState(initialTask));
  const [error, setError] = useState("");
  const titleRef = useRef(null);

  useEffect(() => {
    dispatch({ type: "reset", payload: buildInitialState(initialTask) });
  }, [initialTask]);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!formState.title.trim()) {
      setError("Task title is required.");
      titleRef.current?.focus();
      return;
    }
    if (!formState.assigneeId || !formState.projectId || !formState.dueDate) {
      setError("Assignee, project, and due date are mandatory.");
      return;
    }
    setError("");
    onSubmit({
      ...formState,
      title: formState.title.trim(),
      description: formState.description.trim(),
      dueDate: new Date(formState.dueDate).toISOString()
    });
  };

  return (
    <form className="grid gap-4" onSubmit={handleSubmit}>
      <div>
        <label className="mb-2 block text-sm font-semibold">Task title</label>
        <input
          ref={titleRef}
          className="field"
          value={formState.title}
          onChange={(event) => dispatch({ type: "change", field: "title", value: event.target.value })}
          placeholder="Enter task title"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold">Description</label>
        <textarea
          className="field min-h-28"
          value={formState.description}
          onChange={(event) => dispatch({ type: "change", field: "description", value: event.target.value })}
          placeholder="Describe the task expectations, deliverables, and collaborators"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-semibold">Assignee</label>
          <select
            className="field"
            value={formState.assigneeId}
            onChange={(event) => dispatch({ type: "change", field: "assigneeId", value: event.target.value })}
          >
            <option value="">Select assignee</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">Project</label>
          <select
            className="field"
            value={formState.projectId}
            onChange={(event) => dispatch({ type: "change", field: "projectId", value: event.target.value })}
          >
            <option value="">Select project</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">Priority</label>
          <select
            className="field"
            value={formState.priority}
            onChange={(event) => dispatch({ type: "change", field: "priority", value: event.target.value })}
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">Status</label>
          <select
            className="field"
            value={formState.status}
            onChange={(event) => dispatch({ type: "change", field: "status", value: event.target.value })}
          >
            <option value="To Do">To Do</option>
            <option value="In Progress">In Progress</option>
            <option value="Review">Review</option>
            <option value="Done">Done</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="mb-2 block text-sm font-semibold">Due date</label>
          <input
            type="date"
            className="field"
            value={formState.dueDate}
            onChange={(event) => dispatch({ type: "change", field: "dueDate", value: event.target.value })}
          />
        </div>
      </div>

      {error ? <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div> : null}

      <div className="flex justify-end gap-3">
        <button type="button" className="btn-ghost" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn-primary">
          {initialTask ? "Save changes" : "Create task"}
        </button>
      </div>
    </form>
  );
};

export default TaskForm;
