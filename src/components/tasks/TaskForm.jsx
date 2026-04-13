import { useEffect, useReducer, useRef, useState } from "react";
import { useGeminiAI } from "../../hooks/useGeminiAI";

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
  const [aiDateBadge, setAiDateBadge] = useState(false);
  const titleRef = useRef(null);
  const { ask, loading: aiLoading } = useGeminiAI();

  useEffect(() => {
    dispatch({ type: "reset", payload: buildInitialState(initialTask) });
    setAiDateBadge(false);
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

  const handleSuggestDate = async () => {
    if (!formState.title.trim()) {
      setError("Enter a task title first so the AI can suggest a due date.");
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    const prompt = `Based on this task title and description, suggest a realistic due date from today's date (${today}). Respond with ONLY a date in YYYY-MM-DD format, nothing else.\n\nTitle: ${formState.title}\nDescription: ${formState.description}`;
    const result = await ask(prompt);
    if (result) {
      const match = result.trim().match(/\d{4}-\d{2}-\d{2}/);
      if (match) {
        dispatch({ type: "change", field: "dueDate", value: match[0] });
        setAiDateBadge(true);
      }
    }
  };

  return (
    <form className="grid gap-4" onSubmit={handleSubmit}>
      <div>
        <label className="mb-2 block text-sm font-semibold" htmlFor="task-title">Task title</label>
        <input
          id="task-title"
          ref={titleRef}
          className="field"
          value={formState.title}
          onChange={(event) => dispatch({ type: "change", field: "title", value: event.target.value })}
          placeholder="Enter task title"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold" htmlFor="task-description">Description</label>
        <textarea
          id="task-description"
          className="field min-h-28"
          value={formState.description}
          onChange={(event) => dispatch({ type: "change", field: "description", value: event.target.value })}
          placeholder="Describe the task expectations, deliverables, and collaborators"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-semibold" htmlFor="task-assignee">Assignee</label>
          <select
            id="task-assignee"
            className="field"
            value={formState.assigneeId}
            onChange={(event) => dispatch({ type: "change", field: "assigneeId", value: event.target.value })}
          >
            <option value="">Select assignee</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>{user.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold" htmlFor="task-project">Project</label>
          <select
            id="task-project"
            className="field"
            value={formState.projectId}
            onChange={(event) => dispatch({ type: "change", field: "projectId", value: event.target.value })}
          >
            <option value="">Select project</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>{project.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold" htmlFor="task-priority">Priority</label>
          <select
            id="task-priority"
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
          <label className="mb-2 block text-sm font-semibold" htmlFor="task-status">Status</label>
          <select
            id="task-status"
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
          <div className="mb-2 flex items-center justify-between">
            <label className="block text-sm font-semibold" htmlFor="task-due-date">Due date</label>
            <div className="flex items-center gap-2">
              {aiDateBadge && (
                <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-bold uppercase text-violet-700">
                  AI Suggested
                </span>
              )}
              <button
                type="button"
                className="text-xs font-semibold text-brand-600 hover:underline disabled:opacity-50"
                onClick={handleSuggestDate}
                disabled={aiLoading}
                aria-label="Suggest due date with AI"
              >
                {aiLoading ? "Asking AI…" : "✨ Suggest due date"}
              </button>
            </div>
          </div>
          <input
            id="task-due-date"
            type="date"
            className="field"
            value={formState.dueDate}
            onChange={(event) => { dispatch({ type: "change", field: "dueDate", value: event.target.value }); setAiDateBadge(false); }}
          />
        </div>
      </div>

      {error ? <div className="rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">{error}</div> : null}

      <div className="flex justify-end gap-3">
        <button type="button" className="btn-ghost" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn-primary">{initialTask ? "Save changes" : "Create task"}</button>
      </div>
    </form>
  );
};

export default TaskForm;
