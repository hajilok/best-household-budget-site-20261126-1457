// Overview dashboard: KPI cards, paycheck coverage, category health,
// six-month cash flow, spending donut, upcoming bills and reserves.

import { buildMonthFacts, fmtCurrency, monthShort, toggleBillPaid } from '../store.js';
import { renderCashflowChart, renderSpendingDonut } from '../charts.js';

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

function coverageCell(pay) {
  const verdict = pay.short > 0
    ? `<span class="pc-verdict short">${fmtCurrency(pay.short)} short</span>`
    : `<span class="pc-verdict ok">${fmtCurrency(pay.left)} left</span>`;
  return `
    <article class="paycheck-cell${pay.short > 0 ? ' is-short' : ''}">
      <div class="pc-top">
        <span>${escapeHtml(pay.label)}</span>
        <strong class="num">${fmtCurrency(pay.amount)}</strong>
      </div>
      <div class="pc-bar">
        <div class="bar-fill${pay.short > 0 ? ' over' : ''}" style="width:${pay.coveredPct.toFixed(1)}%"></div>
      </div>
      <div class="pc-bottom">
        <span>${escapeHtml(pay.windowLabel)} · ${fmtCurrency(pay.billsDue)}</span>
        ${verdict}
      </div>
    </article>
  `;
}

function healthRow(env) {
  const pct = env.budget > 0 ? Math.min(100, (env.actual / env.budget) * 100) : 0;
  let status;
  if (env.actual > env.budget) {
    status = `<span class="tag tag-over">+${fmtCurrency(env.actual - env.budget)} over</span>`;
  } else if (env.actual >= env.budget) {
    status = '<span class="tag tag-neutral">Paid</span>';
  } else {
    status = `<span class="tag tag-ok">${fmtCurrency(env.remaining)} left</span>`;
  }
  return `
    <div class="health-row">
      <div class="health-name">
        <span class="cat-dot" style="background:${env.color}"></span>${escapeHtml(env.name)}
      </div>
      <div class="health-nums">
        <span class="num">${fmtCurrency(env.actual)} / ${fmtCurrency(env.budget)}</span>
        ${status}
      </div>
      <div class="bar-track">
        <div class="bar-fill${env.actual > env.budget ? ' over' : ''}" style="width:${pct.toFixed(1)}%;background:${env.color}"></div>
      </div>
    </div>
  `;
}

function upcomingBillRow(bill, month) {
  const channel = bill.autopay ? 'Autopay' : 'Manual';
  return `
    <label class="bill-mini-item">
      <input type="checkbox" class="bill-check" data-bill="${bill.id}">
      <span>
        <span class="bill-mini-title">${escapeHtml(bill.name)}</span>
        <span class="bill-mini-due">Due ${monthShort(month)} ${bill.day} · ${channel}</span>
      </span>
      <strong class="num">${fmtCurrency(bill.amount)}</strong>
    </label>
  `;
}

const RESERVE_SHORT_NAMES = {
  '6-Month Emergency Fund': 'Emergency Fund',
  'Roof & Home Maintenance': 'Roof & Home',
};

function reserveBox(goal) {
  const pct = goal.target > 0 ? Math.round((goal.saved / goal.target) * 100) : 0;
  const shortName = RESERVE_SHORT_NAMES[goal.name] || goal.name;
  return `
    <div class="goal-mini-box">
      <div class="goal-mini-top">
        <span>${escapeHtml(shortName)}</span>
        <strong class="num">${pct}%</strong>
      </div>
      <div class="bar-track">
        <div class="bar-fill" style="width:${pct}%;background:#257a5b"></div>
      </div>
      <span class="bill-mini-due">${fmtCurrency(goal.saved)} of ${fmtCurrency(goal.target)}</span>
    </div>
  `;
}

export function render(container, state, ctx) {
  const facts = buildMonthFacts(state);
  const livingPct = Math.round((facts.livingSpent / facts.livingPlanned) * 100);

  container.innerHTML = `
    <section class="kpi-grid">
      ${kpiCard('Monthly Net Income', fmtCurrency(facts.income), `${facts.paydays.length} paychecks deposited`, 'tone-sage')}
      ${kpiCard('Total Outflows', fmtCurrency(facts.totalOutflows), `${fmtCurrency(facts.livingSpent)} living spend · ${livingPct}% of ${fmtCurrency(facts.livingPlanned)} plan`, 'tone-amber')}
      ${kpiCard('Safe to Spend', fmtCurrency(facts.safeToSpend), `${fmtCurrency(facts.envelopeNetLeft)} in envelopes + ${fmtCurrency(facts.unassigned)} free`, 'tone-sage')}
      ${kpiCard('Monthly Savings Rate', `${facts.savingsRate.toFixed(1)}%`, `${fmtCurrency(facts.netSaved)} net saved this month`, 'tone-slate')}
    </section>

    <section class="card paycheck-strip-card">
      <div class="paycheck-strip">
        <div class="paycheck-strip-head">
          <h2 class="card-title">Paycheck Coverage</h2>
          <p class="paycheck-note">${escapeHtml(facts.coverageHeadline)}</p>
          <a class="card-link" href="#/planner">Paycheck Tools →</a>
        </div>
        <div class="paycheck-cells">
          ${facts.paydays.map(coverageCell).join('')}
        </div>
      </div>
    </section>

    <div class="overview-grid">
      <div class="stack-col">
        <section class="card">
          <div class="card-head">
            <h2 class="card-title">Category Budget Health</h2>
            <a class="card-link" href="#/budget">Edit all ${facts.envelopes.length} envelopes →</a>
          </div>
          <div class="health-list">
            ${facts.healthRows.map(healthRow).join('')}
          </div>
        </section>

        <section class="card">
          <div class="card-head">
            <h2 class="card-title">6-Month Cash Flow</h2>
            <span class="card-meta" style="display:flex;gap:12px">
              <span style="display:inline-flex;align-items:center;gap:5px"><span class="cat-dot" style="background:#1b4d42"></span>Income</span>
              <span style="display:inline-flex;align-items:center;gap:5px"><span class="cat-dot" style="background:#c87a19"></span>Outflows</span>
              <span style="display:inline-flex;align-items:center;gap:5px"><span class="cat-dot" style="background:#257a5b"></span>Saved</span>
            </span>
          </div>
          <div class="chart-wrap">${renderCashflowChart(facts.cashflowSeries)}</div>
        </section>
      </div>

      <div class="stack-col">
        <section class="card">
          <div class="card-head">
            <h2 class="card-title">Spending Breakdown</h2>
            <a class="card-link" href="#/transactions">View ledger →</a>
          </div>
          <div class="donut-layout">
            <div class="chart-wrap">${renderSpendingDonut(facts.donutSlices, fmtCurrency(facts.livingSpent))}</div>
            <ul class="donut-legend">
              ${facts.donutLegend.map((slice) => `
                <li class="legend-row">
                  <span class="legend-name"><span class="cat-dot" style="background:${slice.color}"></span>${escapeHtml(slice.name)}</span>
                  <span class="legend-val num">${fmtCurrency(slice.value)} (${slice.pct}%)</span>
                </li>
              `).join('')}
            </ul>
          </div>
        </section>

        <section class="card">
          <div class="card-head">
            <h2 class="card-title">Upcoming Bills</h2>
            <span class="card-meta">${fmtCurrency(facts.billTotals.remaining)} remaining due</span>
          </div>
          <div class="bills-mini-list">
            ${facts.unpaidBills.map((bill) => upcomingBillRow(bill, state.activeMonth)).join('')}
          </div>
          <a class="card-link" href="#/bills">Open full bill calendar →</a>
        </section>

        <section class="card">
          <div class="card-head">
            <h2 class="card-title">Savings Reserves</h2>
            <a class="card-link" href="#/goals">All goals &amp; debt →</a>
          </div>
          <div class="goals-mini-grid">
            ${state.goals.slice().sort((a, b) => b.saved - a.saved).slice(0, 2).map(reserveBox).join('')}
          </div>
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
}
