# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

A small React 19 + Vite expense tracker (package name `finance-tracker`), originally a course starter project with deliberately messy code. The project root is this directory.

## Commands

```bash
npm install
npm run dev       # Vite dev server at http://localhost:5173
npm run build     # production build
npm run lint      # eslint .
npm run preview   # serve the production build
```

There is no test runner configured.

## Architecture

No backend, router or state library. Transactions persist in the browser's localStorage (`transactions` key). Styling is plain CSS in `src/App.css` and `src/index.css`.

`src/App.jsx` is a thin container. It owns the `transactions` state (loaded from localStorage, seeded with hardcoded data on first run), the shared `categoryFilter` state, the `editing` transaction, the `theme` (`light` or `dark`, saved in localStorage and applied as `data-theme` on `<html>`), and the add, update, delete and restore handlers. It renders one centered column, top to bottom: a top bar with the title and theme toggle, then:

- A top row with `Summary` on the left and `TransactionForm`'s Add button on the right. `Summary` takes `transactions` and computes income, expenses and balance itself.
- `SpendingChart` takes `transactions`, `selected` and `onSelect`. It draws a recharts column chart of expenses per category, in category order rather than sorted by size. Clicking a bar calls `onSelect(category)` to set the shared category filter (clicking the active bar clears it).
- `TransactionForm` owns the form field state inside a native `<dialog>` drawer and builds the new transaction on submit. It reports it upward through the `onAdd(transaction)` callback. The same drawer edits a transaction: `App` holds the `editing` transaction, and the form pre-fills from it and calls `onUpdate(transaction)`.
- `TransactionList` takes `transactions`, `onEdit(transaction)`, `onDelete(id)`, `onRestore(transaction)` and the `filterCategory` / `onFilterCategoryChange` pair. It owns the type filter, search, sort and the undo toast state. Delete opens a native `<dialog>` confirmation; once confirmed, the row is removed and Undo is offered for 6 seconds. It shows 5 transactions per page with numbered page buttons, grouping the current page's rows by day unless sorted by largest; the page resets to 1 when filters, search or sort change.

`src/categories.js` exports the shared `categories` array and `categoryColors` (one hue per category, used by the chart and list). `src/spending.js` exports `spendingByCategory(transactions)` (totals in category order), used by `SpendingChart`. `src/format.js` exports the `money` formatter.

Data flows down through props; changes flow up through `onAdd`, `onUpdate` and `onDelete`. Keep the transaction state and the category filter in `App`.

## Data conventions

- `amount` is a number everywhere. The seed data uses numbers and `TransactionForm` converts the input string with `Number(amount)`. Summing relies on this, so keep it numeric.
- One seed entry, "Freelance Work", is typed `expense` but looks like income.
- New transaction ids use `Date.now()`.
- A transaction may have an optional `note`, shown under its description. The seed data has a few; the form does not edit it, but editing a transaction keeps it.
