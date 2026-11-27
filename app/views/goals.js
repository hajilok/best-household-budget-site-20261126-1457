// Lazy-loaded Goals, Emergency Runway & Snowball vs Avalanche Debt Payoff Lab.
import { getMonthSummary, contributeToGoal, fmtCurrency } from '../store.js';

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

let extraDebtPayment = 250;
let activeStrategy = 'avalanche';

export function simulateDebtPayoff(debts, extraMonthly, strategy) {
  const list = debts.map((d) => ({ ...d, rem: d.balance }));
  const totalMin = list.reduce((s, d) => s + d.minPayment, 0);
  const monthlyBudget = totalMin + Math.max(0, Number(extraMonthly) || 0);
  const points = [{ month: 0, balance: Math.round(list.reduce((s, d) => s + d.rem, 0)) }];
  let totalInterest = 0;
  let months = 0;

  while (months < 120 && list.some((d) => d.rem > 0.5)) {
    months += 1;
    for (const d of list) {
      if (d.rem <= 0) continue;
      const interest = (d.rem * (d.apr / 100)) / 12;
      totalInterest += interest;
      d.rem += interest;
    }
    let available = monthlyBudget;
    for (const d of list) {
      if (d.rem <= 0) continue;
      const pay = Math.min(d.rem, d.minPayment, available);
      d.rem -= pay;
      available -= pay;
    }
    const order = list
      .filter((d) => d.rem > 0)
      .sort((a, b) => (strategy === 'avalanche' ? b.apr - a.apr : a.rem - b.rem));
    for (const d of order) {
      if (available <= 0) break;
      const extraPay = Math.min(d.rem, available);
      d.rem -= extraPay;
      available -= extraPay;
    }
    points.push({ month: months, balance: Math.round(list.reduce((s, d) => s + d.rem, 0)) });
  }
  return { months, totalInterest: Math.round(totalInterest), points };
}

export function renderDebtTrajectoryChart(acceleratedPts, baselinePts) {
  const width = 540;
  const height = 178;
  const padL = 50;
  const padR = 16;
  const padT = 14;
  const padB = 26;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const maxM = Math.max(12, acceleratedPts[acceleratedPts.length - 1].month, baselinePts[baselinePts.length - 1].month);
  const maxBal = Math.max(1000, baselinePts[0].balance) * 1.05;

  const toPath = (pts) => pts
    .map((p, idx) => {
      const x = padL + (p.month / maxM) * plotW;
      const y = padT + plotH - (p.balance / maxBal) * plotH;
      return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const yTicks = [0, 0.5, 1].map((f) => {
    const val = Math.round((maxBal * f) / 1000);
    const y = padT + plotH - f * plotH;
    return `
      <line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - padR}" y2="${y.toFixed(1)}" stroke="#e6dfd3" stroke-width="1"/>
      <text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="10.5" fill="#6c7974">$${val}k</text>
    `;
  }).join('');

  const xStep = Math.max(6, Math.ceil(maxM / 5));
  const xTicks = [];
  for (let m = 0; m <= maxM; m += xStep) {
    const x = padL + (m / maxM) * plotW;
    xTicks.push(`<text x="${x.toFixed(1)}" y="${height - 7}" text-anchor="middle" font-size="10.5" fill="#6c7974">${m}m</text>`);
  }

  return `
    <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Accelerated debt payoff vs minimum payments trajectory">
      ${yTicks}
      ${xTicks.join('')}
      <path d="${toPath(baselinePts)}" fill="none" stroke="#c87a19" stroke-width="2.4" stroke-dasharray="6 4"/>
      <path d="${toPath(acceleratedPts)}" fill="none" stroke="#1b4d42" stroke-width="3"/>
    </svg>
  `;
}

export function renderSavingsGoalsGrid(goals) {
  return goals.map((g) => {
    const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
    const remaining = Math.max(0, g.target - g.saved);
    const monthsLeft = g.monthly > 0 ? Math.ceil(remaining / g.monthly) : 0;
    return `
      <article class="goal-card">
        <div class="card-head" style="margin-bottom:5px">
          <div>
            <h3 class="card-title" style="font-size:15px">${escapeHtml(g.name)}</h3>
            <span class="card-meta">${escapeHtml(g.kind)} · Target ${escapeHtml(g.targetDate)}</span>
          </div>
          <span class="tag tag-ok num">${pct}%</span>
        </div>
        <div class="bar-track" style="height:8px;margin-bottom:6px">
          <div class="bar-fill" style="width:${pct}%"></div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;margin-bottom:8px">
          <strong class="num">${fmtCurrency(g.saved)} / ${fmtCurrency(g.target)}</strong>
          <span style="color:#5b6863" class="num">${remaining === 0 ? 'Funded!' : `${monthsLeft} mo at +${fmtCurrency(g.monthly)}/mo`}</span>
        </div>
        <div style="display:flex;gap:7px">
          <button class="btn-secondary btn-sm" type="button" data-goal-add="${g.id}" data-amt="100">+$100 Deposit</button>
          <button class="btn-secondary btn-sm" type="button" data-goal-add="${g.id}" data-amt="250">+$250 Deposit</button>
        </div>
      </article>
    `;
  }).join('');
}

export function render(container, state, ctx) {
  const summary = getMonthSummary(state);
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalDebt = state.debts.reduce((s, d) => s + d.balance, 0);

  const avalanche = simulateDebtPayoff(state.debts, extraDebtPayment, 'avalanche');
  const snowball = simulateDebtPayoff(state.debts, extraDebtPayment, 'snowball');
  const baseline = simulateDebtPayoff(state.debts, 0, activeStrategy);
  const chosen = activeStrategy === 'avalanche' ? avalanche : snowball;
  const interestSaved = Math.max(0, baseline.totalInterest - chosen.totalInterest);
  const monthsSaved = Math.max(0, baseline.months - chosen.months);

  const debtRows = state.debts.map((d) => `
    <tr>
      <td style="font-weight:700">${escapeHtml(d.name)}</td>
      <td class="num">${fmtCurrency(d.balance)}</td>
      <td class="num"><span class="tag ${d.apr >= 10 ? 'tag-over' : 'tag-neutral'}">${d.apr.toFixed(1)}%</span></td>
      <td class="num">${fmtCurrency(d.minPayment)}/mo</td>
    </tr>
  `).join('');

  container.innerHTML = `
    <section class="kpi-grid">
      <article class="kpi-card tone-sage">
        <div class="kpi-label">Emergency Runway</div>
        <div class="kpi-value">${summary.emergencyMonths.toFixed(1)} months</div>
        <div class="kpi-note">Covers ${fmtCurrency(summary.needsBudget)}/mo essentials</div>
      </article>
      <article class="kpi-card">
        <div class="kpi-label">Total Goal Reserves</div>
        <div class="kpi-value">${fmtCurrency(totalSaved)}</div>
        <div class="kpi-note">Across ${state.goals.length} dedicated funds</div>
      </article>
      <article class="kpi-card tone-amber">
        <div class="kpi-label">Remaining Household Debt</div>
        <div class="kpi-value">${fmtCurrency(totalDebt)}</div>
        <div class="kpi-note">${state.debts.length} active balances</div>
      </article>
      <article class="kpi-card tone-slate">
        <div class="kpi-label">Payoff Advantage</div>
        <div class="kpi-value">${monthsSaved} mo faster</div>
        <div class="kpi-note">Saves ${fmtCurrency(interestSaved)} interest at +${fmtCurrency(extraDebtPayment)}/mo</div>
      </article>
    </section>

    <div class="goals-grid">${renderSavingsGoalsGrid(state.goals)}</div>

    <section class="card">
      <div class="card-head">
        <h2 class="card-title">Debt Payoff Simulator — Minimums vs. Accelerated</h2>
        <div style="display:flex;gap:6px">
          <button class="${activeStrategy === 'avalanche' ? 'btn-primary' : 'btn-secondary'} btn-sm" type="button" data-strat="avalanche">Avalanche (${avalanche.months}m · ${fmtCurrency(avalanche.totalInterest)} int)</button>
          <button class="${activeStrategy === 'snowball' ? 'btn-primary' : 'btn-secondary'} btn-sm" type="button" data-strat="snowball">Snowball (${snowball.months}m · ${fmtCurrency(snowball.totalInterest)} int)</button>
        </div>
      </div>
      <div class="debt-layout">
        <div>
          <div class="slider-row" style="margin-bottom:8px">
            <div class="slider-head">
              <label for="debt-extra-slider">Extra Monthly Debt Payment</label>
              <span class="num" style="color:#1b4d42">+${fmtCurrency(extraDebtPayment)} / mo</span>
            </div>
            <input id="debt-extra-slider" type="range" min="0" max="800" step="25" value="${extraDebtPayment}">
          </div>
          <div class="data-table-wrap">
            <table class="data-table">
              <thead><tr><th>Account</th><th class="num">Balance</th><th class="num">APR</th><th class="num">Min</th></tr></thead>
              <tbody>${debtRows}</tbody>
            </table>
          </div>
        </div>
        <div class="chart-wrap">
          <div class="rule-legend" style="font-size:11.5px;margin-bottom:4px">
            <span><span class="cat-dot" style="display:inline-block;background:#1b4d42;margin-right:4px"></span>Accelerated (${chosen.months} mo)</span>
            <span><span class="cat-dot" style="display:inline-block;background:#c87a19;margin-right:4px"></span>Minimums only (${baseline.months} mo)</span>
          </div>
          ${renderDebtTrajectoryChart(chosen.points, baseline.points)}
        </div>
      </div>
    </section>
  `;

  container.querySelectorAll('[data-goal-add]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-goal-add');
      const amt = Number(btn.getAttribute('data-amt'));
      ctx.commit(contributeToGoal(state, id, amt), `Deposited ${fmtCurrency(amt)} toward savings goal.`);
    });
  });

  container.querySelectorAll('[data-strat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeStrategy = btn.getAttribute('data-strat');
      render(container, state, ctx);
    });
  });

  document.getElementById('debt-extra-slider').addEventListener('input', (ev) => {
    extraDebtPayment = Number(ev.target.value);
    render(container, state, ctx);
  });
}
