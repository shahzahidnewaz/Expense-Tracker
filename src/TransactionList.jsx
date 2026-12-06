import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { categories } from './categories'
import { dayParts, signedMoney } from './format'
import { totalsOf } from './spending'
import ConfirmDeleteDialog from './ConfirmDeleteDialog'
import Pager from './Pager'
import TransactionRow from './TransactionRow'
import UndoToast from './UndoToast'

const PAGE_SIZE = 5;

const sorters = {
  newest: (a, b) => b.date.localeCompare(a.date) || b.id - a.id,
  oldest: (a, b) => a.date.localeCompare(b.date) || a.id - b.id,
  largest: (a, b) => b.amount - a.amount || b.id - a.id,
};

const typeOptions = [["all", "All"], ["income", "Income"], ["expense", "Expenses"]];

function groupByDay(items, flat) {
  if (flat) return [{ date: null, items }];
  const groups = [];
  items.forEach(t => {
    const last = groups[groups.length - 1];
    if (last && last.date === t.date) last.items.push(t);
    else groups.push({ date: t.date, items: [t] });
  });
  return groups;
}

function TransactionList({ transactions, onDelete, onRestore, onEdit, filterCategory, onFilterCategoryChange }) {
  const [filterType, setFilterType] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");
  const [undo, setUndo] = useState(null);
  const [pending, setPending] = useState(null);
  const [page, setPage] = useState(1);
  const [lastView, setLastView] = useState("");
  const headingRef = useRef(null);

  useEffect(() => {
    if (undo) headingRef.current.focus();
  }, [undo]);

  const dismissUndo = useCallback(() => setUndo(null), []);

  const needle = query.trim().toLowerCase();

  const sorted = useMemo(
    () =>
      transactions
        .filter(t =>
          (filterType === "all" || t.type === filterType) &&
          (filterCategory === "all" || t.category === filterCategory) &&
          (!needle || t.description.toLowerCase().includes(needle) || t.category.includes(needle))
        )
        .sort(sorters[sort]),
    [transactions, filterType, filterCategory, needle, sort]
  );

  const view = `${filterType}|${filterCategory}|${needle}|${sort}`;
  if (view !== lastView) {
    setLastView(view);
    setPage(1);
  }

  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const pageItems = sorted.slice(pageStart, pageStart + PAGE_SIZE);
  const groups = groupByDay(pageItems, sort === "largest");

  const filtersActive = filterType !== "all" || filterCategory !== "all" || needle !== "";
  const clearFilters = () => {
    setFilterType("all");
    setQuery("");
    onFilterCategoryChange("all");
  };

  const confirmDelete = () => {
    onDelete(pending.id);
    setUndo(pending);
    setPending(null);
  };

  const handleUndo = () => {
    onRestore(undo);
    setUndo(null);
    headingRef.current.focus();
  };

  return (
    <div className="transactions">
      <div className="list-head">
        <h2 ref={headingRef} tabIndex={-1}>Transactions</h2>
        <p className="list-count" role="status">
          {filtersActive
            ? `${sorted.length} of ${transactions.length} match`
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
            {typeOptions.map(([value, label]) => (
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

      {pageItems.length === 0 ? (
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
          const dayNet = totalsOf(group.items).net;
          return (
            <section key={group.date ?? "all"} className="day">
              {parts && (
                <header className="day-head">
                  <h3 aria-label={parts.full}>
                    <span className="day-num">{parts.day}</span>
                    <span className="day-month">{parts.monthYear}</span>
                  </h3>
                  {group.items.length > 1 && (
                    <span className={dayNet < 0 ? "day-net expense-amount" : "day-net income-amount"}>
                      {signedMoney(dayNet)}
                    </span>
                  )}
                </header>
              )}
              <ul className="entries">
                {group.items.map(t => (
                  <TransactionRow
                    key={t.id}
                    transaction={t}
                    showDate={!group.date}
                    onEdit={onEdit}
                    onDelete={setPending}
                  />
                ))}
              </ul>
            </section>
          );
        })
      )}

      {pageCount > 1 && (
        <Pager
          page={currentPage}
          pageCount={pageCount}
          rangeStart={pageStart + 1}
          rangeEnd={pageStart + pageItems.length}
          total={sorted.length}
          onPageChange={setPage}
        />
      )}

      <ConfirmDeleteDialog transaction={pending} onConfirm={confirmDelete} onCancel={() => setPending(null)} />
      <UndoToast transaction={undo} onUndo={handleUndo} onDismiss={dismissUndo} />
    </div>
  );
}

export default TransactionList
