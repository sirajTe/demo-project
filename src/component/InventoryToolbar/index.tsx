import {
  AVAILABILITIES,
  AVAILABILITY_LABELS,
  CATEGORIES,
  inventoryFacetsUrl,
  type InventoryFilters,
} from "../../api/contract";
import { useInventoryFacets } from "../../hooks/useInventory";

interface InventoryToolbarProps {
  filters: InventoryFilters;
  refreshToken: number;
  onQueryChange: (q: string) => void;
  onCategoryChange: (category: InventoryFilters["category"]) => void;
  onAvailabilityChange: (availability: InventoryFilters["availability"]) => void;
  onRefresh: () => void;
}

const AVAILABILITY_OPTIONS: InventoryFilters["availability"][] = ["all", ...AVAILABILITIES];

export default function InventoryToolbar({
  filters,
  refreshToken,
  onQueryChange,
  onCategoryChange,
  onAvailabilityChange,
  onRefresh,
}: InventoryToolbarProps) {
  const facets = useInventoryFacets(filters, refreshToken);
  const counts = facets.data?.categoryCounts;
  const countLabel = (n?: number) => (n === undefined ? "" : ` (${n.toLocaleString()})`);

  return (
    <div
      className="flex flex-wrap items-center gap-3 border-b border-line p-4"
      data-facets-key={facets.data ? inventoryFacetsUrl(facets.data.query) : ""}
      data-facets-request-key={inventoryFacetsUrl(filters)}
    >
      <input
        type="search"
        className="flex-[1_1_240px] rounded-md border border-line px-3 py-2"
        placeholder="Search by name, SKU or category"
        aria-label="Search inventory"
        value={filters.q}
        onChange={(event) => onQueryChange(event.target.value)}
      />

      <label className="flex items-center gap-1.5 text-muted">
        Category
        <select
          className="rounded-md border border-line bg-white p-1.5 text-ink"
          value={filters.category}
          onChange={(event) => onCategoryChange(event.target.value as InventoryFilters["category"])}
        >
          <option value="all">All categories{countLabel(counts?.all)}</option>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
              {countLabel(counts?.[category])}
            </option>
          ))}
        </select>
      </label>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by availability">
        {AVAILABILITY_OPTIONS.map((availability) => (
          <button
            key={availability}
            type="button"
            className="rounded-full border border-line bg-white px-2.5 py-1 aria-pressed:border-accent aria-pressed:bg-blue-50 aria-pressed:text-accent"
            aria-pressed={filters.availability === availability}
            onClick={() => onAvailabilityChange(availability)}
          >
            {availability === "all" ? "Any availability" : AVAILABILITY_LABELS[availability]}
          </button>
        ))}
      </div>

      <button
        type="button"
        className="ml-auto rounded-md border border-line bg-white px-3 py-1.5"
        onClick={onRefresh}
      >
        Refresh
      </button>
    </div>
  );
}
