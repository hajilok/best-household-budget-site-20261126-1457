// Overview Dashboard view — KPI strip, category health, 6-month cash flow, donut, upcoming bills & goals.
import {
  getMonthSummary,
  getCashflowSeries,
  getPaycheckCoverage,
  toggleBillPaid,
  fmtCurrency,
} from '../store.js';
import { renderCashflowChart, renderSpendingDonut } from '../charts.js';

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

export function renderKpiStrip(summary) {
  const spentPct = summary.operatingBudget > 0 ? Math.round((summary.operatingSpent / summary.operatingBudget) * 100) : 0;
  return `
    <section class="kpi-grid" aria-label="Monthly budget summary">
      <article class="kpi-card">
        <div class="kpi-label">Monthly Net Income</div>
        <div class="kpi-value">${fmtCurrency(summary.income)}</div>
        <div class="kpi-note">4 paychecks deposited</div>
      </article>
      <article class="kpi-card tone-amber">
        <div class="kpi-label">Total Outflows</div>
        <div class="kpi-value">${fmtCurrency(summary.totalOutflows)}</div>
        <div class="kpi-note">${fmtCurrency(summary.operatingSpent)} living spend · ${spentPct}% of ${fmtCurrency(summary.operatingBudget)} plan</div>
      </article>
      <article class="kpi-card tone-sage">
        <div class="kpi-label">Safe to Spend</div>
        <div class="kpi-value">${fmtCurrency(summary.safeToSpend + Math.max(0, summary.unassigned))}</div>
        <div class="kpi-note">${fmtCurrency(summary.safeToSpend)} in envelopes + ${fmtCurrency(Math.max(0, summary.unassigned))} free</div>
      </article>
      <article class="kpi-card tone-slate">
        <div class="kpi-label">Monthly Savings Rate</div>
        <div class="kpi-value">${summary.savingsRate.toFixed(1)}%</div>
        <div class="kpi-note">${fmtCurrency(summary.netSaved)} net saved this month</div>
      </article>
    </section>
  `;
}

export function renderCategoryHealthCard(summary) {
  const focusCats = summary.breakdown
    .filter((c) => c.group !== 'savings')
    .sort((a, b) => (b.status === 'over' ? 1 : 0) - (a.status === 'over' ? 1 : 0) || b.pct - a.pct)
    .slice(0, 6);

  const rows = focusCats.map((cat) => {
    const widthPct = Math.min(100, cat.pct);
    const badge = cat.remaining < 0
      ? `<span class="tag tag-over">+${fmtCurrency(Math.abs(cat.remaining))} over</span>`
      : cat.status === 'settled'
        ? '<span class="tag tag-neutral">Paid</span>'
        : cat.status === 'warn'
          ? `<span class="tag tag-warn">${fmtCurrency(cat.remaining)} left</span>`
          : `<span class="tag tag-ok">${fmtCurrency(cat.remaining)} left</span>`;
    return `
      <div class="health-row">
        <span class="health-name"><span class="cat-dot" style="background:${cat.color}"></span>${escapeHtml(cat.name)}</span>
        <span class="health-nums num">${fmtCurrency(cat.spent)} / ${fmtCurrency(cat.budget)} ${badge}</span>
        <div class="bar-track"><div class="bar-fill ${cat.status === 'ok' ? '' : cat.status}" style="width:${widthPct}%"></div></div>
      </div>
    `;
  }).join('');

  return `
    <section class="card">
      <div class="card-head">
        <h2 class="card-title">Category Budget Health</h2>
        <a class="card-link" href="#/budget">Edit all ${summary.breakdown.length} envelopes &rarr;</a>
      </div>
      <div class="health-list">${rows}</div>
    </section>
  `;
}

export function renderUpcomingBillsWidget(state) {
  const unpaid = state.bills.filter((b) => !b.paid).sort((a, b) => a.day - b.day);
  const upcoming = (unpaid.length > 0 ? unpaid : state.bills).slice(0, 3);
  const dueTotal = unpaid.reduce((s, b) => s + b.amount, 0);

  const items = upcoming.map((bill) => `
    <div class="bill-mini-item ${bill.paid ? 'is-paid' : ''}">
      <label class="bill-mini-left">
        <input class="bill-check" type="checkbox" data-toggle-bill="${bill.id}" ${bill.paid ? 'checked' : ''}>
        <span>
          <span class="bill-mini-title">${escapeHtml(bill.name)}</span>
          <span class="bill-mini-due">Due Nov ${bill.day} · ${bill.autopay ? 'Autopay' : 'Manual'}</span>
        </span>
      </label>
      <span class="num" style="font-weight:700">${fmtCurrency(bill.amount)}</span>
    </div>
  `).join('');

  return `
    <section class="card">
      <div class="card-head">
        <h2 class="card-title">Upcoming Bills</h2>
        <span class="card-meta num">${fmtCurrency(dueTotal)} remaining due</span>
      </div>
      <div class="bills-mini-list">${items}</div>
      <div style="margin-top:3px;text-align:right">
        <a class="card-link" href="#/bills">Open full bill calendar &rarr;</a>
      </div>
    </section>
  `;
}

export function renderPaycheckStrip(state) {
  const coverage = getPaycheckCoverage(state);
  const cells = coverage.windows.map((w) => {
    const range = w.startDay === w.endDay ? `Nov ${w.startDay}` : `Nov ${w.startDay}–${w.endDay}`;
    const verdict = w.short
      ? `<span class="pc-verdict short">${fmtCurrency(w.billsDue - w.amount)} short</span>`
      : `<span class="pc-verdict ok">${fmtCurrency(w.leftover)} left</span>`;
    return `
      <div class="paycheck-cell ${w.short ? 'is-short' : ''}">
        <div class="pc-top"><span>Nov ${w.day} · ${escapeHtml(w.member)}</span><span class="num">${fmtCurrency(w.amount)}</span></div>
        <div class="bar-track pc-bar"><div class="bar-fill ${w.short ? 'over' : ''}" style="width:${w.coverPct}%"></div></div>
        <div class="pc-bottom"><span>Bills ${range} · ${fmtCurrency(w.billsDue)}</span>${verdict}</div>
      </div>
    `;
  }).join('');

  const note = coverage.shortfall > 0
    ? `Nov 1 is ${fmtCurrency(coverage.shortfall)} short — checking covers it.`
    : 'Every payday covers the bills due before the next one.';

  return `
    <section class="card paycheck-strip-card" aria-label="Paycheck coverage">
      <div class="paycheck-strip">
        <div class="paycheck-strip-head">
          <h2 class="card-title">Paycheck Coverage</h2>
          <div class="paycheck-note">${note}</div>
          <a class="card-link" href="#/planner">Paycheck Tools &rarr;</a>
        </div>
        <div class="paycheck-cells">${cells}</div>
      </div>
    </section>
  `;
}

export function renderOverviewView(container, state, ctx) {
  const summary = getMonthSummary(state);
  const cashflow = getCashflowSeries(state);

  const topSlices = summary.breakdown
    .filter((c) => c.group !== 'savings' && c.spent > 0)
    .sort((a, b) => b.spent - a.spent);
  const mainSlices = topSlices.slice(0, 4).map((c) => ({ label: c.name, value: c.spent, color: c.color }));
  const otherVal = topSlices.slice(4).reduce((s, c) => s + c.spent, 0);
  if (otherVal > 0) mainSlices.push({ label: 'Other Living', value: otherVal, color: '#9c9282' });

  const donutLegend = mainSlices.map((s) => {
    const share = summary.operatingSpent > 0 ? Math.round((s.value / summary.operatingSpent) * 100) : 0;
    return `
      <div class="legend-row">
        <span class="legend-left"><span class="cat-dot" style="background:${s.color}"></span><span class="legend-name">${escapeHtml(s.label)}</span></span>
        <span class="legend-val num">${fmtCurrency(s.value)} <span style="color:#6c7974;font-weight:600">(${share}%)</span></span>
      </div>
    `;
  }).join('');

  const goalsMini = state.goals.slice(0, 2).map((g) => {
    const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
    const label = g.name.replace('6-Month ', '').replace(' Maintenance', '');
    return `
      <div class="goal-mini-box">
        <div class="goal-mini-top"><span>${escapeHtml(label)}</span><span class="num">${pct}%</span></div>
        <div class="bar-track" style="height:6px;margin-bottom:4px"><div class="bar-fill" style="width:${pct}%"></div></div>
        <div style="font-size:11px;color:#5b6863" class="num">${fmtCurrency(g.saved)} of ${fmtCurrency(g.target)}</div>
      </div>
    `;
  }).join('');

  container.innerHTML = `
    ${renderKpiStrip(summary)}
    ${renderPaycheckStrip(state)}
    <div class="overview-grid">
      <div class="stack-col">
        ${renderCategoryHealthCard(summary)}
        <section class="card">
          <div class="card-head">
            <h2 class="card-title">6-Month Cash Flow</h2>
            <div class="rule-legend" style="font-size:11.5px">
              <span><span class="cat-dot" style="display:inline-block;background:#1b4d42;margin-right:4px"></span>Income</span>
              <span><span class="cat-dot" style="display:inline-block;background:#c87a19;margin-right:4px"></span>Outflows</span>
              <span><span class="cat-dot" style="display:inline-block;background:#257a5b;margin-right:4px"></span>Saved</span>
            </div>
          </div>
          <div class="chart-wrap">${renderCashflowChart(cashflow)}</div>
        </section>
      </div>

      <div class="stack-col">
        <section class="card">
          <div class="card-head">
            <h2 class="card-title">Spending Breakdown</h2>
            <a class="card-link" href="#/transactions">View ledger &rarr;</a>
          </div>
          <div class="donut-layout">
            <div>${renderSpendingDonut(mainSlices, fmtCurrency(summary.operatingSpent))}</div>
            <div class="donut-legend">${donutLegend}</div>
          </div>
        </section>

        ${renderUpcomingBillsWidget(state)}

        <section class="card">
          <div class="card-head">
            <h2 class="card-title">Savings Reserves</h2>
            <a class="card-link" href="#/goals">All goals &amp; debt &rarr;</a>
          </div>
          <div class="goals-mini-grid">${goalsMini}</div>
        </section>
      </div>
    </div>
  `;

  container.querySelectorAll('[data-toggle-bill]').forEach((box) => {
    box.addEventListener('change', () => {
      const id = box.getAttribute('data-toggle-bill');
      const next = toggleBillPaid(state, id);
      ctx.commit(next, 'Updated bill payment status.');
    });
  });
}
