import { inventoryFacetsUrl, type InventoryFilters } from "../../api/contract";
import { useInventoryFacets } from "../../hooks/useInventory";

interface SummaryCardProps {
  label: string;
  value: string;
  detail: string;
}

function SummaryCard({ label, value, detail }: SummaryCardProps) {
  return (
    <article className="rounded-lg border border-line bg-white p-4">
      <h2 className="text-[0.85rem] font-medium text-muted">{label}</h2>
      <p className="mt-2 mb-1 text-[1.6rem] font-semibold">{value}</p>
      <p className="text-[0.8rem] text-muted">{detail}</p>
    </article>
  );
}

const number = new Intl.NumberFormat("en-GB");
const currency = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 });

export default function SummaryCards({ filters, refreshToken }: { filters: InventoryFilters; refreshToken: number }) {
  const facets = useInventoryFacets(filters, refreshToken);
  const totals = facets.data?.totals;
  const show = (format: (value: number) => string, value: number | undefined) =>
    value === undefined ? "—" : format(value);

  return (
    <section
      className="mb-4 grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3"
      aria-label="Summary"
      data-facets-key={facets.data ? inventoryFacetsUrl(facets.data.query) : ""}
      data-facets-request-key={inventoryFacetsUrl(filters)}
    >
      <SummaryCard label="Matching SKUs" value={show(number.format, totals?.skus)} detail="Items matching your filters" />
      <SummaryCard label="Units on hand" value={show(number.format, totals?.units)} detail="Across all warehouses" />
      <SummaryCard
        label="Inventory value"
        value={show(currency.format, totals?.inventoryValue)}
        detail="Quantity × unit price"
      />
      <SummaryCard
        label="Needs attention"
        value={show(number.format, totals === undefined ? undefined : totals.lowStock + totals.outOfStock)}
        detail={totals ? `${number.format(totals.lowStock)} low, ${number.format(totals.outOfStock)} out of stock` : "Low or out of stock"}
      />
    </section>
  );
}
