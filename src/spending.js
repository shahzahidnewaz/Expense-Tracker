import { categories } from './categories'

export function spendingByCategory(transactions) {
  const totals = {};
  transactions
    .filter(t => t.type === "expense")
    .forEach(t => {
      totals[t.category] = (totals[t.category] || 0) + t.amount;
    });

  return Object.entries(totals)
    .map(([category, total]) => ({ category, total }))
    .sort((a, b) => categories.indexOf(a.category) - categories.indexOf(b.category));
}

export function totalsOf(transactions) {
  let income = 0;
  let expenses = 0;
  transactions.forEach(t => {
    if (t.type === "income") income += t.amount;
    else expenses += t.amount;
  });
  return { income, expenses, net: income - expenses };
}
