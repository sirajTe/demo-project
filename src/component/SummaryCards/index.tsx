import {memo} from "react"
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
    <article className="rounded-lg border border-line bg-white p-4">
      <h2 className="text-[0.85rem] font-medium text-muted">{label}</h2>
      <p className="mt-2 mb-1 text-[1.6rem] font-semibold">{value}</p>
      <p className="text-[0.8rem] text-muted">{detail}</p>
    </article>
  );
}

const numberFormat = new Intl.NumberFormat("en-US");
const currencyFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export default memo(function SummaryCards({ summary }: { summary: UserSummary }) {
  useRenderCount("SummaryCards");
  const activeRate = summary.totalUsers ? (summary.activeUsers / summary.totalUsers) * 100 : 0;

  return (
    <section
      className="mb-4 grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3"
      aria-label="Summary"
    >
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
})
