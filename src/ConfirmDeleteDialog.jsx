import { useEffect, useRef } from 'react'
import { entryAmount } from './format'

function ConfirmDeleteDialog({ transaction, onConfirm, onCancel }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (transaction && !dialog.open) dialog.showModal();
    else if (!transaction && dialog.open) dialog.close();
  }, [transaction]);

  return (
    <dialog
      ref={dialogRef}
      className="confirm"
      aria-labelledby="confirm-title"
      onClose={onCancel}
      onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}
    >
      {transaction && (
        <div className="confirm-body">
          <h2 id="confirm-title">Delete this transaction?</h2>
          <p className="confirm-text">
            {transaction.description}, {entryAmount(transaction)}. You can undo for a few seconds after deleting.
          </p>
          <div className="confirm-actions">
            <button type="button" className="ghost-btn" autoFocus onClick={onCancel}>Cancel</button>
            <button type="button" className="danger-btn" onClick={onConfirm}>Delete</button>
          </div>
        </div>
      )}
    </dialog>
  );
}

export default ConfirmDeleteDialog
