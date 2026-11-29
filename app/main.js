// Hearthledger shell: hash routing, the top bar, the sidebar chrome and the
// quick-add dialog. One render pass per navigation: refresh the chrome
// (badges, unassigned pill, runway), then hand the view container to the
// route's page module. Transactions and Paycheck Tools load lazily so the
// first load stays small; the four screenshot routes load with the shell.

import {
  loadBudgetState,
  saveBudgetState,
  resetBudgetState,
  buildMonthFacts,
  addTransaction,
  fmtCurrency,
} from './store.js';
import { render as renderOverview } from './views/overview.js';
import { render as renderBudget } from './views/budget.js';
import { render as renderBills } from './views/bills.js';
import { render as renderGoals } from './views/goals.js';
import { HOUSEHOLD_PROFILE } from './data/household-data.js';

const ROUTES = {
  overview: {
    title: 'Household Overview',
    subtitle: 'Elena & Samira Brooks · Tacoma, WA',
    load: () => Promise.resolve({ render: renderOverview }),
  },
  budget: {
    title: 'Budget Plan & Envelopes',
    subtitle: 'Zero-based allocation & 50 / 30 / 20 balance',
    load: () => Promise.resolve({ render: renderBudget }),
  },
  transactions: {
    title: 'Transactions Ledger',
    subtitle: 'Every dollar in and out, searchable by category and member',
    load: () => import('./views/transactions.js'),
  },
  bills: {
    title: 'Bills & Due-Date Calendar',
    subtitle: 'Monthly recurring obligations and payment status',
    load: () => Promise.resolve({ render: renderBills }),
  },
  goals: {
    title: 'Goals & Debt Payoff Lab',
    subtitle: 'Emergency runway, sinking funds & payoff simulator',
    load: () => Promise.resolve({ render: renderGoals }),
  },
  planner: {
    title: 'Paycheck Tools',
    subtitle: 'Biweekly allocation, what-if scenarios & data tools',
    load: () => import('./views/planner.js'),
  },
};

let state = loadBudgetState();
const viewRoot = document.getElementById('app-view');
const pageTitle = document.getElementById('page-title');
const pageSubtitle = document.getElementById('page-subtitle');
const monthSelect = document.getElementById('month-select');
const toastRegion = document.getElementById('toast-region');
const quickDialog = document.getElementById('quick-modal');
const quickForm = document.getElementById('quick-tx-form');
const quickCategory = document.getElementById('qt-category');
const quickDate = document.getElementById('qt-date');

function currentRoute() {
  const hash = window.location.hash.replace(/^#\/?/, '').split('?')[0];
  return ROUTES[hash] ? hash : 'overview';
}

function showToast(message) {
  const note = document.createElement('div');
  note.className = 'toast-msg';
  note.textContent = message;
  toastRegion.appendChild(note);
  window.setTimeout(() => note.remove(), 3600);
}

/** Commit a new state: persist it, repaint chrome + route, then toast. */
function commit(nextState, message) {
  state = nextState;
  saveBudgetState(state);
  paintRoute();
  if (message) showToast(message);
}

function resetDemo() {
  state = resetBudgetState();
  paintRoute();
  showToast('Reset to the demo household.');
}

const ctx = { commit, toast: showToast, resetDemo };

/** Sidebar badges, the unassigned-cash pill and the runway mini-card. */
function paintChrome() {
  const facts = buildMonthFacts(state);

  const overageBadge = document.getElementById('badge-overages');
  overageBadge.hidden = facts.overages.length === 0;
  overageBadge.textContent = String(facts.overages.length);

  const billsBadge = document.getElementById('badge-bills-due');
  billsBadge.hidden = facts.billTotals.unpaidCount === 0;
  billsBadge.textContent = String(facts.billTotals.unpaidCount);

  const pill = document.getElementById('assign-status-pill');
  pill.textContent = facts.unassigned >= 0
    ? `${fmtCurrency(facts.unassigned)} Ready to Assign`
    : `${fmtCurrency(-facts.unassigned)} Over-Assigned`;
  pill.classList.toggle('warn', facts.unassigned < 0);

  const runwayVal = document.getElementById('sidebar-runway-val');
  runwayVal.textContent = `${facts.runwayMonths.toFixed(1)} mo`;
  const runwaySub = document.querySelector('#sidebar-runway .runway-mini-sub');
  if (runwaySub) {
    runwaySub.textContent = `${fmtCurrency(facts.emergencyGoal.saved)} liquid reserve`;
  }

  const route = currentRoute();
  document.querySelectorAll('[data-route]').forEach((link) => {
    link.classList.toggle('active', link.dataset.route === route);
  });

  if (monthSelect && monthSelect.value !== state.activeMonth) {
    monthSelect.value = state.activeMonth;
  }
}

async function paintRoute() {
  const route = currentRoute();
  const def = ROUTES[route];
  pageTitle.textContent = def.title;
  pageSubtitle.textContent = def.subtitle;
  paintChrome();
  const page = await def.load();
  viewRoot.innerHTML = '';
  page.render(viewRoot, state, ctx);
  viewRoot.focus({ preventScroll: true });
}

function openQuickAdd() {
  quickCategory.innerHTML = state.envelopes
    .map((env) => `<option value="${env.id}">${env.name}</option>`)
    .join('');
  quickDate.value = state.activeMonth === HOUSEHOLD_PROFILE.currentMonth
    ? HOUSEHOLD_PROFILE.todayIso
    : `${state.activeMonth}-15`;
  quickDialog.showModal();
}

function wireShell() {
  window.addEventListener('hashchange', paintRoute);

  monthSelect.addEventListener('change', (event) => {
    state = { ...state, activeMonth: event.target.value };
    saveBudgetState(state);
    paintRoute();
  });

  document.getElementById('btn-quick-add').addEventListener('click', openQuickAdd);
  document.getElementById('btn-mobile-add').addEventListener('click', openQuickAdd);
  document.getElementById('btn-close-modal').addEventListener('click', () => quickDialog.close());
  document.getElementById('btn-cancel-modal').addEventListener('click', () => quickDialog.close());

  quickForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const form = new FormData(quickForm);
    const amount = Number(form.get('amount'));
    if (!Number.isFinite(amount) || amount <= 0) return;
    const type = String(form.get('type'));
    const draft = {
      type,
      date: String(form.get('date')),
      merchant: String(form.get('merchant')),
      amount,
      category: type === 'income' ? 'income' : String(form.get('category')),
      member: String(form.get('member')),
    };
    commit(addTransaction(state, draft), `Logged ${fmtCurrency(amount)} — ${draft.merchant}.`);
    quickForm.reset();
    quickDialog.close();
  });
}

wireShell();
paintRoute();
