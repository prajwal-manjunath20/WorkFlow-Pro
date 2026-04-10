import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import TaskFilters from "../components/tasks/TaskFilters";

describe("TaskFilters", () => {
  it("calls filter and sort handlers when selections change", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    const onSortChange = jest.fn();

    render(
      <TaskFilters
        filters={{ status: "", assigneeId: "", priority: "", due: "" }}
        onChange={onChange}
        sortBy="dueDate"
        onSortChange={onSortChange}
        users={[{ id: "u1", name: "Aarav Menon" }]}
      />
    );

    await user.selectOptions(screen.getByDisplayValue("All statuses"), "Review");
    await user.selectOptions(screen.getByDisplayValue("All assignees"), "u1");
    await user.selectOptions(screen.getByDisplayValue("Sort by due date"), "priority");

    expect(onChange).toHaveBeenCalledWith("status", "Review");
    expect(onChange).toHaveBeenCalledWith("assigneeId", "u1");
    expect(onSortChange).toHaveBeenCalledWith("priority");
  });
});
