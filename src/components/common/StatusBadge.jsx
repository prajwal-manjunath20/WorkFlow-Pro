import { priorityTone, statusTone } from "../../utils/helpers";

const StatusBadge = ({ value, kind = "status" }) => {
  const palette = kind === "priority" ? priorityTone : statusTone;
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${palette[value] ?? "bg-slate-200 text-slate-700"}`}>
      {value}
    </span>
  );
};

export default StatusBadge;
