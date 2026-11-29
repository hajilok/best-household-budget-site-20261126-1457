// Reactive household budget store, metrics engine, and localStorage persistence.
import {
  HOUSEHOLD_PROFILE,
  INITIAL_ENVELOPES,
  INITIAL_TRANSACTIONS,
  HISTORICAL_CASHFLOW,
  INITIAL_BILLS,
  INITIAL_GOALS,
  INITIAL_DEBTS,
  NOVEMBER_PAYDAYS,
} from './data/household-data.js';

const STORAGE_KEY = 'hearthledger_state_v1';

function cloneDefaults() {
  return {
    activeMonth: HOUSEHOLD_PROFILE.currentMonth,
    checkingBalance: HOUSEHOLD_PROFILE.checkingBalance,
    envelopes: INITIAL_ENVELOPES.map((e) => ({ ...e })),
    transactions: INITIAL_TRANSACTIONS.map((t) => ({ ...t })),
    bills: INITIAL_BILLS.map((b) => ({ ...b })),
    goals: INITIAL_GOALS.map((g) => ({ ...g })),
    debts: INITIAL_DEBTS.map((d) => ({ ...d })),
  };
}

export function loadBudgetState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneDefaults();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.envelopes) || !Array.isArray(parsed.transactions)) {
      return cloneDefaults();
    }
    return parsed;
  } catch {
    return cloneDefaults();
  }
}

export function saveBudgetState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage may be unavailable in private contexts; in-memory state remains active.
  }
}

export function resetBudgetState() {
  const fresh = cloneDefaults();
  saveBudgetState(fresh);
  return fresh;
}

export function fmtCurrency(value, showSign = false) {
  const abs = Math.abs(Math.round(value));
  const formatted = `$${abs.toLocaleString('en-US')}`;
  if (value < 0) return `-${formatted}`;
  if (showSign && value > 0) return `+${formatted}`;
  return formatted;
}

export function getMonthTransactions(state, monthKey = state.activeMonth) {
  return state.transactions
    .filter((t) => t.date.startsWith(monthKey))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id.localeCompare(a.id)));
}

export function getCategoryBreakdown(state, monthKey = state.activeMonth) {
  const txs = getMonthTransactions(state, monthKey);
  const spentByCat = new Map();
  const countByCat = new Map();
  for (const tx of txs) {
    if (tx.type !== 'expense') continue;
    spentByCat.set(tx.category, (spentByCat.get(tx.category) ?? 0) + tx.amount);
    countByCat.set(tx.category, (countByCat.get(tx.category) ?? 0) + 1);
  }
  return state.envelopes.map((env) => {
    const spent = Math.round((spentByCat.get(env.id) ?? 0) * 100) / 100;
    const remaining = env.budget - spent;
    const pct = env.budget > 0 ? Math.round((spent / env.budget) * 100) : 0;
    const status = spent > env.budget
      ? 'over'
      : remaining === 0 && spent > 0
        ? 'settled'
        : pct >= 88 && env.group !== 'savings'
          ? 'warn'
          : 'ok';
    return {
      ...env,
      spent,
      remaining,
      pct,
      status,
      txCount: countByCat.get(env.id) ?? 0,
    };
  });
}

export function getMonthSummary(state, monthKey = state.activeMonth) {
  const txs = getMonthTransactions(state, monthKey);
  const income = txs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const breakdown = getCategoryBreakdown(state, monthKey);

  const operatingBudget = breakdown.filter((c) => c.group !== 'savings').reduce((s, c) => s + c.budget, 0);
  const operatingSpent = breakdown.filter((c) => c.group !== 'savings').reduce((s, c) => s + c.spent, 0);
  const debtSpent = breakdown.filter((c) => c.id === 'debt').reduce((s, c) => s + c.spent, 0);
  const savingsAllocated = breakdown.filter((c) => c.id === 'savings').reduce((s, c) => s + c.spent, 0);

  const totalBudgeted = breakdown.reduce((s, c) => s + c.budget, 0);
  const unassigned = income - totalBudgeted;
  const totalOutflows = operatingSpent + debtSpent;
  const netSaved = income - totalOutflows;
  const savingsRate = income > 0 ? Math.round((netSaved / income) * 1000) / 10 : 0;
  const safeToSpend = Math.max(0, operatingBudget - operatingSpent);
  const overBudgetCount = breakdown.filter((c) => c.status === 'over').length;

  const needsBudget = breakdown.filter((c) => c.group === 'needs').reduce((s, c) => s + c.budget, 0);
  const wantsBudget = breakdown.filter((c) => c.group === 'wants').reduce((s, c) => s + c.budget, 0);
  const savingsBudget = breakdown.filter((c) => c.group === 'savings').reduce((s, c) => s + c.budget, 0);

  const emergencyGoal = state.goals.find((g) => g.id === 'goal-ef') ?? state.goals[0];
  const emergencyMonths = needsBudget > 0 && emergencyGoal ? Math.round((emergencyGoal.saved / needsBudget) * 10) / 10 : 0;

  return {
    monthKey,
    income,
    operatingBudget,
    operatingSpent,
    debtSpent,
    savingsAllocated,
    totalOutflows,
    totalBudgeted,
    unassigned,
    netSaved,
    savingsRate,
    safeToSpend,
    overBudgetCount,
    needsBudget,
    wantsBudget,
    savingsBudget,
    emergencyMonths,
    emergencySaved: emergencyGoal ? emergencyGoal.saved : 0,
    breakdown,
  };
}

// Paycheck coverage: each November payday vs the bills due before the next
// payday lands. Windows run payday-to-payday; the last window runs to Nov 30.
// Figures reconcile to NOVEMBER_PAYDAYS and INITIAL_BILLS in household-data.js.
export function getPaycheckCoverage(state) {
  const days = [...NOVEMBER_PAYDAYS].sort((a, b) => a.day - b.day);
  const windows = days.map((p, i) => {
    const startDay = p.day;
    const endDay = i + 1 < days.length ? days[i + 1].day - 1 : 30;
    const windowBills = state.bills.filter((b) => b.day >= startDay && b.day <= endDay);
    const billsDue = windowBills.reduce((s, b) => s + b.amount, 0);
    return {
      ...p,
      startDay,
      endDay,
      billCount: windowBills.length,
      billsDue,
      leftover: p.amount - billsDue,
      short: billsDue > p.amount,
      coverPct: p.amount > 0 ? Math.min(100, Math.round((billsDue / p.amount) * 100)) : 0,
    };
  });
  const shortfall = windows.filter((w) => w.short).reduce((s, w) => s + (w.billsDue - w.amount), 0);
  return { windows, shortfall, checkingBalance: state.checkingBalance };
}

// Cash on hand: starting checking + paychecks received − bills due, cumulative
// through each November payday. Figures reconcile to HOUSEHOLD_PROFILE.checkingBalance,
// NOVEMBER_PAYDAYS and INITIAL_BILLS in household-data.js.
export function getCashOnHand(state) {
  const days = [...NOVEMBER_PAYDAYS].sort((a, b) => a.day - b.day);
  let paychecksIn = 0;
  const windows = days.map((p) => {
    paychecksIn += p.amount;
    const dueBills = state.bills.filter((b) => b.day <= p.day);
    const billsDue = dueBills.reduce((s, b) => s + b.amount, 0);
    return {
      ...p,
      paychecksIn,
      billsDue,
      billCount: dueBills.length,
      cash: state.checkingBalance + paychecksIn - billsDue,
    };
  });
  const monthEndBills = state.bills.reduce((s, b) => s + b.amount, 0);
  const monthEndCash = state.checkingBalance + paychecksIn - monthEndBills;
  return { windows, monthEndCash, monthEndBills, checkingBalance: state.checkingBalance };
}

export function getCashflowSeries(state) {
  const recentMonths = [
    { key: '2026-09', label: 'Sep' },
    { key: '2026-10', label: 'Oct' },
    { key: '2026-11', label: 'Nov' },
  ].map((m) => {
    const sum = getMonthSummary(state, m.key);
    return {
      key: m.key,
      label: m.label,
      income: sum.income,
      spent: sum.totalOutflows,
      saved: Math.max(0, sum.netSaved),
    };
  });
  return [...HISTORICAL_CASHFLOW, ...recentMonths];
}

export function addTransaction(state, entry) {
  const next = {
    ...state,
    transactions: [
      {
        id: `tx-${Date.now()}`,
        date: entry.date,
        merchant: entry.merchant.trim(),
        category: entry.type === 'income' ? 'income' : entry.category,
        amount: Math.round(Number(entry.amount) * 100) / 100,
        type: entry.type,
        member: entry.member || 'Shared',
      },
      ...state.transactions,
    ],
  };
  saveBudgetState(next);
  return next;
}

export function deleteTransaction(state, txId) {
  const next = {
    ...state,
    transactions: state.transactions.filter((t) => t.id !== txId),
  };
  saveBudgetState(next);
  return next;
}

export function updateEnvelopeLimit(state, envelopeId, newBudget) {
  const clamped = Math.max(0, Math.round(Number(newBudget) || 0));
  const next = {
    ...state,
    envelopes: state.envelopes.map((e) => (e.id === envelopeId ? { ...e, budget: clamped } : e)),
  };
  saveBudgetState(next);
  return next;
}

export function toggleEnvelopeRollover(state, envelopeId) {
  const next = {
    ...state,
    envelopes: state.envelopes.map((e) => (e.id === envelopeId ? { ...e, rollover: !e.rollover } : e)),
  };
  saveBudgetState(next);
  return next;
}

export function addEnvelopeCategory(state, payload) {
  const slug = payload.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `cat-${Date.now()}`;
  const id = state.envelopes.some((e) => e.id === slug) ? `${slug}-${Date.now().toString().slice(-3)}` : slug;
  const palette = ['#2a6f68', '#9e5a2b', '#4d6a8c', '#6a7f4f', '#8a4f66'];
  const color = palette[state.envelopes.length % palette.length];
  const next = {
    ...state,
    envelopes: [
      ...state.envelopes,
      {
        id,
        name: payload.name.trim(),
        group: payload.group,
        budget: Math.max(0, Math.round(Number(payload.budget) || 0)),
        color,
        rollover: Boolean(payload.rollover),
      },
    ],
  };
  saveBudgetState(next);
  return next;
}

export function rebalanceOverages(state) {
  const summary = getMonthSummary(state);
  let pool = Math.max(0, summary.unassigned);
  const updated = state.envelopes.map((env) => {
    const row = summary.breakdown.find((b) => b.id === env.id);
    if (!row || row.spent <= env.budget || pool <= 0) return env;
    const deficit = Math.ceil(row.spent - env.budget);
    const add = Math.min(deficit, pool);
    pool -= add;
    return { ...env, budget: env.budget + add };
  });
  const next = { ...state, envelopes: updated };
  saveBudgetState(next);
  return next;
}

export function toggleBillPaid(state, billId) {
  const next = {
    ...state,
    bills: state.bills.map((b) => (b.id === billId ? { ...b, paid: !b.paid } : b)),
  };
  saveBudgetState(next);
  return next;
}

export function addRecurringBill(state, payload) {
  const next = {
    ...state,
    bills: [
      ...state.bills,
      {
        id: `bill-${Date.now()}`,
        name: payload.name.trim(),
        day: Math.min(30, Math.max(1, Number(payload.day) || 15)),
        amount: Math.max(1, Math.round(Number(payload.amount) || 0)),
        category: payload.category || 'utilities',
        autopay: Boolean(payload.autopay),
        paid: false,
      },
    ].sort((a, b) => a.day - b.day),
  };
  saveBudgetState(next);
  return next;
}

export function contributeToGoal(state, goalId, amount) {
  const delta = Math.max(0, Math.round(Number(amount) || 0));
  const next = {
    ...state,
    goals: state.goals.map((g) => (g.id === goalId ? { ...g, saved: g.saved + delta } : g)),
  };
  saveBudgetState(next);
  return next;
}
