function Pager({ page, pageCount, rangeStart, rangeEnd, total, onPageChange }) {
  const pages = Array.from({ length: pageCount }, (_, i) => i + 1);

  return (
    <nav className="pager" aria-label="Transactions pages">
      <p className="pager-info" role="status">
        Showing {rangeStart}–{rangeEnd} of {total}
      </p>
      <div className="pager-pages">
        <button
          type="button"
          className="page-btn"
          aria-label="Previous page"
          disabled={page === 1}
          onClick={() => onPageChange(page - 1)}
        >
          ‹
        </button>
        {pages.map(n => (
          <button
            key={n}
            type="button"
            className="page-btn"
            aria-label={`Page ${n}`}
            aria-current={n === page ? "page" : undefined}
            onClick={() => onPageChange(n)}
          >
            {n}
          </button>
        ))}
        <button
          type="button"
          className="page-btn"
          aria-label="Next page"
          disabled={page === pageCount}
          onClick={() => onPageChange(page + 1)}
        >
          ›
        </button>
      </div>
    </nav>
  );
}

export default Pager
