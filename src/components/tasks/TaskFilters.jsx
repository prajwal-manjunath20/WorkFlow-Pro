const TaskFilters = ({ filters, onChange, sortBy, onSortChange, users }) => (
  <div className="panel grid gap-4 p-5 lg:grid-cols-5">
    <select className="field" value={filters.status} onChange={(event) => onChange("status", event.target.value)}>
      <option value="">All statuses</option>
      <option value="To Do">To Do</option>
      <option value="In Progress">In Progress</option>
      <option value="Review">Review</option>
      <option value="Done">Done</option>
    </select>

    <select className="field" value={filters.assigneeId} onChange={(event) => onChange("assigneeId", event.target.value)}>
      <option value="">All assignees</option>
      {users.map((user) => (
        <option key={user.id} value={user.id}>
          {user.name}
        </option>
      ))}
    </select>

    <select className="field" value={filters.priority} onChange={(event) => onChange("priority", event.target.value)}>
      <option value="">All priorities</option>
      <option value="Low">Low</option>
      <option value="Medium">Medium</option>
      <option value="High">High</option>
      <option value="Critical">Critical</option>
    </select>

    <select className="field" value={filters.due} onChange={(event) => onChange("due", event.target.value)}>
      <option value="">Any due date</option>
      <option value="overdue">Overdue</option>
      <option value="week">Due this week</option>
    </select>

    <select className="field" value={sortBy} onChange={(event) => onSortChange(event.target.value)}>
      <option value="dueDate">Sort by due date</option>
      <option value="priority">Sort by priority</option>
    </select>
  </div>
);

export default TaskFilters;
