# Expense Tracker

A small personal finance tracker. Record income and expenses, see your balance, see where the money went by category, and browse, search, edit and delete your transactions. Everything runs in the browser and is saved on your own device, so there is no account, backend or sign-in.

## What it does

- **Balance:** shows what is left after expenses, with the income and expense totals behind it.
- **Spending chart:** a column chart of expenses per category. Select a bar to filter the transaction list to that category.
- **Add and edit:** a side drawer adds a transaction (description, amount, type, category) and edits an existing one, including its date.
- **Transaction list:** grouped by day in cards, 5 per page. Search by description or category, filter by type and category, and sort by newest, oldest or largest.
- **Delete with undo:** deleting asks for confirmation, then offers Undo for 6 seconds.
- **Light and dark mode:** a toggle in the top bar. It follows your system setting until you choose one.
- **Saved automatically:** transactions and the theme are kept in the browser's localStorage. The first visit starts with sample data.

## What it is built with

| Tool | Used for |
| --- | --- |
| [React 19](https://react.dev) | UI components and state |
| [Vite](https://vite.dev) | Dev server and production build |
| [Recharts](https://recharts.org) | The spending chart |
| [Fontsource](https://fontsource.org) (Familjen Grotesk, Public Sans) | Self-hosted fonts |
| ESLint (with the React Hooks and React Refresh plugins) | Linting |
| Plain CSS | Styling and theming, with no CSS framework |

There is no backend, router or state library. State lives in `App` and flows down through props.

## How to run

You need [Node.js](https://nodejs.org) 20 or newer and npm.

```bash
npm install
npm run dev
```

Then open `http://localhost:5173`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the dev server with hot reload |
| `npm run build` | Creates a production build in `dist/` |
| `npm run preview` | Serves the production build locally |
| `npm run lint` | Checks the code with ESLint |

There is no test runner configured.

## Project structure

```
src/
  App.jsx                 Top-level state and layout
  Summary.jsx             Balance and totals
  SpendingChart.jsx       Expenses-per-category chart
  TransactionForm.jsx     Add and edit drawer
  TransactionList.jsx     Search, filters, sort, paging
  TransactionRow.jsx      One transaction card row
  Pager.jsx               Page buttons
  ConfirmDeleteDialog.jsx Delete confirmation
  UndoToast.jsx           Undo after delete
  ThemeToggle.jsx         Light and dark switch
  storage.js              localStorage load and save, sample data
  categories.js           Category list and colors
  spending.js             Totals and per-category spending
  format.js               Money and date formatting
```

## Resetting the data

Transactions are stored in your browser under the `transactions` key. To start over with the sample data, clear this site's data in your browser settings.

## UI
![User Interface](UI.png)