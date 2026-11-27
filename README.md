[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?ref=41fw6r6c)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/hajilok/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?ref=41fw6r6c)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/hajilok/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?ref=41fw6r6c)

# Hearthledger — Household Budget & Cash-Flow Studio

An original, offline-first household budgeting web application built for [make.fun](https://make.fun/r/41fw6r6c) (`best-household-budget-site-20261126-1457`). Runs directly from static files under `app/` in desktop and mobile browsers with zero network requests, zero build step, and zero external dependencies.

## Features
- **Overview Dashboard**: Live KPI summary (monthly net income, budgeted spending, safe-to-spend balance, savings rate), category health progress bars, 6-month cash-flow SVG chart, spending breakdown donut, upcoming bill checklist, and emergency-fund runway.
- **Budget Plan & Envelopes**: Zero-based allocation tracker, 50/30/20 breakdown, inline category limit editors, rollover toggles, new category creation, and one-click overage rebalancing.
- **Transactions Ledger**: Searchable, filterable household ledger by category, member, and type, with quick-entry logging, deletion, and summary totals.
- **Bills & Due-Date Calendar**: Visual monthly bill calendar grid, recurring bill checklist with paid/unpaid toggle, autopay indicators, and new recurring bill entry.
- **Goals & Debt Payoff Lab**: Emergency-fund runway gauge, sinking-fund deposits, and interactive Snowball vs. Avalanche debt payoff simulator with SVG balance curves.
- **Paycheck Planner & Data Tools**: Biweekly paycheck allocation split, What-If scenario sliders, CSV export, JSON backup/restore, and one-click demo reset.

## Local Usage
```bash
node serve.ts
# Open http://localhost:8080

mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
