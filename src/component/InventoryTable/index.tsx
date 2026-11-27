import {
  AVAILABILITY_LABELS,
  inventoryPageUrl,
  type Availability,
  type SortDirection,
  type SortKey,
} from "../../api/contract";
import type { InventoryPageState } from "../../hooks/useInventory";

interface InventoryTableProps {
  state: InventoryPageState;
  requestKey: string;
  sort: { key: SortKey; dir: SortDirection };
  onSort: (key: SortKey) => void;
}

const COLUMNS: { key: SortKey; label: string; numeric?: boolean }[] = [
  { key: "sku", label: "SKU" },
  { key: "name", label: "Name" },
  { key: "category", label: "Category" },
  { key: "quantity", label: "Quantity", numeric: true },
  { key: "price", label: "Unit price", numeric: true },
  { key: "updatedAt", label: "Updated" },
];

const AVAILABILITY_STYLES: Record<Availability, string> = {
  in_stock: "bg-green-100 text-green-800",
  low_stock: "bg-yellow-100 text-yellow-800",
  out_of_stock: "bg-red-100 text-red-800",
  backorder: "bg-slate-100 text-slate-600",
};

const CELL = "border-b border-line px-4 py-2 text-left whitespace-nowrap";
const price = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });

export default function InventoryTable({ state, requestKey, sort, onSort }: InventoryTableProps) {
  const { data, loading, error } = state;
  const items = data?.items ?? [];

  return (
    <div className="relative">
      <p role="status" aria-live="polite" className="px-4 pt-3 text-[0.85rem] text-muted">
        {loading ? "Loading inventory…" : " "}
      </p>
      {error && (
        <p role="alert" className="mx-4 mt-2 rounded-md bg-red-50 px-3 py-2 text-red-800">
          {error.message}
        </p>
      )}

      <table
        className="w-full border-collapse text-[0.9rem]"
        aria-busy={loading}
        data-result-key={data ? inventoryPageUrl(data.query) : ""}
        data-request-key={requestKey}
      >
        <thead>
          <tr>
            {COLUMNS.map((column) => (
              <th
                key={column.key}
                className={`${CELL} ${column.numeric ? "text-right" : ""}`}
                aria-sort={sort.key === column.key ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}
              >
                <button type="button" className="font-semibold" onClick={() => onSort(column.key)}>
                  {column.label}
                  {sort.key === column.key && (sort.dir === "asc" ? " ▲" : " ▼")}
                </button>
              </th>
            ))}
            <th className={CELL}>Availability</th>
          </tr>
        </thead>
        <tbody>
          {data && items.length === 0 ? (
            <tr>
              <td colSpan={COLUMNS.length + 1} className={`${CELL} text-center text-muted`}>
                No items match your filters.
              </td>
            </tr>
          ) : (
            items.map((item) => (
              <tr key={item.id}>
                <td className={`${CELL} font-mono text-[0.85rem]`}>{item.sku}</td>
                <td className={CELL}>{item.name}</td>
                <td className={CELL}>{item.category}</td>
                <td className={`${CELL} text-right`}>{item.quantity.toLocaleString()}</td>
                <td className={`${CELL} text-right`}>{price.format(item.price)}</td>
                <td className={CELL}>{item.updatedAt}</td>
                <td className={CELL}>
                  <span className={`rounded-full px-2 py-0.5 text-[0.8rem] ${AVAILABILITY_STYLES[item.availability]}`}>
                    {AVAILABILITY_LABELS[item.availability]}
                  </span>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
