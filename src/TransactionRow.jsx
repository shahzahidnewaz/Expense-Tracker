import { categoryColors } from './categories'
import { entryAmount, formatShort } from './format'

function TransactionRow({ transaction: t, showDate, onEdit, onDelete }) {
  return (
    <li className="entry" style={{ "--cat": categoryColors[t.category] }}>
      <div className="entry-main">
        <span className="entry-desc">{t.description}</span>
        {t.note && <span className="entry-note">{t.note}</span>}
        <span className="entry-cat">
          {t.category}
          {showDate && <span className="entry-date">{formatShort(t.date)}</span>}
        </span>
      </div>
      <span className={t.type === "income" ? "income-amount entry-amount" : "expense-amount entry-amount"}>
        {entryAmount(t)}
      </span>
      <button type="button" className="edit-btn" aria-label={`Edit ${t.description}`} onClick={() => onEdit(t)}>
        Edit
      </button>
      <button type="button" className="delete-btn" aria-label={`Delete ${t.description}`} onClick={() => onDelete(t)}>
        Delete
      </button>
    </li>
  );
}

export default TransactionRow
