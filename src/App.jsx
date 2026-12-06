import { lazy, Suspense, useEffect, useState } from 'react'
import './App.css'
import Summary from './Summary'
import ThemeToggle from './ThemeToggle'
import TransactionForm from './TransactionForm'
import TransactionList from './TransactionList'
import { loadTheme, loadTransactions, saveTheme, saveTransactions } from './storage'

const SpendingChart = lazy(() => import('./SpendingChart'))

function App() {
  const [transactions, setTransactions] = useState(loadTransactions);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [editing, setEditing] = useState(null);
  const [theme, setTheme] = useState(loadTheme);

  useEffect(() => {
    saveTransactions(transactions);
  }, [transactions]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    saveTheme(theme);
  }, [theme]);

  const addTransaction = (transaction) => {
    setTransactions(prev => [...prev, transaction]);
  };

  const updateTransaction = (updated) => {
    setTransactions(prev => prev.map(t => (t.id === updated.id ? updated : t)));
  };

  const deleteTransaction = (id) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  return (
    <div className="app">
      <header className="topbar">
        <h1>Finance Tracker</h1>
        <ThemeToggle theme={theme} onToggle={() => setTheme(theme === "dark" ? "light" : "dark")} />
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
      <Suspense fallback={<div className="spending-chart chart-loading" aria-busy="true" />}>
        <SpendingChart
          transactions={transactions}
          selected={categoryFilter}
          onSelect={setCategoryFilter}
        />
      </Suspense>
      <TransactionList
        transactions={transactions}
        onDelete={deleteTransaction}
        onRestore={addTransaction}
        onEdit={setEditing}
        filterCategory={categoryFilter}
        onFilterCategoryChange={setCategoryFilter}
      />
    </div>
  );
}

export default App
