import { money } from './format'

function Summary({ transactions }) {
  const totalIncome = transactions
    .filter(t => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter(t => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpenses;

  let sentence;
  if (totalIncome === 0 && totalExpenses === 0) {
    sentence = "Add income to see how much you have left to spend.";
  } else if (balance < 0) {
    sentence = `Spent ${money(totalExpenses)} against ${money(totalIncome)} of income.`;
  } else {
    sentence = `Left after ${money(totalExpenses)} of expenses, from ${money(totalIncome)} of income.`;
  }

  return (
    <section className="summary" aria-label="Balance">
      <p className={balance < 0 ? "balance-amount negative" : "balance-amount"}>{money(balance)}</p>
      <p className="summary-sentence">{sentence}</p>
    </section>
  );
}

export default Summary
