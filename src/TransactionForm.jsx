import { useEffect, useRef, useState } from 'react'
import { categories } from './categories'

const NOTICE_MS = 4000;

function DrawerFields({ editing, onSave, onCancel }) {
  const [description, setDescription] = useState(editing?.description ?? "");
  const [amount, setAmount] = useState(editing ? String(editing.amount) : "");
  const [type, setType] = useState(editing?.type ?? "expense");
  const [category, setCategory] = useState(editing?.category ?? "food");
  const [date, setDate] = useState(editing?.date ?? "");
  const [error, setError] = useState(null);

  const bindField = (setter) => (e) => {
    setter(e.target.value);
    setError(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = description.trim();
    const value = Number(amount);

    if (!trimmed) return setError("Enter a description.");
    if (!(value > 0)) return setError("Enter an amount greater than 0.");
    if (editing && !date) return setError("Enter a date.");

    onSave({ description: trimmed, amount: value, type, category, date });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <h2 id="drawer-title">{editing ? "Edit transaction" : "Add transaction"}</h2>

      <fieldset className="segmented-wrap">
        <legend>Type</legend>
        <div className="segmented">
          <label>
            <input type="radio" name="type" value="expense" checked={type === "expense"} onChange={bindField(setType)} />
            <span>Expense</span>
          </label>
          <label>
            <input type="radio" name="type" value="income" checked={type === "income"} onChange={bindField(setType)} />
            <span>Income</span>
          </label>
        </div>
      </fieldset>

      <label className="field">
        Description
        <input
          autoFocus
          type="text"
          placeholder="e.g. Groceries"
          value={description}
          onChange={bindField(setDescription)}
        />
      </label>

      <div className="field-row">
        <label className="field">
          Amount
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            placeholder="0"
            value={amount}
            onChange={bindField(setAmount)}
          />
        </label>
        <label className="field">
          Category
          <select value={category} onChange={bindField(setCategory)}>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </label>
      </div>

      {editing && (
        <label className="field">
          Date
          <input type="date" value={date} onChange={bindField(setDate)} />
        </label>
      )}

      <p className="form-error" role="alert">{error}</p>

      <div className="drawer-actions">
        <button type="button" className="ghost-btn" onClick={onCancel}>Cancel</button>
        <button type="submit" className="add-btn">{editing ? "Save changes" : "Add transaction"}</button>
      </div>
    </form>
  );
}

function TransactionForm({ onAdd, editing, onUpdate, onEditDone }) {
  const [notice, setNotice] = useState(null);
  const [openCount, setOpenCount] = useState(0);
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), NOTICE_MS);
    return () => clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (editing && !dialogRef.current.open) dialogRef.current.showModal();
  }, [editing]);

  const openDrawer = () => {
    setOpenCount(count => count + 1);
    setNotice(null);
    dialogRef.current.showModal();
  };

  const closeDrawer = () => dialogRef.current.close();

  const handleSave = (fields) => {
    if (editing) {
      onUpdate({ ...editing, ...fields });
      setNotice(`Saved changes to ${fields.description}.`);
    } else {
      onAdd({
        id: Date.now(),
        description: fields.description,
        amount: fields.amount,
        type: fields.type,
        category: fields.category,
        date: new Date().toLocaleDateString('en-CA'),
      });
      setNotice(`Added ${fields.description}.`);
    }
    closeDrawer();
  };

  return (
    <div className="add-transaction">
      <button type="button" className="add-btn" onClick={openDrawer}>
        Add transaction
      </button>
      <p className="notice" role="status">{notice}</p>

      <dialog
        ref={dialogRef}
        className="drawer"
        aria-labelledby="drawer-title"
        onClose={onEditDone}
        onClick={(e) => { if (e.target === e.currentTarget) closeDrawer(); }}
      >
        <DrawerFields
          key={`${editing?.id ?? "new"}-${openCount}`}
          editing={editing}
          onSave={handleSave}
          onCancel={closeDrawer}
        />
      </dialog>
    </div>
  );
}

export default TransactionForm
