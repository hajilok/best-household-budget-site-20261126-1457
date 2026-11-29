// Lazy-loaded Recurring Bills & November 2026 Due-Date Calendar page.
import { toggleBillPaid, addRecurringBill, getCashOnHand, fmtCurrency } from '../store.js';
import { NOVEMBER_PAYDAYS } from '../data/household-data.js';

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

export function renderBillCalendarGrid(bills) {
  // November 2026 starts on Sunday (day index 0) and has 30 days.
  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const header = daysOfWeek.map((d) => `<div class="cal-dow">${d}</div>`).join('');

  const byDay = new Map();
  for (const b of bills) {
    const arr = byDay.get(b.day) ?? [];
    arr.push(b);
    byDay.set(b.day, arr);
  }

  const paydayByDay = new Map();
  for (const p of NOVEMBER_PAYDAYS) paydayByDay.set(p.day, p);

  let cells = '';
  for (let day = 1; day <= 30; day += 1) {
    const dayBills = byDay.get(day) ?? [];
    const pills = dayBills.map((b) => `
      <div class="cal-pill ${b.paid ? '' : 'due'}" title="${escapeHtml(b.name)} — ${fmtCurrency(b.amount)}">
        <span class="cal-pill-name">${escapeHtml(b.short || b.name.split(' ')[0])}</span>
        <span class="cal-pill-amt">${fmtCurrency(b.amount)}</span>
      </div>
    `).join('');
    const payday = paydayByDay.get(day);
    const paydayPill = payday ? `
      <div class="cal-pill payday" title="${escapeHtml(payday.payer)} — ${escapeHtml(payday.member)} — ${fmtCurrency(payday.amount)}">
        <span class="cal-pill-name">Payday</span>
        <span class="cal-pill-amt">${fmtCurrency(payday.amount)}</span>
      </div>
    ` : '';
    cells += `
      <div class="cal-cell ${day === 26 ? 'cal-today' : ''}">
        <span class="cal-day-num">${day}${day === 26 ? ' · Today' : ''}</span>
        ${pills}${paydayPill}
      </div>
    `;
  }
  return `<div class="cal-grid">${header}${cells}</div>`;
}

export function renderCashOnHandStrip(state) {
  const cash = getCashOnHand(state);
  const cells = cash.windows.map((w) => {
    return `
      <div class="paycheck-cell cash-cell">
        <div class="pc-top"><span>Nov ${w.day} · ${escapeHtml(w.member)}</span><span class="num">${fmtCurrency(w.cash)}</span></div>
        <div class="pc-bottom"><span>In ${fmtCurrency(w.paychecksIn)} · Out ${fmtCurrency(w.billsDue)}</span></div>
      </div>
    `;
  }).join('');

  return `
    <section class="card cash-strip-card" aria-label="Cash on hand after each payday">
      <div class="cash-strip-head">
        <h2 class="card-title">Cash on Hand</h2>
        <div class="paycheck-note">Checking ${fmtCurrency(cash.checkingBalance)} + paychecks in − bills due · Nov 30: ${fmtCurrency(cash.monthEndCash)} left.</div>
      </div>
      <div class="paycheck-cells cash-cells">${cells}</div>
    </section>
  `;
}

export function render(container, state, ctx) {
  const totalFixed = state.bills.reduce((s, b) => s + b.amount, 0);
  const paidTotal = state.bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  const dueTotal = totalFixed - paidTotal;
  const checkingCoverage = state.checkingBalance - dueTotal;

  const billRows = state.bills.map((b) => `
    <div class="bill-mini-item ${b.paid ? 'is-paid' : ''}">
      <label class="bill-mini-left">
        <input class="bill-check" type="checkbox" data-bill-id="${b.id}" ${b.paid ? 'checked' : ''}>
        <span>
          <span class="bill-mini-title">${escapeHtml(b.name)}</span>
          <span class="bill-mini-due">Day ${b.day} · ${b.autopay ? 'Autopay' : 'Manual payment'}</span>
        </span>
      </label>
      <div style="display:flex;align-items:center;gap:8px">
        <span class="tag ${b.paid ? 'tag-ok' : 'tag-warn'}">${b.paid ? 'Paid' : 'Due'}</span>
        <span class="num" style="font-weight:700;min-width:60px;text-align:right">${fmtCurrency(b.amount)}</span>
      </div>
    </div>
  `).join('');

  const decemberFirst = [...state.bills].sort((a, b) => a.day - b.day).slice(0, 4);
  const decemberRows = decemberFirst.map((b) => `
    <div class="dec-row">
      <span><strong>Dec ${b.day}</strong> · ${escapeHtml(b.name)} <span style="color:#5b6863">· ${b.autopay ? 'Autopay' : 'Manual'}</span></span>
      <strong class="num">${fmtCurrency(b.amount)}</strong>
    </div>
  `).join('');
  const decemberTotal = state.bills.reduce((s, b) => s + b.amount, 0);

  container.innerHTML = `
    <section class="kpi-grid">
      <article class="kpi-card">
        <div class="kpi-label">Monthly Fixed Bills</div>
        <div class="kpi-value">${fmtCurrency(totalFixed)}</div>
        <div class="kpi-note">${state.bills.length} recurring obligations</div>
      </article>
      <article class="kpi-card tone-sage">
        <div class="kpi-label">Paid This Month</div>
        <div class="kpi-value">${fmtCurrency(paidTotal)}</div>
        <div class="kpi-note">${state.bills.filter((b) => b.paid).length} of ${state.bills.length} cleared</div>
      </article>
      <article class="kpi-card tone-amber">
        <div class="kpi-label">Remaining Due</div>
        <div class="kpi-value">${fmtCurrency(dueTotal)}</div>
        <div class="kpi-note">${state.bills.filter((b) => !b.paid).length} bills left in Nov</div>
      </article>
      <article class="kpi-card tone-slate">
        <div class="kpi-label">Checking Coverage</div>
        <div class="kpi-value">${fmtCurrency(checkingCoverage)}</div>
        <div class="kpi-note">After remaining bills (${fmtCurrency(state.checkingBalance)} cash)</div>
      </article>
    </section>

    <div class="bills-layout">
      <div class="stack-col">
        <section class="card">
          <div class="card-head">
            <h2 class="card-title">November 2026 Bill Calendar</h2>
            <span class="card-meta">Green = Paid · Amber = Upcoming · Teal = Payday</span>
          </div>
          ${renderBillCalendarGrid(state.bills)}
        </section>

        ${renderCashOnHandStrip(state)}

        <section class="card">
          <div class="card-head">
            <h2 class="card-title">December Preview — First Bills</h2>
            <span class="card-meta">Same schedule rolls forward</span>
          </div>
          <div class="dec-list">${decemberRows}</div>
          <p style="margin:4px 0 0;font-size:12px;color:#4e5c57">
            <strong class="num">${state.bills.length - decemberFirst.length} more after Dec 5</strong> · December fixed bills
            <strong class="num">${fmtCurrency(decemberTotal)}</strong> · checking covers it.
          </p>
        </section>
      </div>

      <div class="stack-col">
        <section class="card">
          <div class="card-head">
            <h2 class="card-title">Recurring Schedule</h2>
            <span class="card-meta">Check off bills as cleared</span>
          </div>
          <div class="bills-mini-list" style="max-height:300px;overflow-y:auto;padding-right:2px">${billRows}</div>
        </section>

        <section class="card">
          <div class="card-head">
            <h2 class="card-title">Add Recurring Bill</h2>
          </div>
          <form id="add-bill-form" class="form-grid">
            <label class="field field-wide">
              <span>Bill Name</span>
              <input name="name" type="text" placeholder="e.g., Pediatric Dental Insurance" required maxlength="50">
            </label>
            <label class="field">
              <span>Due Day (1–30)</span>
              <input name="day" type="number" min="1" max="30" value="27" required>
            </label>
            <label class="field">
              <span>Monthly Amount ($)</span>
              <input name="amount" type="number" min="1" step="1" placeholder="65" required>
            </label>
            <label class="field field-wide" style="flex-direction:row;align-items:center;gap:8px">
              <input type="checkbox" name="autopay" checked> <span>Enrolled in Autopay</span>
            </label>
            <div class="field-wide">
              <button class="btn-primary btn-full" type="submit">+ Add to Bill Calendar</button>
            </div>
          </form>
        </section>
      </div>
    </div>
  `;

  container.querySelectorAll('[data-bill-id]').forEach((box) => {
    box.addEventListener('change', () => {
      const id = box.getAttribute('data-bill-id');
      ctx.commit(toggleBillPaid(state, id), 'Updated recurring bill status.');
    });
  });

  document.getElementById('add-bill-form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const fd = new FormData(ev.currentTarget);
    const next = addRecurringBill(state, {
      name: String(fd.get('name')),
      day: Number(fd.get('day')),
      amount: Number(fd.get('amount')),
      autopay: fd.get('autopay') === 'on',
    });
    ctx.commit(next, `Scheduled ${String(fd.get('name'))} on day ${String(fd.get('day'))}.`);
  });
}
