import { render, screen } from "@testing-library/react";
import SummaryCard from "../components/common/SummaryCard";

describe("SummaryCard", () => {
  it("renders the metric label, value, and detail", () => {
    render(<SummaryCard label="Completed Tasks" value={12} detail="Weekly throughput" accent="text-emerald-700" />);

    expect(screen.getByText("Completed Tasks")).toBeInTheDocument();
    expect(screen.getByText("12")).toBeInTheDocument();
    expect(screen.getByText("Weekly throughput")).toBeInTheDocument();
  });
});
