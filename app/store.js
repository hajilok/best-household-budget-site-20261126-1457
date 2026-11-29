// Hearthledger — household state, seed data and month facts.
// Single source of truth for the Brooks household budget site.
// All figures are derived from the seed records below; nothing here
// fetches, reads the network, or depends on the clock.

export const HOUSEHOLD = {
  name: 'Brooks Household',
  members: ['Elena Brooks', 'Samira Brooks'],
  shortMembers: ['Elena', 'Samira'],
  city: 'Tacoma, WA',
  checkingStart: 4180,
  currency: 'USD',
};

// The household treats the 26th as "today" on the November board so the
// bill calendar, coverage strip and upcoming list all agree with each other.
export const TODAY = { month: '2026-11', day: 26 };

export const MONTH_KEYS = ['2026-11', '2026-10', '2026-09'];

export const MONTH_LABELS = {
  '2026-11': 'November 2026',
  '2026-10': 'October 2026',
  '2026-09': 'September 2026',
};

export const GROUPS = {
  needs: { label: 'Fixed & Essential Needs', share: 'Needs' },
  wants: { label: 'Flexible Wants & Lifestyle', share: 'Wants' },
  savings: { label: 'Savings Reserves & Debt Reduction', share: 'Savings & Debt' },
};

// Twelve envelopes. Cap and spent are the month's plan and actual; the
// November row is the base and the other months patch spent below.
export const BASE_ENVELOPES = [
  { id: 'mortgage', name: 'Mortgage & HOA', group: 'needs', cap: 2150, spent: 2150, rollover: false, color: '#1f4d3a' },
  { id: 'preschool', name: 'Preschool & Care', group: 'needs', cap: 980, spent: 980, rollover: false, color: '#2e7d5b' },
  { id: 'groceries', name: 'Groceries & Market', group: 'needs', cap: 780, spent: 714, rollover: false, color: '#4c9a6d' },
  { id: 'power', name: 'Power, Water & Fiber', group: 'needs', cap: 290, spent: 248, rollover: true, color: '#3a6ea5' },
  { id: 'transit', name: 'Transit, Fuel & Auto', group: 'needs', cap: 260, spent: 212, rollover: true, color: '#6a8caf' },
  { id: 'health', name: 'Health & Pharmacy', group: 'needs', cap: 160, spent: 106, rollover: true, color: '#7fb069' },
  { id: 'dining', name: 'Dining & Coffee', group: 'wants', cap: 300, spent: 368, rollover: false, color: '#c0392b' },
  { id: 'home', name: 'Home & Supplies', group: 'wants', cap: 380, spent: 296, rollover: false, color: '#b7791f' },
  { id: 'kids', name: 'Kids & Activities', group: 'wants', cap: 340, spent: 254, rollover: false, color: '#d9a441' },
  { id: 'fitness', name: 'Fitness, Media & Gifts', group: 'wants', cap: 440, spent: 312, rollover: false, color: '#8a6d3b' },
  { id: 'savings', name: 'Savings & Sinking Funds', group: 'savings', cap: 1520, spent: 1520, rollover: true, color: '#2f7d6e' },
  { id: 'debtpay', name: 'Debt Payments', group: 'savings', cap: 580, spent: 580, rollover: false, color: '#5b7c99' },
];

// Twelve recurring bills. `day` is the due day in the month, `short` is the
// label the calendar grid prints, `method` is Autopay or Manual payment.
export const BASE_BILLS = [
  { id: 'mortgage', name: 'Rainier Mortgage', short: 'Mortgage', day: 1, amount: 1985, method: 'Autopay', paid: true },
  { id: 'hoa', name: 'Townhome HOA Dues', short: 'HOA', day: 2, amount: 165, method: 'Autopay', paid: true },
  { id: 'preschool', name: 'Cedar Grove Preschool', short: 'Preschool', day: 3, amount: 980, method: 'Autopay', paid: true },
  { id: 'transit', name: 'ORCA Transit Pass', short: 'Transit', day: 5, amount: 99, method: 'Autopay', paid: true },
  { id: 'water', name: 'Tacoma Water & Sewer', short: 'Water', day: 8, amount: 94, method: 'Manual payment', paid: true },
  { id: 'auto', name: 'Subaru Auto Loan', short: 'Auto', day: 10, amount: 360, method: 'Autopay', paid: true },
  { id: 'gas', name: 'Puget Sound Gas', short: 'Gas', day: 12, amount: 82, method: 'Autopay', paid: true },
  { id: 'mobile', name: 'Mobile Family Plan', short: 'Mobile', day: 14, amount: 72, method: 'Autopay', paid: true },
  { id: 'student', name: 'Federal Student Loan', short: 'Student', day: 18, amount: 220, method: 'Autopay', paid: true },
  { id: 'fiber', name: 'Tacoma Fiber Internet', short: 'Fiber', day: 28, amount: 75, method: 'Autopay', paid: false },
  { id: 'insurance', name: 'Homeowners Insurance', short: 'Home Ins', day: 29, amount: 142, method: 'Manual payment', paid: false },
  { id: 'cardmin', name: 'Kitchen Remodel Card Min', short: 'Card Min', day: 30, amount: 85, method: 'Manual payment', paid: false },
];

// Four paychecks a month, alternating earners, every other Friday.
export const BASE_PAYCHECKS = [
  { id: 'nov-1', date: '2026-11-01', member: 'Elena', amount: 2410 },
  { id: 'nov-2', date: '2026-11-06', member: 'Samira', amount: 1800 },
  { id: 'nov-3', date: '2026-11-15', member: 'Elena', amount: 2410 },
  { id: 'nov-4', date: '2026-11-20', member: 'Samira', amount: 1800 },
];

// Savings goals. `saved` is the balance on the board today.
export const BASE_GOALS = [
  { id: 'emergency', name: 'Emergency Fund', saved: 23400, target: 27720, note: 'Six months of essential spending', monthly: 520 },
  { id: 'roof', name: 'Roof & Home', saved: 5840, target: 8000, note: 'New roof before the winter rains', monthly: 300 },
  { id: 'coast', name: 'Oregon Coast Trip', saved: 1250, target: 2400, note: 'Five nights in Cannon Beach, July', monthly: 150 },
  { id: 'minivan', name: 'Minivan Down Payment', saved: 3200, target: 9000, note: 'Replace the 2014 Outback next spring', monthly: 250 },
];

// Debts in the payoff lab. The mortgage is long-term and sits outside the
// Snowball-versus-Avalanche race. The student loan is smaller than the auto
// loan but cheaper, so the two strategies genuinely disagree on order.
export const BASE_DEBTS = [
  { id: 'card', name: 'Kitchen Remodel Card', balance: 4850, apr: 21.9, min: 85, race: true },
  { id: 'auto', name: 'Subaru Auto Loan', balance: 14200, apr: 5.9, min: 360, race: true },
  { id: 'student', name: 'Federal Student Loan', balance: 12400, apr: 4.5, min: 220, race: true },
  { id: 'mortgage', name: 'Rainier Mortgage', balance: 312000, apr: 6.1, min: 1985, race: false },
];

// Six months of cash flow for the Overview chart (saved = income - out).
export const CASHFLOW = [
  { label: 'Jun', income: 8200, out: 7300 },
  { label: 'Jul', income: 8400, out: 7400 },
  { label: 'Aug', income: 8300, out: 7200 },
  { label: 'Sep', income: 8420, out: 7300 },
  { label: 'Oct', income: 8420, out: 7100 },
  { label: 'Nov', income: 8420, out: 6220 },
];

// Ledger rows. Amounts are positive; `type` says which way money moved.
export const BASE_TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', merchant: 'Rainier Mortgage Servicing', category: 'Mortgage & HOA', member: 'Shared', type: 'expense', amount: 1985 },
  { id: 't02', date: '2026-11-01', merchant: 'Elena — Payroll Deposit', category: 'Paycheck', member: 'Elena', type: 'income', amount: 2410 },
  { id: 't03', date: '2026-11-02', merchant: 'Fred Meyer', category: 'Groceries & Market', member: 'Shared', type: 'expense', amount: 148 },
  { id: 't04', date: '2026-11-03', merchant: 'Olympia Coffee Roasters', category: 'Dining & Coffee', member: 'Elena', type: 'expense', amount: 18 },
  { id: 't05', date: '2026-11-05', merchant: 'Tacoma Public Utilities', category: 'Power, Water & Fiber', member: 'Shared', type: 'expense', amount: 132 },
  { id: 't06', date: '2026-11-06', merchant: 'Samira — Payroll Deposit', category: 'Paycheck', member: 'Samira', type: 'income', amount: 1800 },
  { id: 't07', date: '2026-11-07', merchant: 'Taqueria La Fondita', category: 'Dining & Coffee', member: 'Shared', type: 'expense', amount: 46 },
  { id: 't08', date: '2026-11-09', merchant: 'Safeway', category: 'Groceries & Market', member: 'Samira', type: 'expense', amount: 96 },
  { id: 't09', date: '2026-11-10', merchant: 'Subaru Financial', category: 'Debt Payments', member: 'Shared', type: 'expense', amount: 360 },
  { id: 't10', date: '2026-11-12', merchant: 'Cactus Cantina', category: 'Dining & Coffee', member: 'Shared', type: 'expense', amount: 58 },
  { id: 't11', date: '2026-11-14', merchant: 'Trader Joe\u2019s', category: 'Groceries & Market', member: 'Elena', type: 'expense', amount: 87 },
  { id: 't12', date: '2026-11-15', merchant: 'Elena — Payroll Deposit', category: 'Paycheck', member: 'Elena', type: 'income', amount: 2410 },
  { id: 't13', date: '2026-11-16', merchant: 'REI', category: 'Kids & Activities', member: 'Shared', type: 'expense', amount: 74 },
  { id: 't14', date: '2026-11-18', merchant: 'Pho King Noodle House', category: 'Dining & Coffee', member: 'Samira', type: 'expense', amount: 40 },
  { id: 't15', date: '2026-11-20', merchant: 'Samira — Payroll Deposit', category: 'Paycheck', member: 'Samira', type: 'income', amount: 1800 },
  { id: 't16', date: '2026-11-22', merchant: 'Fred Meyer', category: 'Groceries & Market', member: 'Shared', type: 'expense', amount: 122 },
  { id: 't17', date: '2026-11-24', merchant: 'Bluebeard Coffee', category: 'Dining & Coffee', member: 'Elena', type: 'expense', amount: 22 },
  { id: 't18', date: '2026-11-25', merchant: 'Target', category: 'Home & Supplies', member: 'Shared', type: 'expense', amount: 64 },
];

// October and September patch the November base: spent per envelope,
// which bills were paid, and that month's ledger.
export const MONTH_PATCHES = {
  '2026-10': {
    income: 8420,
    paychecks: [
      { id: 'oct-1', date: '2026-10-01', member: 'Elena', amount: 2410 },
      { id: 'oct-2', date: '2026-10-08', member: 'Samira', amount: 1800 },
      { id: 'oct-3', date: '2026-10-15', member: 'Elena', amount: 2410 },
      { id: 'oct-4', date: '2026-10-22', member: 'Samira', amount: 1800 },
    ],
    spent: { groceries: 698, power: 262, transit: 238, health: 118, dining: 342, home: 310, kids: 228, fitness: 348 },
    paidBills: ['mortgage', 'hoa', 'preschool', 'transit', 'water', 'auto', 'gas', 'mobile', 'student', 'fiber', 'insurance', 'cardmin'],
    transactions: [
      { id: 'o01', date: '2026-10-01', merchant: 'Elena — Payroll Deposit', category: 'Paycheck', member: 'Elena', type: 'income', amount: 2410 },
      { id: 'o02', date: '2026-10-03', merchant: 'Fred Meyer', category: 'Groceries & Market', member: 'Shared', type: 'expense', amount: 164 },
      { id: 'o03', date: '2026-10-08', merchant: 'Samira — Payroll Deposit', category: 'Paycheck', member: 'Samira', type: 'income', amount: 1800 },
      { id: 'o04', date: '2026-10-11', merchant: 'Taqueria La Fondita', category: 'Dining & Coffee', member: 'Shared', type: 'expense', amount: 52 },
      { id: 'o05', date: '2026-10-15', merchant: 'Elena — Payroll Deposit', category: 'Paycheck', member: 'Elena', type: 'income', amount: 2410 },
      { id: 'o06', date: '2026-10-17', merchant: 'Safeway', category: 'Groceries & Market', member: 'Samira', type: 'expense', amount: 118 },
      { id: 'o07', date: '2026-10-22', merchant: 'Samira — Payroll Deposit', category: 'Paycheck', member: 'Samira', type: 'income', amount: 1800 },
      { id: 'o08', date: '2026-10-24', merchant: 'REI', category: 'Kids & Activities', member: 'Shared', type: 'expense', amount: 88 },
      { id: 'o09', date: '2026-10-27', merchant: 'Cactus Cantina', category: 'Dining & Coffee', member: 'Shared', type: 'expense', amount: 61 },
      { id: 'o10', date: '2026-10-30', merchant: 'Target', category: 'Home & Supplies', member: 'Shared', type: 'expense', amount: 72 },
    ],
  },
  '2026-09': {
    income: 8420,
    paychecks: [
      { id: 'sep-1', date: '2026-09-03', member: 'Elena', amount: 2410 },
      { id: 'sep-2', date: '2026-09-10', member: 'Samira', amount: 1800 },
      { id: 'sep-3', date: '2026-09-17', member: 'Elena', amount: 2410 },
      { id: 'sep-4', date: '2026-09-24', member: 'Samira', amount: 1800 },
    ],
    spent: { groceries: 722, power: 271, transit: 205, health: 94, dining: 318, home: 284, kids: 266, fitness: 296 },
    paidBills: ['mortgage', 'hoa', 'preschool', 'transit', 'water', 'auto', 'gas', 'mobile', 'student', 'fiber', 'insurance', 'cardmin'],
    transactions: [
      { id: 's01', date: '2026-09-03', merchant: 'Elena — Payroll Deposit', category: 'Paycheck', member: 'Elena', type: 'income', amount: 2410 },
      { id: 's02', date: '2026-09-05', merchant: 'Fred Meyer', category: 'Groceries & Market', member: 'Shared', type: 'expense', amount: 141 },
      { id: 's03', date: '2026-09-10', merchant: 'Samira — Payroll Deposit', category: 'Paycheck', member: 'Samira', type: 'income', amount: 1800 },
      { id: 's04', date: '2026-09-12', merchant: 'Bluebeard Coffee', category: 'Dining & Coffee', member: 'Elena', type: 'expense', amount: 19 },
      { id: 's05', date: '2026-09-17', merchant: 'Elena — Payroll Deposit', category: 'Paycheck', member: 'Elena', type: 'income', amount: 2410 },
      { id: 's06', date: '2026-09-19', merchant: 'Safeway', category: 'Groceries & Market', member: 'Samira', type: 'expense', amount: 103 },
      { id: 's07', date: '2026-09-24', merchant: 'Samira — Payroll Deposit', category: 'Paycheck', member: 'Samira', type: 'income', amount: 1800 },
      { id: 's08', date: '2026-09-26', merchant: 'Target', category: 'Home & Supplies', member: 'Shared', type: 'expense', amount: 58 },
    ],
  },
};

const STORAGE_KEY = 'hearthledger-v1';

function blankOverrides() {
  return {
    envelopeCaps: {},
    envelopeSpent: {},
    envelopeRollover: {},
    billsPaid: {},
    addedTransactions: [],
    addedEnvelopes: [],
    addedBills: [],
    goalDeposits: {},
    addedGoals: [],
  };
}

function freshState() {
  return {
    currentMonth: '2026-11',
    overrides: {
      '2026-11': blankOverrides(),
      '2026-10': blankOverrides(),
      '2026-09': blankOverrides(),
    },
  };
}

export function loadState() {
  try {
    if (typeof localStorage === 'undefined') return freshState();
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.overrides) return freshState();
    return parsed;
  } catch (err) {
    return freshState();
  }
}

export function saveState(next) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch (err) {
    // Storage full or unavailable: the board still works in memory.
  }
}

export function saveBudgetState(next) {
  saveState(next || state);
}

export const loadBudgetState = loadState;

export function resetState() {
  try {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    // Ignore: a fresh seed is returned either way.
  }
  return freshState();
}

export const state = loadState();
export const store = state;

const listeners = new Set();

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function announce() {
  saveState(state);
  listeners.forEach((fn) => {
    try { fn(state); } catch (err) { /* a listener must never break the board */ }
  });
}

export function getState() {
  return state;
}

export function setMonth(key) {
  if (!MONTH_KEYS.includes(key)) return;
  state.currentMonth = key;
  announce();
}

export function currentMonth() {
  return state.currentMonth;
}

export function monthLabel(key) {
  return MONTH_LABELS[key] || key;
}

export function formatUSD(n) {
  const v = Math.round(Number(n) || 0);
  return '$' + v.toLocaleString('en-US');
}

export const formatMoney = formatUSD;
export const fmtCurrency = formatUSD;
export const formatCurrency = formatUSD;

export function formatPct(n, digits = 1) {
  return (Number(n) || 0).toFixed(digits) + '%';
}

export function fmtDate(iso) {
  const parts = String(iso || '').split('-');
  if (parts.length !== 3) return String(iso || '');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months[Number(parts[1]) - 1] + ' ' + Number(parts[2]);
}

export const formatDate = fmtDate;

export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const escapeHtml = esc;

function sum(list, pick) {
  return list.reduce((total, item) => total + (pick(item) || 0), 0);
}

// Envelopes for a month: the November base, patched by the month's spent
// figures and by anything the household changed on the board.
export function getEnvelopes(monthKey) {
  const key = monthKey || state.currentMonth;
  const patch = MONTH_PATCHES[key] || {};
  const over = state.overrides[key] || blankOverrides();
  const extra = over.addedEnvelopes || [];
  const base = BASE_ENVELOPES.map((env) => {
    const spent = (patch.spent && patch.spent[env.id] !== undefined)
      ? patch.spent[env.id]
      : env.spent;
    return {
      ...env,
      cap: over.envelopeCaps[env.id] !== undefined ? over.envelopeCaps[env.id] : env.cap,
      spent: over.envelopeSpent[env.id] !== undefined ? over.envelopeSpent[env.id] : spent,
      rollover: over.envelopeRollover && over.envelopeRollover[env.id] !== undefined
        ? over.envelopeRollover[env.id]
        : env.rollover,
    };
  });
  return base.concat(extra);
}

export function getBills(monthKey) {
  const key = monthKey || state.currentMonth;
  const patch = MONTH_PATCHES[key] || {};
  const over = state.overrides[key] || blankOverrides();
  const base = BASE_BILLS.map((bill) => {
    let paid = bill.paid;
    if (patch.paidBills) paid = patch.paidBills.includes(bill.id);
    if (over.billsPaid[bill.id] !== undefined) paid = over.billsPaid[bill.id];
    return { ...bill, paid };
  });
  return base.concat(over.addedBills || []);
}

export function getPaychecks(monthKey) {
  const key = monthKey || state.currentMonth;
  const patch = MONTH_PATCHES[key] || {};
  return patch.paychecks || BASE_PAYCHECKS;
}

export function getGoals() {
  return BASE_GOALS.map((goal) => {
    const extra = Object.values(state.overrides).reduce((acc, over) => {
      return acc + ((over.goalDeposits && over.goalDeposits[goal.id]) || 0);
    }, 0);
    return { ...goal, saved: goal.saved + extra };
  }).concat(
    Object.values(state.overrides).flatMap((over) => over.addedGoals || []),
  );
}

export function getDebts() {
  return BASE_DEBTS.map((debt) => ({ ...debt }));
}

export function getTransactions(monthKey) {
  const key = monthKey || state.currentMonth;
  const patch = MONTH_PATCHES[key] || {};
  const over = state.overrides[key] || blankOverrides();
  const base = key === '2026-11' ? BASE_TRANSACTIONS : (patch.transactions || []);
  const rows = base.concat(over.addedTransactions || []).map((row) => ({
    ...row,
    description: row.description || row.merchant,
  }));
  rows.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  return rows;
}

export function getCashflow() {
  return CASHFLOW.map((row) => ({ ...row, saved: row.income - row.out }));
}

// The whole month, derived. Every headline figure on every page comes
// from this one function so the pages can never disagree with each other.
export function buildMonthFacts(monthKey) {
  const key = monthKey || state.currentMonth;
  const patch = MONTH_PATCHES[key] || {};
  const income = patch.income || BASE_PAYCHECKS.reduce((t, p) => t + p.amount, 0);
  const envelopes = getEnvelopes(key);
  const bills = getBills(key);
  const paychecks = getPaychecks(key);
  const transactions = getTransactions(key);

  const byGroup = (group) => envelopes.filter((e) => e.group === group);
  const groupSum = (group, field) => sum(byGroup(group), (e) => e[field]);
  const needs = { planned: groupSum('needs', 'cap'), spent: groupSum('needs', 'spent') };
  const wants = { planned: groupSum('wants', 'cap'), spent: groupSum('wants', 'spent') };
  const savings = { planned: groupSum('savings', 'cap'), spent: groupSum('savings', 'spent') };
  const planned = needs.planned + wants.planned + savings.planned;
  const livingSpend = needs.spent + wants.spent;
  const livingPlanned = needs.planned + wants.planned;
  const debtPaid = (envelopes.find((e) => e.id === 'debtpay') || { spent: 0 }).spent;
  const totalOut = livingSpend + debtPaid;
  const saved = income - totalOut;
  const savingsRate = income > 0 ? (saved / income) * 100 : 0;
  const readyToAssign = income - planned;
  const leftover = envelopes.reduce((t, e) => t + Math.max(0, e.cap - e.spent), 0)
    - envelopes.reduce((t, e) => t + Math.max(0, e.spent - e.cap), 0);
  const safeToSpend = Math.max(0, leftover) + Math.max(0, readyToAssign);
  const overCap = envelopes.filter((e) => e.spent > e.cap);

  const billsTotal = sum(bills, (b) => b.amount);
  const paidTotal = sum(bills.filter((b) => b.paid), (b) => b.amount);
  const dueTotal = billsTotal - paidTotal;
  const dueBills = bills.filter((b) => !b.paid);
  const paidCount = bills.filter((b) => b.paid).length;

  // Paycheck coverage: each paycheck covers the bills due before the next
  // payday. The cash strip beside it is cumulative: paychecks received so
  // far minus bills already paid by that date, on top of opening checking.
  let earnedSoFar = 0;
  const coverage = paychecks.map((pay, index) => {
    const startDay = Number(pay.date.slice(8, 10));
    const next = paychecks[index + 1];
    const endDay = next ? Number(next.date.slice(8, 10)) - 1 : 31;
    const windowBills = bills.filter((b) => b.day >= startDay && b.day <= endDay);
    const windowTotal = sum(windowBills, (b) => b.amount);
    const remaining = pay.amount - windowTotal;
    earnedSoFar += pay.amount;
    const paidThrough = sum(bills.filter((b) => b.paid && b.day <= startDay), (b) => b.amount);
    const balanceAfter = HOUSEHOLD.checkingStart + earnedSoFar - paidThrough;
    return {
      ...pay,
      windowTotal,
      remaining,
      short: remaining < 0,
      endDay,
      balanceAfter,
      earnedSoFar,
      paidThrough,
    };
  });
  const monthEndCash = HOUSEHOLD.checkingStart + income - billsTotal;

  // Donut: the four biggest living categories, the rest as Other Living.
  const living = envelopes.filter((e) => e.group !== 'savings');
  const ranked = [...living].sort((a, b) => b.spent - a.spent);
  const top = ranked.slice(0, 4);
  const otherTotal = ranked.slice(4).reduce((t, e) => t + e.spent, 0);
  const donut = top.map((e) => ({
    label: e.name,
    value: e.spent,
    color: e.color,
    pct: livingSpend > 0 ? (e.spent / livingSpend) * 100 : 0,
  }));
  if (otherTotal > 0) {
    donut.push({
      label: 'Other Living',
      value: otherTotal,
      color: '#8a7a5c',
      pct: livingSpend > 0 ? (otherTotal / livingSpend) * 100 : 0,
    });
  }

  const health = envelopes.map((e) => ({
    ...e,
    remaining: e.cap - e.spent,
    pct: e.cap > 0 ? Math.min(100, (e.spent / e.cap) * 100) : 0,
    status: e.spent > e.cap ? 'over' : e.spent === e.cap ? 'paid' : 'open',
  }));

  return {
    key,
    label: monthLabel(key),
    income,
    planned,
    readyToAssign,
    livingSpend,
    livingPlanned,
    outflows: totalOut,
    saved,
    savingsRate,
    safeToSpend,
    envelopeFree: Math.max(0, leftover),
    needs,
    wants,
    savings,
    overCap,
    overCount: overCap.length,
    envelopes,
    health,
    bills,
    billsTotal,
    paidTotal,
    dueTotal,
    dueBills,
    paidCount,
    billCount: bills.length,
    paychecks: coverage,
    monthEndCash,
    checkingStart: HOUSEHOLD.checkingStart,
    donut,
    transactions,
    goals: getGoals(),
    debts: getDebts(),
    cashflow: getCashflow(),
  };
}

export const getMonthFacts = buildMonthFacts;
export const getMonthSummary = buildMonthFacts;
export const getSummary = buildMonthFacts;
export const getMonthTransactions = getTransactions;

// --- Mutations: every control on the board funnels through these. ---

export function addTransaction(tx) {
  const key = state.currentMonth;
  const over = state.overrides[key];
  const clean = {
    id: 'u' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36),
    date: tx.date || key + '-26',
    merchant: String(tx.merchant || 'Untitled').slice(0, 80),
    category: tx.category || 'Groceries & Market',
    member: tx.member || 'Shared',
    type: tx.type === 'income' ? 'income' : 'expense',
    amount: Math.max(0, Math.round(Number(tx.amount) || 0)),
  };
  over.addedTransactions.push(clean);
  if (clean.type === 'expense') {
    const env = getEnvelopes(key).find((e) => e.name === clean.category);
    if (env) {
      over.envelopeSpent[env.id] = (over.envelopeSpent[env.id] !== undefined
        ? over.envelopeSpent[env.id]
        : env.spent) + clean.amount;
    }
  }
  announce();
  return clean;
}

export function deleteTransaction(id) {
  const key = state.currentMonth;
  const over = state.overrides[key];
  over.addedTransactions = over.addedTransactions.filter((t) => t.id !== id);
  announce();
}

export function toggleBillPaid(id) {
  const key = state.currentMonth;
  const over = state.overrides[key];
  const current = getBills(key).find((b) => b.id === id);
  if (!current) return;
  over.billsPaid[id] = !current.paid;
  announce();
}

export function setEnvelopeCap(id, cap) {
  const key = state.currentMonth;
  const over = state.overrides[key];
  const next = Math.max(0, Math.round(Number(cap) || 0));
  over.envelopeCaps[id] = next;
  announce();
}

export function adjustEnvelopeCap(id, delta) {
  const env = getEnvelopes(state.currentMonth).find((e) => e.id === id);
  if (!env) return;
  setEnvelopeCap(id, env.cap + delta);
}

export function toggleRollover(id) {
  const key = state.currentMonth;
  const over = state.overrides[key];
  const env = getEnvelopes(key).find((e) => e.id === id);
  if (!env) return;
  over.envelopeRollover = over.envelopeRollover || {};
  over.envelopeRollover[id] = !env.rollover;
  announce();
}

export function addEnvelope(env) {
  const key = state.currentMonth;
  const over = state.overrides[key];
  const clean = {
    id: 'env-' + String(env.name || 'custom').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + over.addedEnvelopes.length,
    name: String(env.name || 'New Envelope').slice(0, 48),
    group: ['needs', 'wants', 'savings'].includes(env.group) ? env.group : 'wants',
    cap: Math.max(0, Math.round(Number(env.cap) || 0)),
    spent: 0,
    rollover: Boolean(env.rollover),
    color: env.color || '#7a6a4f',
  };
  over.addedEnvelopes.push(clean);
  announce();
  return clean;
}

export function coverOverages() {
  const key = state.currentMonth;
  const over = state.overrides[key];
  const facts = buildMonthFacts(key);
  facts.overCap.forEach((env) => {
    over.envelopeCaps[env.id] = env.spent;
  });
  announce();
}

export function addBill(bill) {
  const key = state.currentMonth;
  const over = state.overrides[key];
  const clean = {
    id: 'bill-' + over.addedBills.length + '-' + String(bill.name || 'bill').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    name: String(bill.name || 'Bill').slice(0, 48),
    short: String(bill.short || bill.name || 'Bill').slice(0, 10),
    day: Math.min(28, Math.max(1, Math.round(Number(bill.day) || 1))),
    amount: Math.max(0, Math.round(Number(bill.amount) || 0)),
    method: bill.method === 'Manual payment' ? 'Manual payment' : 'Autopay',
    paid: false,
  };
  over.addedBills.push(clean);
  announce();
  return clean;
}

export function depositToGoal(id, amount) {
  const key = state.currentMonth;
  const over = state.overrides[key];
  const next = Math.max(0, Math.round(Number(amount) || 0));
  over.goalDeposits[id] = (over.goalDeposits[id] || 0) + next;
  announce();
}

export function addGoal(goal) {
  const key = state.currentMonth;
  const over = state.overrides[key];
  const clean = {
    id: 'goal-' + over.addedGoals.length + '-' + String(goal.name || 'goal').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    name: String(goal.name || 'New Goal').slice(0, 48),
    saved: Math.max(0, Math.round(Number(goal.saved) || 0)),
    target: Math.max(1, Math.round(Number(goal.target) || 1000)),
    note: String(goal.note || '').slice(0, 120),
    monthly: Math.max(0, Math.round(Number(goal.monthly) || 0)),
  };
  over.addedGoals.push(clean);
  announce();
  return clean;
}

// Paycheck split for the Planner: how one paycheck is divided across the
// envelopes and savings, in the order the household funds them.
export function paycheckSplit(paycheckId) {
  const facts = buildMonthFacts(state.currentMonth);
  const pay = facts.paychecks.find((p) => p.id === paycheckId) || facts.paychecks[0];
  if (!pay) return [];
  const share = pay.amount / Math.max(1, facts.income);
  return facts.envelopes.map((env) => ({
    name: env.name,
    group: env.group,
    amount: Math.round(env.cap * share),
  }));
}

export function exportStateJSON() {
  return JSON.stringify(state, null, 2);
}

export function importStateJSON(raw) {
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.overrides) return false;
    state.currentMonth = parsed.currentMonth || '2026-11';
    state.overrides = parsed.overrides;
    announce();
    return true;
  } catch (err) {
    return false;
  }
}

// Snowball vs Avalanche race over the debts flagged for the lab. A fixed
// extra payment rides on top of the minimums, and when a debt falls its
// minimum rolls into the attack on the next one, the way the household
// actually pays debts off. The order decides which balance falls first
// and how much interest the household avoids.
export function simulatePayoff(extraPerMonth) {
  const extra = Math.max(0, Number(extraPerMonth) || 0);
  const raceDebts = BASE_DEBTS.filter((d) => d.race);
  const run = (order) => {
    const live = order.map((d) => ({ ...d }));
    const curves = live.map((d) => [Math.round(d.balance)]);
    let month = 0;
    let interest = 0;
    const totalMin = live.reduce((t, d) => t + d.min, 0);
    while (live.some((d) => d.balance > 0.005) && month < 120) {
      month += 1;
      const freed = live
        .filter((d) => d.balance <= 0)
        .reduce((t, d) => t + d.min, 0);
      let pool = extra + freed;
      live.forEach((d) => {
        if (d.balance <= 0) return;
        const due = (d.balance * d.apr) / 100 / 12;
        interest += due;
        d.balance += due;
        const pay = Math.min(d.balance, d.min);
        d.balance -= pay;
      });
      for (const d of live) {
        if (pool <= 0) break;
        if (d.balance <= 0) continue;
        const pay = Math.min(d.balance, pool);
        d.balance -= pay;
        pool -= pay;
      }
      live.forEach((d, i) => curves[i].push(Math.max(0, Math.round(d.balance))));
    }
    return { months: month, interest: Math.round(interest), curves, totalMin };
  };
  const snowball = run([...raceDebts].sort((a, b) => a.balance - b.balance));
  const avalanche = run([...raceDebts].sort((a, b) => b.apr - a.apr));
  return { snowball, avalanche, extra };
}
