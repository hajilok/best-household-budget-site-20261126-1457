// Hearthledger state layer: persistence plus every derived figure the views show.
//
// The store owns one plain object — envelopes, transactions, bills, goals and
// debts for the Brooks household — and every number on screen is computed from
// it, so the Overview, Budget, Bills and Goals pages can never disagree.
// Nothing here touches the DOM; views call buildMonthFacts(state) and render.

import {
  HOUSEHOLD_PROFILE,
  INITIAL_ENVELOPES,
  INITIAL_TRANSACTIONS,
  HISTORICAL_CASHFLOW,
  INITIAL_BILLS,
  INITIAL_GOALS,
  INITIAL_DEBTS,
} from './data/household-data.js';

const STORAGE_KEY = 'hearthledger-state-v1';

// A small rotating palette for envelopes the household adds itself.
const NEW_ENVELOPE_COLORS = ['#7a5c3e', '#5b7a6a', '#a05a2c', '#4a6b8a', '#96684a', '#6b5b7a', '#8a6d2f'];

export const GROUP_LABELS = {
  needs: 'Needs',
  wants: 'Wants',
  savings: 'Savings & Debt',
};

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Whole-dollar US formatting: 8420 -> "$8,420", -68 -> "-$68". */
export function fmtCurrency(value, signed = false) {
  const whole = Math.round(Number(value) || 0);
  const digits = Math.abs(whole).toLocaleString('en-US');
  if (signed) return `${whole < 0 ? '-' : whole > 0 ? '+' : ''}$${digits}`;
  return `${whole < 0 ? '-' : ''}$${digits}`;
}

/** "2026-11" -> "November 2026". */
export function monthLabel(monthKey) {
  const [year, month] = monthKey.split('-').map(Number);
  return `${MONTH_NAMES[month - 1]} ${year}`;
}

/** "2026-11" -> "Nov". */
export function monthShort(monthKey) {
  return MONTH_SHORT[Number(monthKey.split('-')[1]) - 1];
}

/** Days in a "YYYY-MM" month. */
export function daysInMonth(monthKey) {
  const [year, month] = monthKey.split('-').map(Number);
  return new Date(year, month, 0).getDate();
}

function deepCopy(value) {
  return JSON.parse(JSON.stringify(value));
}

function sumAmounts(rows) {
  return rows.reduce((total, row) => total + (Number(row.amount) || 0), 0);
}

/** A brand-new state seeded from the reconciled household dataset. */
export function freshBudgetState() {
  return {
    activeMonth: HOUSEHOLD_PROFILE.currentMonth,
    checkingBalance: HOUSEHOLD_PROFILE.checkingBalance,
    todayIso: HOUSEHOLD_PROFILE.todayIso,
    envelopes: deepCopy(INITIAL_ENVELOPES),
    transactions: deepCopy(INITIAL_TRANSACTIONS),
    bills: deepCopy(INITIAL_BILLS),
    goals: deepCopy(INITIAL_GOALS),
    debts: deepCopy(INITIAL_DEBTS),
  };
}

/** Load the persisted state, falling back to the seed when nothing valid is stored. */
export function loadBudgetState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshBudgetState();
    const parsed = JSON.parse(raw);
    const usable = parsed
      && typeof parsed === 'object'
      && Array.isArray(parsed.envelopes)
      && Array.isArray(parsed.transactions)
      && Array.isArray(parsed.bills)
      && Array.isArray(parsed.goals)
      && Array.isArray(parsed.debts)
      && typeof parsed.activeMonth === 'string';
    if (!usable) return freshBudgetState();
    return { ...freshBudgetState(), ...parsed };
  } catch {
    return freshBudgetState();
  }
}

/** Persist the whole state. Silent when storage is unavailable. */
export function saveBudgetState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or quota: the in-memory state still works for the session.
  }
}

/** Reset to the seed dataset and persist it. */
export function resetBudgetState() {
  const next = freshBudgetState();
  saveBudgetState(next);
  return next;
}

/**
 * Everything a view needs for the active month, computed once per render:
 * income, living spend, outflows, savings, unassigned cash, per-envelope
 * actuals, paycheck coverage, cash-on-hand steps, bill totals, the six-month
 * cash-flow series and the donut breakdown.
 */
export function buildMonthFacts(state) {
  const month = state.activeMonth;
  const monthTx = state.transactions.filter((tx) => tx.date.startsWith(month));
  const incomeTx = monthTx.filter((tx) => tx.type === 'income');
  const expenseTx = monthTx.filter((tx) => tx.type === 'expense');

  const income = sumAmounts(incomeTx);
  const livingTx = expenseTx.filter((tx) => tx.category !== 'savings' && tx.category !== 'debt');
  const livingSpent = sumAmounts(livingTx);
  const debtSpent = sumAmounts(expenseTx.filter((tx) => tx.category === 'debt'));
  const savingsSpent = sumAmounts(expenseTx.filter((tx) => tx.category === 'savings'));
  const totalOutflows = livingSpent + debtSpent;
  const netSaved = income - totalOutflows;
  const savingsRate = income > 0 ? (netSaved / income) * 100 : 0;

  const plannedTotal = state.envelopes.reduce((s, env) => s + env.budget, 0);
  const livingPlanned = state.envelopes
    .filter((env) => env.group !== 'savings')
    .reduce((s, env) => s + env.budget, 0);
  const unassigned = income - plannedTotal;

  const spentByCategory = new Map();
  for (const tx of expenseTx) {
    spentByCategory.set(tx.category, (spentByCategory.get(tx.category) || 0) + tx.amount);
  }

  const envelopes = state.envelopes.map((env) => {
    const actual = spentByCategory.get(env.id) || 0;
    return { ...env, actual, remaining: env.budget - actual };
  });
  const envelopeNetLeft = envelopes.reduce((s, env) => s + env.remaining, 0);
  const safeToSpend = envelopeNetLeft + unassigned;
  const overages = envelopes
    .filter((env) => env.remaining < 0)
    .map((env) => ({ envelope: env, over: -env.remaining }));

  const groupTotals = {};
  for (const group of ['needs', 'wants', 'savings']) {
    const groupEnvs = envelopes.filter((env) => env.group === group);
    groupTotals[group] = {
      planned: groupEnvs.reduce((s, env) => s + env.budget, 0),
      spent: groupEnvs.reduce((s, env) => s + env.actual, 0),
    };
  }

  // Paycheck coverage: each income posting covers the bills due before the
  // next posting lands (last posting covers through month end).
  const monthLen = daysInMonth(month);
  const paydays = incomeTx
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((tx, index, sorted) => {
      const day = Number(tx.date.slice(8, 10));
      const nextDay = index + 1 < sorted.length ? Number(sorted[index + 1].date.slice(8, 10)) : monthLen + 1;
      const due = state.bills.filter((bill) => bill.day >= day && bill.day < nextDay);
      const billsDue = due.reduce((s, bill) => s + bill.amount, 0);
      return {
        date: tx.date,
        day,
        member: tx.member,
        payer: tx.merchant,
        amount: tx.amount,
        windowStart: day,
        windowEnd: nextDay - 1,
        billsDue,
        left: tx.amount - billsDue,
        short: Math.max(0, billsDue - tx.amount),
        coveredPct: billsDue > 0 ? Math.min(100, (tx.amount / billsDue) * 100) : 100,
        label: `${monthShort(month)} ${day} · ${tx.member}`,
        windowLabel: `Bills ${monthShort(month)} ${day}–${nextDay - 1}`,
      };
    });
  const firstShort = paydays.find((pay) => pay.short > 0);
  const coverageHeadline = firstShort
    ? `${monthShort(month)} ${firstShort.day} is ${fmtCurrency(firstShort.short)} short — checking covers it.`
    : 'Every paycheck covers its bills — nothing runs short this month.';

  // Cash on hand after each payday: checking plus paychecks in so far minus
  // the bills due by that day.
  let runningIn = 0;
  const cashSteps = paydays.map((pay) => {
    runningIn += pay.amount;
    const outSoFar = state.bills
      .filter((bill) => bill.day <= pay.day)
      .reduce((s, bill) => s + bill.amount, 0);
    return {
      ...pay,
      inSoFar: runningIn,
      outSoFar,
      balance: state.checkingBalance + runningIn - outSoFar,
    };
  });
  const billsTotal = state.bills.reduce((s, bill) => s + bill.amount, 0);
  const monthEndCash = state.checkingBalance + income - billsTotal;

  const paidBills = state.bills.filter((bill) => bill.paid);
  const unpaidBills = state.bills.filter((bill) => !bill.paid);
  const billTotals = {
    total: billsTotal,
    paid: paidBills.reduce((s, bill) => s + bill.amount, 0),
    remaining: unpaidBills.reduce((s, bill) => s + bill.amount, 0),
    paidCount: paidBills.length,
    unpaidCount: unpaidBills.length,
    count: state.bills.length,
  };

  // Six-month cash flow: history for Jun–Aug, then the ledger for Sep–Nov.
  const cashflowSeries = HISTORICAL_CASHFLOW.map((row) => ({
    label: row.label,
    income: row.income,
    spent: row.spent,
    saved: row.saved,
  }));
  for (const key of ['2026-09', '2026-10', '2026-11']) {
    const keyTx = state.transactions.filter((tx) => tx.date.startsWith(key));
    const keyIncome = sumAmounts(keyTx.filter((tx) => tx.type === 'income'));
    const keyOut = sumAmounts(keyTx.filter(
      (tx) => tx.type === 'expense' && tx.category !== 'savings',
    ));
    cashflowSeries.push({
      label: monthShort(key),
      income: keyIncome,
      spent: keyOut,
      saved: keyIncome - keyOut,
    });
  }

  // Donut: the four biggest living categories, everything else grouped.
  const livingEnvelopes = envelopes
    .filter((env) => env.group !== 'savings')
    .sort((a, b) => b.actual - a.actual);
  const topSlices = livingEnvelopes.slice(0, 4).map((env) => ({
    name: env.name,
    value: env.actual,
    color: env.color,
  }));
  const otherValue = livingEnvelopes.slice(4).reduce((s, env) => s + env.actual, 0);
  const donutSlices = otherValue > 0
    ? [...topSlices, { name: 'Other Living', value: otherValue, color: '#9a8f7a' }]
    : topSlices;
  const donutLegend = donutSlices.map((slice) => ({
    ...slice,
    pct: livingSpent > 0 ? Math.round((slice.value / livingSpent) * 100) : 0,
  }));

  // Health list: living envelopes only, over-cap first, then the
  // household's own envelope order, top six.
  const healthRows = envelopes
    .filter((env) => env.group !== 'savings')
    .slice()
    .sort((a, b) => (a.remaining < 0 ? 0 : 1) - (b.remaining < 0 ? 0 : 1))
    .slice(0, 6);

  const emergencyGoal = state.goals.find((goal) => goal.id === 'goal-ef') || state.goals[0];
  const needsMonthly = groupTotals.needs.planned;
  const runwayMonths = needsMonthly > 0 ? emergencyGoal.saved / needsMonthly : 0;

  return {
    month,
    income,
    livingSpent,
    livingPlanned,
    debtSpent,
    savingsSpent,
    totalOutflows,
    netSaved,
    savingsRate,
    plannedTotal,
    unassigned,
    envelopes,
    envelopeNetLeft,
    safeToSpend,
    overages,
    groupTotals,
    paydays,
    coverageHeadline,
    cashSteps,
    monthEndCash,
    billTotals,
    cashflowSeries,
    donutSlices,
    donutLegend,
    healthRows,
    unpaidBills: unpaidBills.slice().sort((a, b) => a.day - b.day),
    runwayMonths,
    emergencyGoal,
  };
}

/** Income, outflows and net saved for the active month (planner + ledger use this). */
export function getMonthSummary(state) {
  const facts = buildMonthFacts(state);
  return {
    income: facts.income,
    totalOutflows: facts.totalOutflows,
    netSaved: facts.netSaved,
    livingSpent: facts.livingSpent,
    savingsRate: facts.savingsRate,
    unassigned: facts.unassigned,
    safeToSpend: facts.safeToSpend,
  };
}

/** This month's transactions, newest first. */
export function getMonthTransactions(state) {
  return state.transactions
    .filter((tx) => tx.date.startsWith(state.activeMonth))
    .sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
}

/** Append a transaction; returns the new state (caller commits it). */
export function addTransaction(state, draft) {
  const entry = {
    id: `tx-${Date.now().toString(36)}`,
    date: draft.date,
    merchant: String(draft.merchant).trim(),
    category: draft.category,
    amount: Number(draft.amount),
    type: draft.type,
    member: draft.member,
  };
  return { ...state, transactions: [...state.transactions, entry] };
}

/** Remove one transaction by id; returns the new state. */
export function deleteTransaction(state, id) {
  return { ...state, transactions: state.transactions.filter((tx) => tx.id !== id) };
}

/** Set an envelope's monthly cap, clamped to a sane range. */
export function setEnvelopeCap(state, id, cap) {
  const nextCap = Math.max(0, Math.min(100000, Math.round(Number(cap) || 0)));
  return {
    ...state,
    envelopes: state.envelopes.map((env) => (env.id === id ? { ...env, budget: nextCap } : env)),
  };
}

/** Step an envelope's cap up or down by a fixed amount. */
export function nudgeEnvelopeCap(state, id, delta) {
  const env = state.envelopes.find((item) => item.id === id);
  if (!env) return state;
  return setEnvelopeCap(state, id, env.budget + delta);
}

/** Flip an envelope's rollover toggle. */
export function toggleEnvelopeRollover(state, id) {
  return {
    ...state,
    envelopes: state.envelopes.map((env) => (env.id === id ? { ...env, rollover: !env.rollover } : env)),
  };
}

/** Add a household-defined envelope with the next free palette colour. */
export function addEnvelope(state, draft) {
  const slug = draft.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'custom';
  const envelope = {
    id: `env-${slug}-${Date.now().toString(36)}`,
    name: String(draft.name).trim(),
    group: draft.group,
    budget: Math.max(0, Math.round(Number(draft.budget) || 0)),
    color: NEW_ENVELOPE_COLORS[state.envelopes.length % NEW_ENVELOPE_COLORS.length],
    rollover: Boolean(draft.rollover),
  };
  return { ...state, envelopes: [...state.envelopes, envelope] };
}

/**
 * Raise every over-cap envelope to its actual spend, paid for out of the
 * month's unassigned cash. Returns the new state.
 */
export function coverOveragesFromUnassigned(state) {
  const facts = buildMonthFacts(state);
  const overIds = new Set(facts.overages.map((item) => item.envelope.id));
  return {
    ...state,
    envelopes: state.envelopes.map((env) => {
      if (!overIds.has(env.id)) return env;
      const actual = facts.envelopes.find((item) => item.id === env.id).actual;
      return { ...env, budget: actual };
    }),
  };
}

/** Flip a bill's paid flag. */
export function toggleBillPaid(state, id) {
  return {
    ...state,
    bills: state.bills.map((bill) => (bill.id === id ? { ...bill, paid: !bill.paid } : bill)),
  };
}

/** Add a recurring bill; its short label is derived from the name. */
export function addBill(state, draft) {
  const words = String(draft.name).trim().split(/\s+/);
  const short = words.length > 1 && words[0].length <= 6
    ? words.slice(0, 2).join(' ')
    : words[0];
  const bill = {
    id: `bill-${Date.now().toString(36)}`,
    name: String(draft.name).trim(),
    short: short.slice(0, 14),
    day: Math.max(1, Math.min(30, Math.round(Number(draft.day) || 1))),
    amount: Math.max(0, Math.round(Number(draft.amount) || 0)),
    category: 'utilities',
    autopay: Boolean(draft.autopay),
    paid: false,
  };
  return { ...state, bills: [...state.bills, bill] };
}

/** Add a deposit to a goal, never past its target. */
export function depositToGoal(state, id, amount) {
  return {
    ...state,
    goals: state.goals.map((goal) => {
      if (goal.id !== id) return goal;
      return { ...goal, saved: Math.min(goal.target, goal.saved + Math.max(0, Math.round(Number(amount) || 0))) };
    }),
  };
}
