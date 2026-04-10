import { Link } from "react-router-dom";
import { useDragDrop } from "../../hooks/useDragDrop";
import StatusBadge from "../common/StatusBadge";
import { formatDate } from "../../utils/helpers";

const columns = ["To Do", "In Progress", "Review", "Done"];

const KanbanBoard = ({ tasks, usersById, projectsById, onMoveTask, onEditTask }) => {
  const { getDragProps, getDropZoneProps } = useDragDrop(onMoveTask);

  return (
    <div className="grid gap-4 xl:grid-cols-4">
      {columns.map((column) => (
        <section key={column} className="panel min-h-[420px] p-4" {...getDropZoneProps(column)}>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold">{column}</h3>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
              {tasks.filter((task) => task.status === column).length}
            </span>
          </div>

          <div className="grid gap-3">
            {tasks
              .filter((task) => task.status === column)
              .map((task) => (
                <article key={task.id} className="rounded-3xl border border-slate-200 bg-white/80 p-4" {...getDragProps(task.id)}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-semibold">{task.title}</div>
                      <div className="mt-1 text-xs text-slate-500">{projectsById[task.projectId]?.name}</div>
                    </div>
                    <StatusBadge value={task.priority} kind="priority" />
                  </div>
                  <div className="mt-3 text-sm text-slate-600">{task.description.slice(0, 90)}...</div>
                  <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                    <span>{usersById[task.assigneeId]?.name}</span>
                    <span>{formatDate(task.dueDate)}</span>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button type="button" className="btn-ghost px-3 py-2" onClick={() => onEditTask(task)}>
                      Edit
                    </button>
                    <Link to={`/tasks/${task.id}`} className="btn-ghost px-3 py-2">
                      Open
                    </Link>
                  </div>
                </article>
              ))}
          </div>
        </section>
      ))}
    </div>
  );
};

export default KanbanBoard;
