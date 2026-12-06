import { useEffect, useState } from 'react'
import './App.css'
import Summary from './Summary'
import SpendingChart from './SpendingChart'
import TransactionForm from './TransactionForm'
import TransactionList from './TransactionList'

const STORAGE_KEY = "transactions";

const SEED_TRANSACTIONS = [
  { id: 1, description: "Salary", amount: 5000, type: "income", category: "salary", date: "2025-01-01" },
  { id: 2, description: "Rent", amount: 1200, type: "expense", category: "housing", date: "2025-01-02" },
  { id: 3, description: "Groceries", amount: 150, type: "expense", category: "food", date: "2025-01-03" },
  { id: 4, description: "Freelance Work", amount: 800, type: "expense", category: "salary", date: "2025-01-05" },
  { id: 5, description: "Electric Bill", amount: 95, type: "expense", category: "utilities", date: "2025-01-06", note: "January usage, paid by card" },
  { id: 6, description: "Dinner Out", amount: 65, type: "expense", category: "food", date: "2025-01-07", note: "Team dinner downtown" },
  { id: 7, description: "Gas", amount: 45, type: "expense", category: "transport", date: "2025-01-08", note: "Full tank before the weekend trip" },
  { id: 8, description: "Netflix", amount: 15, type: "expense", category: "entertainment", date: "2025-01-10" },
];

function loadTransactions() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved)) return saved;
  } catch {
    return SEED_TRANSACTIONS;
  }
  return SEED_TRANSACTIONS;
}

function App() {
  const [transactions, setTransactions] = useState(loadTransactions);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [editing, setEditing] = useState(null);
  const [theme, setTheme] = useState(() =>
    localStorage.getItem("theme") ??
    (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark")
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("theme", theme);
  }, [theme]);

  const addTransaction = (transaction) => {
    setTransactions([...transactions, transaction]);
  };

  const updateTransaction = (updated) => {
    setTransactions(prev => prev.map(t => (t.id === updated.id ? updated : t)));
  };

  const deleteTransaction = (id) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  const restoreTransaction = (transaction) => {
    setTransactions(prev => [...prev, transaction]);
  };

  return (
    <div className="app">
      <header className="topbar">
        <h1>Finance Tracker</h1>
        <button
          type="button"
          className="theme-toggle"
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {theme === "dark" ? (
              <>
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
              </>
            ) : (
              <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
            )}
          </svg>
        </button>
      </header>

      <div className="top">
        <Summary transactions={transactions} />
        <TransactionForm
          onAdd={addTransaction}
          editing={editing}
          onUpdate={updateTransaction}
          onEditDone={() => setEditing(null)}
        />
      </div>
      <SpendingChart
        transactions={transactions}
        selected={categoryFilter}
        onSelect={setCategoryFilter}
      />
      <TransactionList
        transactions={transactions}
        onDelete={deleteTransaction}
        onRestore={restoreTransaction}
        onEdit={setEditing}
        filterCategory={categoryFilter}
        onFilterCategoryChange={setCategoryFilter}
      />
    </div>
  );
}

export default App
