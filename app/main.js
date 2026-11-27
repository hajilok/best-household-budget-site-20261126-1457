// Main application shell, hash router, modal controller, and lazy route loader.
import {
  loadBudgetState,
  resetBudgetState,
  getMonthSummary,
  addTransaction,
  fmtCurrency,
} from './store.js';
import { renderOverviewView } from './views/overview.js';

const ROUTES = {
  overview: {
    title: 'Household Overview',
    subtitle: 'Elena & Samira Brooks · Tacoma, WA',
    load: async () => ({ render: renderOverviewView }),
  },
  budget: {
    title: 'Budget Plan & Envelopes',
    subtitle: 'Zero-based allocation & 50 / 30 / 20 balance',
    load: () => import('./views/budget.js'),
  },
  transactions: {
    title: 'Transactions Ledger',
    subtitle: 'Search, filter, and log every household inflow and expense',
    load: () => import('./views/transactions.js'),
  },
  bills: {
    title: 'Bills & Due-Date Calendar',
    subtitle: 'Monthly recurring obligations and payment status',
    load: () => import('./views/bills.js'),
  },
  goals: {
    title: 'Goals & Debt Payoff Lab',
    subtitle: 'Emergency runway, sinking funds, and payoff trajectory',
    load: () => import('./views/goals.js'),
  },
  planner: {
    title: 'Paycheck Planner & Tools',
    subtitle: 'Biweekly split, What-If simulator, and offline backup',
    load: () => import('./views/planner.js'),
  },
};

let appState = loadBudgetState();

export function showToast(message) {
  const region = document.getElementById('toast-region');
  if (!region) return;
  const el = document.createElement('div');
  el.className = 'toast-msg';
  el.textContent = message;
  region.appendChild(el);
  window.setTimeout(() => el.remove(), 2600);
}

export function getActiveRoute() {
  const clean = (window.location.hash || '#/').replace(/^#\/?/, '').split('?')[0].trim();
  return Object.hasOwn(ROUTES, clean) ? clean : 'overview';
}

export function updateChrome(state) {
  const summary = getMonthSummary(state);
  const route = getActiveRoute();
  const meta = ROUTES[route];

  document.getElementById('page-title').textContent = meta.title;
  document.getElementById('page-subtitle').textContent = meta.subtitle;

  const monthSelect = document.getElementById('month-select');
  if (monthSelect && monthSelect.value !== state.activeMonth) {
    monthSelect.value = state.activeMonth;
  }

  const pill = document.getElementById('assign-status-pill');
  if (pill) {
    if (summary.unassigned >= 0) {
      pill.textContent = `${fmtCurrency(summary.unassigned)} Ready to Assign`;
      pill.classList.remove('over');
    } else {
      pill.textContent = `${fmtCurrency(Math.abs(summary.unassigned))} Over-Allocated`;
      pill.classList.add('over');
    }
  }

  const overBadge = document.getElementById('badge-overages');
  if (overBadge) {
    overBadge.hidden = summary.overBudgetCount === 0;
    overBadge.textContent = String(summary.overBudgetCount);
  }

  const unpaidBills = state.bills.filter((b) => !b.paid).length;
  const billsBadge = document.getElementById('badge-bills-due');
  if (billsBadge) {
    billsBadge.hidden = unpaidBills === 0;
    billsBadge.textContent = String(unpaidBills);
  }

  const runwayVal = document.getElementById('sidebar-runway-val');
  if (runwayVal) {
    runwayVal.textContent = `${summary.emergencyMonths.toFixed(1)} mo`;
  }

  document.querySelectorAll('[data-route]').forEach((link) => {
    link.classList.toggle('active', link.getAttribute('data-route') === route);
  });
}

export function commitState(nextState, toastMsg = '') {
  appState = nextState;
  if (toastMsg) showToast(toastMsg);
  renderCurrentRoute();
}

export async function renderCurrentRoute() {
  const route = getActiveRoute();
  const container = document.getElementById('app-view');
  updateChrome(appState);
  try {
    const mod = await ROUTES[route].load();
    const renderFn = mod.render || mod.default;
    renderFn(container, appState, {
      commit: commitState,
      toast: showToast,
      openQuickAdd,
      resetDemo: () => commitState(resetBudgetState(), 'Demo household data restored.'),
    });
  } catch (err) {
    container.innerHTML = `<div class="card"><h2 class="card-title">Unable to load view</h2><p>${String(err)}</p></div>`;
  }
}

export function openQuickAdd(defaultCategory = 'groceries') {
  const dialog = document.getElementById('quick-modal');
  const select = document.getElementById('qt-category');
  select.innerHTML = appState.envelopes
    .map((e) => `<option value="${e.id}"${e.id === defaultCategory ? ' selected' : ''}>${e.name}</option>`)
    .join('');
  document.getElementById('qt-date').value = `${appState.activeMonth}-26`;
  document.getElementById('qt-merchant').value = '';
  document.getElementById('qt-amount').value = '';
  if (typeof dialog.showModal === 'function') dialog.showModal();
}

export function initRouter() {
  const monthSelect = document.getElementById('month-select');
  monthSelect.addEventListener('change', () => {
    commitState({ ...appState, activeMonth: monthSelect.value });
  });

  document.getElementById('btn-quick-add').addEventListener('click', () => openQuickAdd());
  document.getElementById('btn-mobile-add').addEventListener('click', () => openQuickAdd());

  const dialog = document.getElementById('quick-modal');
  const closeModal = () => dialog.close();
  document.getElementById('btn-close-modal').addEventListener('click', closeModal);
  document.getElementById('btn-cancel-modal').addEventListener('click', closeModal);

  const typeSelect = document.getElementById('qt-type');
  const catSelect = document.getElementById('qt-category');
  typeSelect.addEventListener('change', () => {
    catSelect.disabled = typeSelect.value === 'income';
  });

  document.getElementById('quick-tx-form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const fd = new FormData(ev.currentTarget);
    const amount = Number(fd.get('amount'));
    if (!Number.isFinite(amount) || amount <= 0) return;
    const next = addTransaction(appState, {
      type: String(fd.get('type')),
      date: String(fd.get('date')),
      merchant: String(fd.get('merchant')),
      amount,
      category: String(fd.get('category') || 'groceries'),
      member: String(fd.get('member') || 'Shared'),
    });
    dialog.close();
    commitState(next, `Logged ${fmtCurrency(amount)} for ${String(fd.get('merchant'))}.`);
  });

  window.addEventListener('hashchange', renderCurrentRoute);
  renderCurrentRoute();
}

initRouter();
