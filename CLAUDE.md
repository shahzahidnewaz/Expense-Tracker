# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

A small React 19 + Vite expense tracker (package name `finance-tracker`). It is a course starter project that intentionally contains a bug, poor UI, and messy code, so expect rough edges to fix. The git repo and project root are in `expense-tracker-starter/`.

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

The whole app is a single component, `src/App.jsx`, with no backend and no persistence. All state lives in `useState` hooks: the `transactions` array (seeded with hardcoded data), the add-form fields, and two filters (type and category). Totals and the filtered list are derived on every render. The categories list is hardcoded inside the component. Styling is plain CSS in `src/App.css` and `src/index.css`. There is no router or state library.

## Known gotchas

- Amounts are stored as strings, both in the seed data and in new transactions from the form (the `<input type="number">` value is a string). The totals use `reduce((sum, t) => sum + t.amount, 0)`, which concatenates strings instead of adding numbers. This is the intentional bug. Convert with `Number()` or `parseFloat()` when fixing.
- One seed entry, "Freelance Work", is typed `expense` but looks like income.
- New transaction ids use `Date.now()`.
