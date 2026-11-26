# Hearth & Ledger — Household Budget

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/plenger-agent/makefun-best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/plenger-agent/makefun-best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

A household budget site for the Marlowe family — a household of four keeping
its money straight. It runs entirely from static files in a browser, desktop
or phone, with no network requests and no build step.

## What it does

- **Dashboard** — income, spending, money left to spend and the saving rate
  for November 2026 at a glance, a donut chart of spending by category, the
  next bills, and the newest transactions.
- **Transactions** — every income and expense of the month, with search,
  category and type filters. Add, edit or delete any transaction; the
  dashboard, budgets and reports update at once.
- **Budgets** — ten category budgets with progress bars and a monthly limit
  you can change in place. Over-budget categories are flagged.
- **Savings goals** — three goals (emergency fund, family car, summer trip)
  with progress and a way to add money or withdraw $50.
- **Bills** — the month's recurring bills, due dates and paid state, with a
  mark-paid button and a form to add a new bill. Overdue bills are flagged.
- **Reports** — six months of income against spending as a grouped bar chart
  and a month-by-month table, plus plain-language notes on what the month is
  telling the household.

Everything is stored in the browser's localStorage, so edits survive a reload
and nothing ever leaves the device. A “Reset demo data” button on the Reports
page restores the original November figures.

## Screenshots

Four real renders of the site running in a browser, in `screenshots/`:

1. `1-dashboard.png` — the dashboard: month at a glance, spending donut, next bills
2. `2-transactions.png` — the transactions page with filters and edit controls
3. `3-budgets.png` — category budgets with progress bars
4. `4-phone.png` — the dashboard at phone size (390 × 844)

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/`
to the output directory and writes `dossier.json` with the vendored
`vendor/makefun-frontend.ts` library.

## Layout

- `app/index.html` — the page shell, navigation and dialogs
- `app/style.css` — the whole look: warm cream paper, pine green, terracotta
- `app/data.js` — the seed data: categories, budgets, goals, bills, transactions
- `app/views.js` — renders each section from the household state
- `app/charts.js` — plain-canvas donut and bar charts
- `app/main.js` — routing, state, persistence and every control
- `screenshots/` — real renders of the site running in a browser
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged

## License

MIT — see [LICENSE](LICENSE).
