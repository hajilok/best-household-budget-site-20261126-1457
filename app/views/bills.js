// Bills & Due-Date Calendar: KPI cards, the monthly calendar grid with
// payday markers, the recurring-bill checklist, the cash-on-hand strip,
// the December preview and the add-bill form.

import {
  buildMonthFacts,
  fmtCurrency,
  monthLabel,
  monthShort,
  daysInMonth,
  toggleBillPaid,
  addBill,
} from '../store.js';

const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));
}

function kpiCard(label, value, note, tone) {
  return `
    <div class="kpi-card ${tone}">
      <div class="kpi-label">${label}</div>
      <div class="kpi-value">${value}</div>
      <div class="kpi-note">${note}</div>
    </div>
  `;
}

/** One calendar day: bill pills (green paid / amber upcoming), payday pills. */
function calendarCell(day, state, facts) {
  const month = state.activeMonth;
  const billsHere = state.bills.filter((bill) => bill.day === day);
  const paydayHere = facts.paydays.find((pay) => pay.day === day);
  const isToday = state.todayIso === `${month}-${String(day).padStart(2, '0')}`;

  const billPills = billsHere.map((bill) => `
    <span class="cal-pill${bill.paid ? '' : ' due'}">
      <span class="cal-pill-name">${escapeHtml(bill.short)}</span>
      <span class="cal-pill-amt">${fmtCurrency(bill.amount)}</span>
    </span>
  `).join('');

  const paydayPill = paydayHere ? `
    <span class="cal-pill payday">
      <span class="cal-pill-name">Payday</span>
      <span class="cal-pill-amt">${fmtCurrency(paydayHere.amount)}</span>
    </span>
  ` : '';

  return `
    <div class="cal-cell${isToday ? ' cal-today' : ''}">
      <span class="cal-day-num">${day}${isToday ? ' · Today' : ''}</span>
      ${billPills}
      ${paydayPill}
    </div>
  `;
}

function calendarGrid(state, facts) {
  const month = state.activeMonth;
  const [year, monthNum] = month.split('-').map(Number);
  const firstWeekday = new Date(year, monthNum - 1, 1).getDay();
  const totalDays = daysInMonth(month);

  const blanks = Array.from({ length: firstWeekday }, () => '<div class="cal-cell cal-empty"></div>').join('');
  const days = Array.from({ length: totalDays }, (_, i) => calendarCell(i + 1, state, facts)).join('');

  return `
    <div class="cal-grid">
      ${WEEKDAYS.map((day) => `<div class="cal-dow">${day}</div>`).join('')}
      ${blanks}
      ${days}
    </div>
  `;
}

function scheduleRow(bill) {
  const channel = bill.autopay ? 'Autopay' : 'Manual payment';
  return `
    <label class="bill-mini-item">
      <input type="checkbox" class="bill-check" data-bill="${bill.id}" ${bill.paid ? 'checked' : ''}>
      <span>
        <span class="bill-mini-title">${escapeHtml(bill.name)}</span>
        <span class="bill-mini-due">Day ${bill.day} · ${channel}</span>
      </span>
      ${bill.paid ? '<span class="tag tag-ok">Paid</span>' : '<span class="tag tag-warn">Due</span>'}
      <strong class="num">${fmtCurrency(bill.amount)}</strong>
    </label>
  `;
}

function cashStepCard(step) {
  return `
    <div class="cash-cell">
      <div class="pc-top">
        <span>${escapeHtml(step.label)}</span>
        <strong class="num">${fmtCurrency(step.balance)}</strong>
      </div>
      <div class="pc-bottom">
        <span>In ${fmtCurrency(step.inSoFar)} · Out ${fmtCurrency(step.outSoFar)}</span>
      </div>
    </div>
  `;
}

export function render(container, state, ctx) {
  const facts = buildMonthFacts(state);
  const month = state.activeMonth;
  const short = monthShort(month);
  const orderedBills = state.bills.slice().sort((a, b) => a.day - b.day);
  const decemberFirst = orderedBills.slice(0, 4);
  const decemberRest = orderedBills.length - decemberFirst.length;

  container.innerHTML = `
    <section class="kpi-grid">
      ${kpiCard('Monthly Fixed Bills', fmtCurrency(facts.billTotals.total), `${facts.billTotals.count} recurring obligations`, 'tone-sage')}
      ${kpiCard('Paid This Month', fmtCurrency(facts.billTotals.paid), `${facts.billTotals.paidCount} of ${facts.billTotals.count} cleared`, 'tone-sage')}
      ${kpiCard('Remaining Due', fmtCurrency(facts.billTotals.remaining), `${facts.billTotals.unpaidCount} bills left in ${short}`, 'tone-amber')}
      ${kpiCard('Checking Coverage', fmtCurrency(state.checkingBalance - facts.billTotals.remaining), `After remaining bills (${fmtCurrency(state.checkingBalance)} cash)`, 'tone-slate')}
    </section>

    <div class="bills-layout">
      <div class="stack-col">
        <section class="card">
          <div class="card-head">
            <h2 class="card-title">${monthLabel(month)} Bill Calendar</h2>
            <span class="card-meta rule-legend">Green = Paid · Amber = Upcoming · Teal = Payday</span>
          </div>
          ${calendarGrid(state, facts)}
        </section>

        <section class="card cash-strip-card">
          <div class="cash-strip-head">
            <h2 class="card-title">Cash on Hand</h2>
            <span class="paycheck-note">Checking ${fmtCurrency(state.checkingBalance)} + paychecks in − bills due · ${short} ${daysInMonth(month)}: ${fmtCurrency(facts.monthEndCash)} left.</span>
          </div>
          <div class="cash-cells">
            ${facts.cashSteps.map(cashStepCard).join('')}
          </div>
        </section>

        <section class="card">
          <div class="card-head">
            <h2 class="card-title">December Preview — First Bills</h2>
            <span class="card-meta">Same schedule rolls forward</span>
          </div>
          <div class="dec-list">
            ${decemberFirst.map((bill) => `
              <div class="dec-row">
                <span>Dec ${bill.day} · ${escapeHtml(bill.name)} · ${bill.autopay ? 'Autopay' : 'Manual'}</span>
                <strong class="num">${fmtCurrency(bill.amount)}</strong>
              </div>
            `).join('')}
          </div>
          <p class="card-meta" style="margin:10px 0 0">${decemberRest} more after Dec ${decemberFirst[decemberFirst.length - 1].day} · December fixed bills ${fmtCurrency(facts.billTotals.total)} · checking covers it.</p>
        </section>
      </div>

      <div class="stack-col">
        <section class="card">
          <div class="card-head">
            <h2 class="card-title">Recurring Schedule</h2>
            <span class="card-meta">Check off bills as cleared</span>
          </div>
          <div class="bills-mini-list">
            ${orderedBills.map(scheduleRow).join('')}
          </div>
        </section>

        <section class="card">
          <div class="card-head">
            <h2 class="card-title">Add Recurring Bill</h2>
          </div>
          <form id="add-bill-form" class="form-grid">
            <label class="field field-wide">
              <span>Bill Name</span>
              <input class="input-control" name="name" type="text" placeholder="e.g., Pediatric Dental Insurance" required maxlength="60">
            </label>
            <label class="field">
              <span>Due Day (1–30)</span>
              <input class="input-control" name="day" type="number" min="1" max="30" value="27" required>
            </label>
            <label class="field">
              <span>Monthly Amount ($)</span>
              <input class="input-control" name="amount" type="number" min="1" step="1" value="65" required>
            </label>
            <label class="field" style="align-self:end">
              <span><input type="checkbox" name="autopay" checked> Enrolled in Autopay</span>
            </label>
            <button class="btn-primary" type="submit">+ Add to Bill Calendar</button>
          </form>
        </section>
      </div>
    </div>
  `;

  container.querySelectorAll('[data-bill]').forEach((box) => {
    box.addEventListener('change', () => {
      const bill = state.bills.find((item) => item.id === box.getAttribute('data-bill'));
      ctx.commit(toggleBillPaid(state, bill.id), bill.paid ? `Marked ${bill.name} unpaid.` : `Marked ${bill.name} paid.`);
    });
  });

  document.getElementById('add-bill-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get('name'));
    const draft = {
      name,
      day: Number(form.get('day')),
      amount: Number(form.get('amount')),
      autopay: form.get('autopay') === 'on',
    };
    if (!name.trim() || !(draft.amount > 0)) return;
    ctx.commit(addBill(state, draft), `Added ${name.trim()} — ${fmtCurrency(draft.amount)} on day ${draft.day}.`);
  });
}
