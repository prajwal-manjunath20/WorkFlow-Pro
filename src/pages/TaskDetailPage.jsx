import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import StatusBadge from "../components/common/StatusBadge";
import { addTaskComment } from "../features/tasks/tasksSlice";
import { useAuth } from "../context/AuthContext";
import { formatDate, formatDateTime } from "../utils/helpers";

const TaskDetailPage = () => {
  const { taskId } = useParams();
  const dispatch = useDispatch();
  const { currentUser } = useAuth();
  const tasks = useSelector((state) => state.tasks.items);
  const projects = useSelector((state) => state.projects.items);
  const users = useSelector((state) => state.users.items);
  const [comment, setComment] = useState("");

  const task = tasks.find((item) => item.id === taskId);
  const project = projects.find((item) => item.id === task?.projectId);
  const assignee = users.find((item) => item.id === task?.assigneeId);
  const sortedActivity = useMemo(
    () => [...(task?.activity ?? [])].sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt)),
    [task]
  );

  if (!task) {
    return <div className="panel p-6">Task not found.</div>;
  }

  const handleCommentSubmit = async (event) => {
    event.preventDefault();
    if (!comment.trim()) return;
    await dispatch(
      addTaskComment({
        id: task.id,
        payload: {
          userId: currentUser.id,
          userName: currentUser.name,
          message: comment.trim()
        }
      })
    );
    setComment("");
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

        <div className="mt-8">
          <h3 className="font-semibold">Comments</h3>
          <form className="mt-4 grid gap-3" onSubmit={handleCommentSubmit}>
            <textarea
              className="field min-h-28"
              placeholder="Add a comment or update"
              value={comment}
              onChange={(event) => setComment(event.target.value)}
            />
            <div className="flex justify-end">
              <button type="submit" className="btn-primary">
                Submit comment
              </button>
            </div>
          </form>

          <div className="mt-5 grid gap-3">
            {(task.comments ?? []).map((item) => (
              <div key={item.id} className="rounded-3xl border border-slate-200 p-4">
                <div className="flex items-center justify-between">
                  <div className="font-semibold">{item.userName}</div>
                  <div className="text-xs text-slate-500">{formatDateTime(item.createdAt)}</div>
                </div>
                <div className="mt-2 text-sm text-slate-600">{item.message}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="panel p-6">
        <h3 className="font-semibold">Activity log</h3>
        <div className="mt-5 grid gap-3">
          {sortedActivity.map((item) => (
            <div key={item.id} className="rounded-3xl border border-slate-200 p-4">
              <div className="font-semibold">{item.message}</div>
              <div className="mt-1 text-xs text-slate-500">{formatDateTime(item.createdAt)}</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default TaskDetailPage;
