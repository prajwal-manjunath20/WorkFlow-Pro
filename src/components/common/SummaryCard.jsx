import styles from "./SummaryCard.module.css";

const SummaryCard = ({ label, value, accent, detail }) => (
  <div className={`panel ${styles.card} p-5`}>
    <div className="text-sm text-slate-500">{label}</div>
    <div className={`mt-3 text-3xl font-bold ${accent}`}>{value}</div>
    <div className="mt-2 text-sm text-slate-500">{detail}</div>
  </div>
);

export default SummaryCard;
