import { FiChevronLeft, FiChevronRight } from "react-icons/fi";

const Pagination = ({ page, pages, onPageChange }) => {
  if (!pages || pages <= 1) return null;

  const pageNumbers = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(pages, page + 2);
  for (let i = start; i <= end; i++) pageNumbers.push(i);

  return (
    <div className="flex items-center justify-center gap-2 mt-8">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className="btn-secondary !p-2 disabled:opacity-40"
        aria-label="Previous page"
      >
        <FiChevronLeft />
      </button>

      {start > 1 && (
        <>
          <button onClick={() => onPageChange(1)} className="btn-secondary !p-2 !px-3.5">
            1
          </button>
          {start > 2 && <span className="text-gray-400 px-1">...</span>}
        </>
      )}

      {pageNumbers.map((n) => (
        <button
          key={n}
          onClick={() => onPageChange(n)}
          className={n === page ? "btn-primary !p-2 !px-3.5" : "btn-secondary !p-2 !px-3.5"}
        >
          {n}
        </button>
      ))}

      {end < pages && (
        <>
          {end < pages - 1 && <span className="text-gray-400 px-1">...</span>}
          <button onClick={() => onPageChange(pages)} className="btn-secondary !p-2 !px-3.5">
            {pages}
          </button>
        </>
      )}

      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page >= pages}
        className="btn-secondary !p-2 disabled:opacity-40"
        aria-label="Next page"
      >
        <FiChevronRight />
      </button>
    </div>
  );
};

export default Pagination;
