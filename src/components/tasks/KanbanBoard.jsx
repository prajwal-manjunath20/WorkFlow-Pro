import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useDragDrop } from "../../hooks/useDragDrop";
import StatusBadge from "../common/StatusBadge";
import { daysUntil, formatDate } from "../../utils/helpers";

const columns = ["To Do", "In Progress", "Review", "Done"];

const KanbanBoard = ({ tasks, usersById, projectsById, onMoveTask, onEditTask, isAdmin }) => {
  const { getDragProps, getDropZoneProps } = useDragDrop(onMoveTask);

  return (
    <div className="grid gap-4 xl:grid-cols-4">
      {columns.map((column) => {
        const columnTasks = tasks.filter((task) => task.status === column);
        return (
          <section key={column} className="panel min-h-[420px] p-4" {...getDropZoneProps(column)}>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-semibold">{column}</h3>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                {columnTasks.length}
              </span>
            </div>

            <div className="grid gap-3">
              {columnTasks.map((task, index) => {
                const isOverdue = daysUntil(task.dueDate) < 0 && task.status !== "Done";
                return (
                  <motion.article
                    key={task.id}
                    className="rounded-3xl border border-slate-200 bg-white/80 p-4"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.04, duration: 0.15 }}
                    {...getDragProps(task.id)}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-semibold leading-snug">{task.title}</div>
                        <div className="mt-1 text-xs text-slate-500">{projectsById[task.projectId]?.name}</div>
                      </div>
                      <StatusBadge value={task.priority} kind="priority" />
                    </div>

                    <div className="mt-3 text-sm text-slate-600">{task.description.slice(0, 90)}…</div>

                    <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                      <span>{usersById[task.assigneeId]?.name}</span>
                      <div className="flex items-center gap-2">
                        {isOverdue && (
                          <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-700">
                            Overdue
                          </span>
                        )}
                        <span>{formatDate(task.dueDate)}</span>
                      </div>
                    </div>

                    <div className="mt-4 flex gap-2">
                      {isAdmin && (
                        <button
                          type="button"
                          className="btn-ghost px-3 py-2"
                          onClick={() => onEditTask(task)}
                          aria-label={`Edit task ${task.title}`}
                        >
                          Edit
                        </button>
                      )}
                      <Link to={`/tasks/${task.id}`} className="btn-ghost px-3 py-2" aria-label={`Open task ${task.title}`}>
                        Open
                      </Link>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
};

export default KanbanBoard;
