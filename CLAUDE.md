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

No backend, persistence, router or state library. Styling is plain CSS in `src/App.css` and `src/index.css`.

`src/App.jsx` is a thin container. It owns the `transactions` state (seeded with hardcoded data) plus `addTransaction` and `deleteTransaction` handlers, and composes three children:

- `Summary` takes `transactions` and computes total income, expenses and balance itself.
- `TransactionForm` owns the form field state and builds the new transaction on submit. It reports it upward through the `onAdd(transaction)` callback.
- `TransactionList` takes `transactions` and an `onDelete(id)` callback, and owns the type and category filter state, which is local to it. It renders the filters and the table.

`src/categories.js` exports the shared `categories` array, used by both the form and the list filter.

Data flows down through props; changes flow up through `onAdd` and `onDelete`. Keep the transaction state in `App`.

## Data conventions

- `amount` is a number everywhere. The seed data uses numbers and `TransactionForm` converts the input string with `Number(amount)`. Summing relies on this, so keep it numeric.
- One seed entry, "Freelance Work", is typed `expense` but looks like income.
- New transaction ids use `Date.now()`.
