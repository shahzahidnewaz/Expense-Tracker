import { useEffect, useRef, useState } from 'react'
import { categories } from './categories'

function TransactionForm({ onAdd, editing, onUpdate, onEditDone }) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("expense");
  const [category, setCategory] = useState("food");
  const [date, setDate] = useState("");
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(timer);
  }, [notice]);
  const [shownEdit, setShownEdit] = useState(null);
  if (editing !== shownEdit) {
    setShownEdit(editing);
    if (editing) {
      setDescription(editing.description);
      setAmount(String(editing.amount));
      setType(editing.type);
      setCategory(editing.category);
      setDate(editing.date);
      setError(null);
      setNotice(null);
    }
  }

  useEffect(() => {
    if (editing && !dialogRef.current.open) dialogRef.current.showModal();
  }, [editing]);

  const resetFields = () => {
    setDescription("");
    setAmount("");
    setType("expense");
    setCategory("food");
    setDate("");
  };

  const openDrawer = () => {
    resetFields();
    setError(null);
    setNotice(null);
    dialogRef.current.showModal();
  };

  const closeDrawer = () => dialogRef.current.close();

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = description.trim();

    if (!trimmed) {
      setError("Enter a description.");
      return;
    }
    if (!(Number(amount) > 0)) {
      setError("Enter an amount greater than 0.");
      return;
    }

    if (editing && !date) {
      setError("Enter a date.");
      return;
    }

    if (editing) {
      onUpdate({ ...editing, description: trimmed, amount: Number(amount), type, category, date });
      setNotice(`Saved changes to ${trimmed}.`);
    } else {
      onAdd({
        id: Date.now(),
        description: trimmed,
        amount: Number(amount),
        type,
        category,
        date: new Date().toISOString().split('T')[0],
      });
      setNotice(`Added ${trimmed}.`);
    }
    resetFields();
    setError(null);
    closeDrawer();
  };

  const edit = (setter) => (e) => {
    setter(e.target.value);
    setError(null);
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
        <form onSubmit={handleSubmit} noValidate>
          <h2 id="drawer-title">{editing ? "Edit transaction" : "Add transaction"}</h2>

          <fieldset className="segmented-wrap">
            <legend>Type</legend>
            <div className="segmented">
              <label>
                <input type="radio" name="type" value="expense" checked={type === "expense"} onChange={edit(setType)} />
                <span>Expense</span>
              </label>
              <label>
                <input type="radio" name="type" value="income" checked={type === "income"} onChange={edit(setType)} />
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
              onChange={edit(setDescription)}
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
                onChange={edit(setAmount)}
              />
            </label>
            <label className="field">
              Category
              <select value={category} onChange={edit(setCategory)}>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </label>
          </div>

          {editing && (
            <label className="field">
              Date
              <input type="date" value={date} onChange={edit(setDate)} />
            </label>
          )}

          <p className="form-error" role="alert">{error}</p>

          <div className="drawer-actions">
            <button type="button" className="ghost-btn" onClick={closeDrawer}>Cancel</button>
            <button type="submit" className="add-btn">{editing ? "Save changes" : "Add transaction"}</button>
          </div>
        </form>
      </dialog>
    </div>
  );
}

export default TransactionForm
