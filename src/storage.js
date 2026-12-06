const TRANSACTIONS_KEY = "transactions";
const THEME_KEY = "theme";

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

const isValidTransaction = (t) =>
  t !== null &&
  typeof t === "object" &&
  Number.isFinite(t.id) &&
  typeof t.description === "string" &&
  Number.isFinite(t.amount) &&
  (t.type === "income" || t.type === "expense") &&
  typeof t.category === "string" &&
  typeof t.date === "string";

export function loadTransactions() {
  try {
    const saved = JSON.parse(localStorage.getItem(TRANSACTIONS_KEY));
    if (Array.isArray(saved)) return saved.filter(isValidTransaction);
  } catch {
    return SEED_TRANSACTIONS;
  }
  return SEED_TRANSACTIONS;
}

export function saveTransactions(transactions) {
  try {
    localStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions));
    return true;
  } catch {
    return false;
  }
}

export function loadTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    return "dark";
  }
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

export function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
    return true;
  } catch {
    return false;
  }
}
