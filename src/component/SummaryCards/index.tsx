import type { UserSummary } from "../../data/userQueries";
import { useRenderCount } from "../../perf/metrics";

interface SummaryCardProps {
  label: string;
  value: string;
  detail: string;
}

export function SummaryCard({ label, value, detail }: SummaryCardProps) {
  useRenderCount("SummaryCard");

  return (
    <article className="summary-card">
      <h2>{label}</h2>
      <p className="summary-card__value">{value}</p>
      <p className="summary-card__detail">{detail}</p>
    </article>
  );
}

const numberFormat = new Intl.NumberFormat("en-US");
const currencyFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export default function SummaryCards({ summary }: { summary: UserSummary }) {
  useRenderCount("SummaryCards");
  const activeRate = summary.totalUsers ? (summary.activeUsers / summary.totalUsers) * 100 : 0;

  return (
    <section className="summary-cards" aria-label="Summary">
      <SummaryCard
        label="Total users"
        value={numberFormat.format(summary.totalUsers)}
        detail="All registered accounts"
      />
      <SummaryCard
        label="Active users"
        value={numberFormat.format(summary.activeUsers)}
        detail={`${activeRate.toFixed(1)}% of all users`}
      />
      <SummaryCard
        label="New this month"
        value={numberFormat.format(summary.newThisMonth)}
        detail="Signed up in December 2025"
      />
      <SummaryCard
        label="Monthly revenue"
        value={currencyFormat.format(summary.monthlyRevenue)}
        detail={`${currencyFormat.format(summary.averageSpend)} average per paying user`}
      />
    </section>
  );
}
