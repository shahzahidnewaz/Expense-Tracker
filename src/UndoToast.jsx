import { useEffect } from 'react'

const UNDO_MS = 6000;

function UndoToast({ transaction, onUndo, onDismiss }) {
  useEffect(() => {
    if (!transaction) return;
    const timer = setTimeout(onDismiss, UNDO_MS);
    return () => clearTimeout(timer);
  }, [transaction, onDismiss]);

  return (
    <div role="status">
      {transaction && (
        <div className="toast">
          <span>Deleted {transaction.description}.</span>
          <button type="button" className="link-btn" onClick={onUndo}>Undo</button>
        </div>
      )}
    </div>
  );
}

export default UndoToast
