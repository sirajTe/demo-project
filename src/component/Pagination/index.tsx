interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
}

const BUTTON =
  "rounded-md border border-line bg-white px-3 py-1 text-ink disabled:opacity-50";

export default function Pagination({ page, pageSize, total, onPageChange }: PaginationProps) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <nav
      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-muted"
      aria-label="Pagination"
    >
      <span role="status">
        Showing {from.toLocaleString()}–{to.toLocaleString()} of {total.toLocaleString()} users
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          className={BUTTON}
          disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          Previous
        </button>
        <span>
          Page {page} of {pageCount}
        </span>
        <button
          type="button"
          className={BUTTON}
          disabled={page >= pageCount} onClick={() => onPageChange(page + 1)}>
          Next
        </button>
      </div>
    </nav>
  );
}
