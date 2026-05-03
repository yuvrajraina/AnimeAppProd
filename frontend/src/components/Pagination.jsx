import { ChevronLeft, ChevronRight } from "lucide-react";

function Pagination({ currentPage, hasNextPage, lastVisiblePage, onPageChange, loading }) {
  return (
    <nav className="pagination" aria-label="Anime results pagination">
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1 || loading}
        aria-label="Previous page"
      >
        <ChevronLeft size={18} aria-hidden="true" />
        Previous
      </button>
      <span>
        Page {currentPage}
        {lastVisiblePage ? ` of ${lastVisiblePage}` : ""}
      </span>
      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={!hasNextPage || loading}
        aria-label="Next page"
      >
        Next
        <ChevronRight size={18} aria-hidden="true" />
      </button>
    </nav>
  );
}

export default Pagination;
