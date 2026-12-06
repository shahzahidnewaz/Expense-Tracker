import { useEffect, useRef, useState } from 'react'
import { categories, categoryColors } from './categories'
import { money } from './format'

const dayParts = (date) => {
  const d = new Date(`${date}T00:00:00Z`);
  const fmt = (opts) => d.toLocaleDateString(undefined, { ...opts, timeZone: 'UTC' });
  return {
    day: fmt({ day: 'numeric' }),
    monthYear: `${fmt({ month: 'short' })}, ${fmt({ year: 'numeric' })}`,
    full: fmt({ weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }),
  };
};

const formatShort = (date) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString(undefined, {
    month: 'short', day: 'numeric', timeZone: 'UTC',
  });

const signed = (n) => `${n > 0 ? "+" : ""}${money(n)}`;
const net = (items) => items.reduce((sum, t) => sum + (t.type === "income" ? t.amount : -t.amount), 0);

const PAGE_SIZE = 5;

const sorters = {
  newest: (a, b) => b.date.localeCompare(a.date) || b.id - a.id,
  oldest: (a, b) => a.date.localeCompare(b.date) || a.id - b.id,
  largest: (a, b) => b.amount - a.amount || b.id - a.id,
};

function TransactionList({ transactions, onDelete, onRestore, onEdit, filterCategory, onFilterCategoryChange }) {
  const [filterType, setFilterType] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");
  const [undo, setUndo] = useState(null);
  const [pending, setPending] = useState(null);
  const [page, setPage] = useState(1);
  const [lastView, setLastView] = useState("");
  const confirmRef = useRef(null);

  useEffect(() => {
    const dialog = confirmRef.current;
    if (pending && !dialog.open) dialog.showModal();
  }, [pending]);

  useEffect(() => {
    if (!undo) return;
    const timer = setTimeout(() => setUndo(null), 6000);
    return () => clearTimeout(timer);
  }, [undo]);

  const needle = query.trim().toLowerCase();
  const filtered = transactions.filter(t =>
    (filterType === "all" || t.type === filterType) &&
    (filterCategory === "all" || t.category === filterCategory) &&
    (!needle || t.description.toLowerCase().includes(needle) || t.category.includes(needle))
  );
  const view = `${filterType}|${filterCategory}|${needle}|${sort}`;
  if (view !== lastView) {
    setLastView(view);
    setPage(1);
  }

  const sorted = [...filtered].sort(sorters[sort]);
  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const pageItems = sorted.slice(pageStart, pageStart + PAGE_SIZE);

  const groups = [];
  if (sort === "largest") {
    groups.push({ date: null, items: pageItems });
  } else {
    pageItems.forEach(t => {
      const last = groups[groups.length - 1];
      if (last && last.date === t.date) last.items.push(t);
      else groups.push({ date: t.date, items: [t] });
    });
  }

  const filtersActive = filterType !== "all" || filterCategory !== "all" || needle !== "";
  const clearFilters = () => {
    setFilterType("all");
    setQuery("");
    onFilterCategoryChange("all");
  };

  const confirmDelete = () => {
    onDelete(pending.id);
    setUndo(pending);
    confirmRef.current.close();
  };

  const handleUndo = () => {
    onRestore(undo);
    setUndo(null);
  };


  return (
    <div className="transactions">
      <div className="list-head">
        <h2>Transactions</h2>
        <p className="list-count" role="status">
          {filtersActive
            ? `${filtered.length} of ${transactions.length} match`
            : `${transactions.length} ${transactions.length === 1 ? "transaction" : "transactions"}`}
        </p>
      </div>

      <div className="toolbar">
        <input
          type="search"
          className="search"
          placeholder="Search by description or category"
          aria-label="Search transactions"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <fieldset className="segmented-wrap">
          <legend className="sr-only">Filter by type</legend>
          <div className="segmented">
            {[["all", "All"], ["income", "Income"], ["expense", "Expenses"]].map(([value, label]) => (
              <label key={value}>
                <input
                  type="radio"
                  name="filter-type"
                  value={value}
                  checked={filterType === value}
                  onChange={(e) => setFilterType(e.target.value)}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <select aria-label="Filter by category" value={filterCategory} onChange={(e) => onFilterCategoryChange(e.target.value)}>
          <option value="all">All categories</option>
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        <select aria-label="Sort transactions" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="largest">Largest first</option>
        </select>
        {filtersActive && (
          <button type="button" className="link-btn" onClick={clearFilters}>Clear filters</button>
        )}
      </div>

      {groups.length === 0 ? (
        <p className="empty">
          {transactions.length === 0
            ? "No transactions yet. Select Add transaction to record your first one."
            : "Nothing matches these filters."}
          {filtersActive && (
            <button type="button" className="link-btn" onClick={clearFilters}>Clear filters</button>
          )}
        </p>
      ) : (
        groups.map(group => {
          const parts = group.date && dayParts(group.date);
          const dayNet = net(group.items);
          return (
            <section key={group.date ?? "all"} className="day">
              {parts && (
                <header className="day-head">
                  <h3 aria-label={parts.full}>
                    <span className="day-num">{parts.day}</span>
                    <span className="day-month">{parts.monthYear}</span>
                  </h3>
                  {group.items.length > 1 && (
                    <span className={dayNet < 0 ? "day-net expense-amount" : "day-net income-amount"}>{signed(dayNet)}</span>
                  )}
                </header>
              )}
              <ul className="entries">
                {group.items.map(t => (
                  <li
                    key={t.id}
                    className="entry"
                    style={{ "--cat": categoryColors[t.category] }}
                  >
                    <div className="entry-main">
                      <span className="entry-desc">{t.description}</span>
                      {t.note && <span className="entry-note">{t.note}</span>}
                      <span className="entry-cat">
                        {t.category}
                        {!group.date && <span className="entry-date">{formatShort(t.date)}</span>}
                      </span>
                    </div>
                    <span className={t.type === "income" ? "income-amount entry-amount" : "expense-amount entry-amount"}>
                      {t.type === "income" ? "+" : "-"}{money(t.amount)}
                    </span>
                    <button
                      type="button"
                      className="edit-btn"
                      aria-label={`Edit ${t.description}`}
                      onClick={() => onEdit(t)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="delete-btn"
                      aria-label={`Delete ${t.description}`}
                      onClick={() => setPending(t)}
                    >
                      Delete
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          );
        })
      )}

      {pageCount > 1 && (
        <nav className="pager" aria-label="Transactions pages">
          <p className="pager-info" role="status">
            Showing {pageStart + 1}–{pageStart + pageItems.length} of {sorted.length}
          </p>
          <div className="pager-pages">
            <button
              type="button"
              className="page-btn"
              aria-label="Previous page"
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
            >
              ‹
            </button>
            {Array.from({ length: pageCount }, (_, i) => i + 1).map(n => (
              <button
                key={n}
                type="button"
                className="page-btn"
                aria-label={`Page ${n}`}
                aria-current={n === currentPage ? "page" : undefined}
                onClick={() => setPage(n)}
              >
                {n}
              </button>
            ))}
            <button
              type="button"
              className="page-btn"
              aria-label="Next page"
              disabled={currentPage === pageCount}
              onClick={() => setPage(currentPage + 1)}
            >
              ›
            </button>
          </div>
        </nav>
      )}

      <dialog
        ref={confirmRef}
        className="confirm"
        aria-labelledby="confirm-title"
        onClose={() => setPending(null)}
        onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
      >
        {pending && (
          <>
            <h2 id="confirm-title">Delete this transaction?</h2>
            <p className="confirm-text">
              {pending.description}, {pending.type === "income" ? "+" : "-"}{money(pending.amount)}.
              You can undo for a few seconds after deleting.
            </p>
            <div className="confirm-actions">
              <button type="button" className="ghost-btn" autoFocus onClick={() => confirmRef.current.close()}>Cancel</button>
              <button type="button" className="danger-btn" onClick={confirmDelete}>Delete</button>
            </div>
          </>
        )}
      </dialog>

      {undo && (
        <div className="toast" role="status">
          <span>Deleted {undo.description}.</span>
          <button type="button" className="link-btn" onClick={handleUndo}>Undo</button>
        </div>
      )}
    </div>
  );
}

export default TransactionList
