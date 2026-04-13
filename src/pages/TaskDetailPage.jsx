import { useEffect, useMemo, useRef, useReducer, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import StatusBadge from "../components/common/StatusBadge";
import Skeleton from "../components/ui/Skeleton";
import { addTaskComment, updateTask } from "../features/tasks/tasksSlice";
import { useAuth } from "../context/AuthContext";
import { formatDate, formatDateTime } from "../utils/helpers";
import { supabase, isSupabaseConfigured } from "../api/supabaseClient";

// ─── Mention-highlighting helper ─────────────────────────────────────────────
const renderCommentWithMentions = (text) => {
  const parts = text.split(/(@\w+)/g);
  return parts.map((part, i) =>
    part.startsWith("@") ? (
      <span key={i} className="font-semibold text-violet-600">{part}</span>
    ) : (
      part
    )
  );
};

// ─── Timer widget ─────────────────────────────────────────────────────────────
const TimerWidget = ({ taskId, userId }) => {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [totalLogged, setTotalLogged] = useState(null);
  const intervalRef = useRef(null);

  // Fetch existing logged time
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    supabase
      .from("time_logs")
      .select("duration_seconds")
      .eq("task_id", taskId)
      .then(({ data }) => {
        if (data) {
          setTotalLogged(data.reduce((sum, row) => sum + (row.duration_seconds ?? 0), 0));
        }
      });
  }, [taskId]);

  const start = () => {
    if (running) return;
    setRunning(true);
    intervalRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
  };

  const stop = async () => {
    if (!running) return;
    clearInterval(intervalRef.current);
    setRunning(false);

    if (seconds > 0 && isSupabaseConfigured && supabase) {
      await supabase.from("time_logs").insert({
        task_id: taskId,
        user_id: userId,
        duration_seconds: seconds
      });
      setTotalLogged((prev) => (prev ?? 0) + seconds);
    }
    setSeconds(0);
  };

  const reset = () => {
    clearInterval(intervalRef.current);
    setRunning(false);
    setSeconds(0);
  };

  // cleanup
  useEffect(() => () => clearInterval(intervalRef.current), []);

  const fmt = (s) => {
    const h = String(Math.floor(s / 3600)).padStart(2, "0");
    const m = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
    const sec = String(s % 60).padStart(2, "0");
    return `${h}:${m}:${sec}`;
  };

  const fmtTotal = (s) => {
    if (s == null) return "—";
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  return (
    <div className="rounded-3xl bg-slate-900 p-5 text-white">
      <h3 className="mb-3 text-sm font-semibold text-slate-300">Time Tracker</h3>
      <div className="mb-4 font-mono text-4xl font-bold tabular-nums tracking-widest text-white">
        {fmt(seconds)}
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          className="btn bg-emerald-500 text-white hover:bg-emerald-600"
          onClick={start}
          disabled={running}
          aria-label="Start timer"
        >
          Start
        </button>
        <button
          type="button"
          className="btn bg-rose-500 text-white hover:bg-rose-600"
          onClick={stop}
          disabled={!running}
          aria-label="Stop timer"
        >
          Stop
        </button>
        <button
          type="button"
          className="btn bg-slate-700 text-white hover:bg-slate-600"
          onClick={reset}
          aria-label="Reset timer"
        >
          ↺
        </button>
      </div>
      {totalLogged !== null && (
        <p className="mt-3 text-xs text-slate-400">Total logged: {fmtTotal(totalLogged)}</p>
      )}
    </div>
  );
};

// ─── File attachment zone ──────────────────────────────────────────────────────
const ALLOWED_TYPES = ["application/pdf", "image/png", "image/jpeg", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"];
const MAX_SIZE = 10 * 1024 * 1024; // 10MB

const FileAttachmentZone = ({ taskId, userId, userName }) => {
  const [attachments, setAttachments] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    supabase
      .from("task_attachments")
      .select("*")
      .eq("task_id", taskId)
      .order("uploaded_at", { ascending: false })
      .then(({ data }) => { if (data) setAttachments(data); });
  }, [taskId]);

  const handleUpload = async (file) => {
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type)) { alert("File type not allowed."); return; }
    if (file.size > MAX_SIZE) { alert("File is too large (max 10MB)."); return; }
    if (!isSupabaseConfigured || !supabase) { alert("Supabase is not configured."); return; }

    setUploading(true);
    try {
      const path = `${taskId}/${Date.now()}-${file.name}`;
      const { data: storageData, error: storageError } = await supabase.storage
        .from("task-attachments")
        .upload(path, file, { upsert: false });
      if (storageError) throw storageError;

      const { data: urlData } = supabase.storage.from("task-attachments").getPublicUrl(storageData.path);

      const { data: row, error: dbError } = await supabase
        .from("task_attachments")
        .insert({
          task_id: taskId,
          user_id: userId,
          file_url: urlData.publicUrl,
          file_name: file.name
        })
        .select("*")
        .single();
      if (dbError) throw dbError;
      setAttachments((prev) => [row, ...prev]);
    } catch (err) {
      alert(`Upload failed: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="mt-6">
      <h3 className="font-semibold">Attachments</h3>

      {/* Drop zone */}
      <div
        className={`mt-3 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 transition ${
          dragOver ? "border-brand-400 bg-brand-50" : "border-slate-200 hover:border-brand-300"
        }`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); handleUpload(e.dataTransfer.files[0]); }}
        onClick={() => fileInputRef.current?.click()}
        role="button"
        tabIndex={0}
        aria-label="Upload file"
        onKeyDown={(e) => e.key === "Enter" && fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".pdf,.png,.jpg,.jpeg,.docx,.xlsx"
          onChange={(e) => handleUpload(e.target.files[0])}
        />
        <svg className="mb-2 h-8 w-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
        </svg>
        <p className="text-sm text-slate-500">
          {uploading ? "Uploading…" : "Drag & drop or click to upload"}
        </p>
        <p className="mt-1 text-xs text-slate-400">PDF, PNG, JPG, DOCX, XLSX — max 10 MB</p>
      </div>

      {/* File list */}
      {attachments.length > 0 && (
        <div className="mt-3 grid gap-2">
          {attachments.map((att) => (
            <div key={att.id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white/80 px-4 py-3">
              <div>
                <div className="text-sm font-semibold">{att.file_name}</div>
                <div className="mt-0.5 text-xs text-slate-400">
                  {new Date(att.uploaded_at).toLocaleDateString("en-IN")}
                </div>
              </div>
              <a
                href={att.file_url}
                target="_blank"
                rel="noreferrer"
                className="btn-ghost px-3 py-1.5 text-xs"
                aria-label={`Download ${att.file_name}`}
              >
                Download
              </a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ─── @mention comment textarea ────────────────────────────────────────────────
const MentionTextarea = ({ value, onChange, users }) => {
  const [mention, setMention] = useState({ open: false, query: "", start: 0 });
  const textareaRef = useRef(null);

  const filtered = users.filter((u) =>
    u.name.toLowerCase().startsWith(mention.query.toLowerCase())
  );

  const handleChange = (e) => {
    const text = e.target.value;
    onChange(text);

    const cursor = e.target.selectionStart;
    const segment = text.slice(0, cursor);
    const match = segment.match(/@(\w*)$/);
    if (match) {
      setMention({ open: true, query: match[1], start: match.index });
    } else {
      setMention((m) => ({ ...m, open: false }));
    }
  };

  const insertMention = (name) => {
    const before = value.slice(0, mention.start);
    const after = value.slice(mention.start + 1 + mention.query.length);
    const newText = `${before}@${name} ${after}`;
    onChange(newText);
    setMention((m) => ({ ...m, open: false }));
    textareaRef.current?.focus();
  };

  return (
    <div className="relative">
      <textarea
        ref={textareaRef}
        className="field min-h-28"
        placeholder="Add a comment or update — type @ to mention someone"
        value={value}
        onChange={handleChange}
      />
      {mention.open && filtered.length > 0 && (
        <div className="absolute bottom-full left-0 z-10 mb-1 w-48 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
          {filtered.slice(0, 5).map((u) => (
            <button
              key={u.id}
              type="button"
              className="w-full px-4 py-2 text-left text-sm hover:bg-brand-50"
              onMouseDown={(e) => { e.preventDefault(); insertMention(u.name.replace(/\s+/g, "")); }}
            >
              {u.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

// ─── Main TaskDetailPage ───────────────────────────────────────────────────────
const TaskDetailPage = () => {
  const { taskId } = useParams();
  const dispatch = useDispatch();
  const { currentUser } = useAuth();
  const tasks = useSelector((state) => state.tasks.items);
  const projects = useSelector((state) => state.projects.items);
  const users = useSelector((state) => state.users.items);
  const taskStatus = useSelector((state) => state.tasks.status);

  const [comment, setComment] = useState("");
  const [requestChangesOpen, setRequestChangesOpen] = useState(false);
  const [requestChangesText, setRequestChangesText] = useState("");

  const task = tasks.find((item) => item.id === taskId);
  const project = projects.find((item) => item.id === task?.projectId);
  const assignee = users.find((item) => item.id === task?.assigneeId);

  const sortedActivity = useMemo(
    () => [...(task?.activity ?? [])].sort((l, r) => new Date(r.createdAt) - new Date(l.createdAt)),
    [task]
  );

  const isAdmin = currentUser.role === "Admin";
  const isAssignee = task?.assigneeId === currentUser.id;

  if (taskStatus === "loading" && !task) {
    return (
      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="panel p-6">
          <Skeleton className="mb-3 h-8 w-3/4 rounded-2xl" />
          <Skeleton className="h-4 w-full rounded" />
          <Skeleton className="mt-2 h-4 w-5/6 rounded" />
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {[1,2,3].map(i => <Skeleton key={i} className="h-16 rounded-3xl" />)}
          </div>
        </div>
        <div className="panel p-6">
          <Skeleton className="h-6 w-32 rounded-xl" />
          <div className="mt-4 grid gap-3">
            {[1,2,3].map(i => <Skeleton key={i} className="h-20 rounded-3xl" />)}
          </div>
        </div>
      </div>
    );
  }

  if (!task) {
    return <div className="panel p-6">Task not found.</div>;
  }

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    await dispatch(
      addTaskComment({
        id: task.id,
        payload: { userId: currentUser.id, userName: currentUser.name, message: comment.trim() }
      })
    );
    setComment("");
  };

  const handleStatusChange = async (newStatus) => {
    await dispatch(updateTask({ id: task.id, changes: { status: newStatus } }));
  };

  const handleApprove = async () => {
    await dispatch(updateTask({ id: task.id, changes: { status: "Done" } }));
    await dispatch(addTaskComment({
      id: task.id,
      payload: { userId: currentUser.id, userName: currentUser.name, message: "✅ Admin approved this task." }
    }));
  };

  const handleRequestChanges = async () => {
    if (!requestChangesText.trim()) return;
    await dispatch(updateTask({ id: task.id, changes: { status: "In Progress" } }));
    await dispatch(addTaskComment({
      id: task.id,
      payload: { userId: currentUser.id, userName: currentUser.name, message: `🔄 Changes requested: ${requestChangesText.trim()}` }
    }));
    setRequestChangesOpen(false);
    setRequestChangesText("");
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
      <section className="panel p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-bold">{task.title}</h2>
            <p className="mt-3 text-slate-600">{task.description}</p>
          </div>
          <div className="flex flex-col gap-2">
            <StatusBadge value={task.status} />
            <StatusBadge value={task.priority} kind="priority" />
          </div>
        </div>

        {/* Employee status dropdown — only for the assignee */}
        {isAssignee && !isAdmin && (
          <div className="mt-4 flex items-center gap-3 rounded-2xl bg-brand-50 px-4 py-3">
            <label htmlFor="task-status-select" className="text-sm font-semibold text-brand-700">
              Update status:
            </label>
            <select
              id="task-status-select"
              className="field w-auto"
              value={task.status}
              onChange={(e) => handleStatusChange(e.target.value)}
              aria-label="Update task status"
            >
              <option value="To Do">To Do</option>
              <option value="In Progress">In Progress</option>
              <option value="Review">Review</option>
              <option value="Done">Done</option>
            </select>
          </div>
        )}

        {/* Admin approval section */}
        {isAdmin && task.status === "Review" && (
          <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <p className="mb-3 text-sm font-semibold text-amber-800">⏳ This task is pending your review</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="btn bg-emerald-600 text-white hover:bg-emerald-700"
                onClick={handleApprove}
                aria-label="Approve task"
              >
                Approve ✓
              </button>
              <button
                type="button"
                className="btn bg-rose-100 text-rose-700 hover:bg-rose-200"
                onClick={() => setRequestChangesOpen((v) => !v)}
                aria-label="Request changes on task"
              >
                Request Changes
              </button>
            </div>
            {requestChangesOpen && (
              <div className="mt-3 grid gap-2">
                <textarea
                  className="field min-h-24"
                  placeholder="Describe what needs to be changed…"
                  value={requestChangesText}
                  onChange={(e) => setRequestChangesText(e.target.value)}
                />
                <div className="flex justify-end gap-2">
                  <button type="button" className="btn-ghost" onClick={() => setRequestChangesOpen(false)}>
                    Cancel
                  </button>
                  <button type="button" className="btn-primary" onClick={handleRequestChanges}>
                    Send feedback
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-3xl bg-slate-50 p-4">
            <div className="text-sm text-slate-500">Project</div>
            <div className="mt-2 font-semibold">{project?.name}</div>
          </div>
          <div className="rounded-3xl bg-slate-50 p-4">
            <div className="text-sm text-slate-500">Assignee</div>
            <div className="mt-2 font-semibold">{assignee?.name}</div>
          </div>
          <div className="rounded-3xl bg-slate-50 p-4">
            <div className="text-sm text-slate-500">Due date</div>
            <div className="mt-2 font-semibold">{formatDate(task.dueDate)}</div>
          </div>
        </div>

        {/* Timer — assignee only */}
        {(isAssignee || isAdmin) && isSupabaseConfigured && (
          <div className="mt-6">
            <TimerWidget taskId={taskId} userId={currentUser.id} />
          </div>
        )}

        {/* Comments */}
        <div className="mt-8">
          <h3 className="font-semibold">Comments</h3>
          <form className="mt-4 grid gap-3" onSubmit={handleCommentSubmit}>
            <MentionTextarea value={comment} onChange={setComment} users={users} />
            <div className="flex justify-end">
              <button type="submit" className="btn-primary">Submit comment</button>
            </div>
          </form>

          <div className="mt-5 grid gap-3">
            {(task.comments ?? []).map((item) => (
              <div key={item.id} className="rounded-3xl border border-slate-200 p-4">
                <div className="flex items-center justify-between">
                  <div className="font-semibold">{item.userName}</div>
                  <div className="text-xs text-slate-500">{formatDateTime(item.createdAt)}</div>
                </div>
                <div className="mt-2 text-sm text-slate-600">
                  {renderCommentWithMentions(item.message)}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* File attachments — assignee only */}
        {(isAssignee || isAdmin) && (
          <FileAttachmentZone taskId={taskId} userId={currentUser.id} userName={currentUser.name} />
        )}
      </section>

      <section className="grid gap-6">
        <div className="panel p-6">
          <h3 className="font-semibold">Activity log</h3>
          <div className="mt-5 grid gap-3">
            {sortedActivity.map((item) => (
              <div key={item.id} className="rounded-3xl border border-slate-200 p-4">
                <div className="font-semibold">{item.message}</div>
                <div className="mt-1 text-xs text-slate-500">{formatDateTime(item.createdAt)}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default TaskDetailPage;
