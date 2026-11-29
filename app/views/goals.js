// Goals & Debt Payoff Lab: the emergency runway gauge, sinking-fund cards
// with deposits, and a Snowball vs. Avalanche simulator that projects both
// payoff paths month by month and draws their balance curves.

import { buildMonthFacts, fmtCurrency, depositToGoal } from '../store.js';

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));
}

/**
 * Project a payoff plan. Minimums go to every live debt each month, then the
 * extra payment (plus any minimum freed by a cleared debt) attacks the next
 * target: smallest balance first (snowball) or highest APR first (avalanche).
 */
export function simulatePayoff(debts, extraPerMonth, strategy) {
  const ordered = debts.slice().sort((a, b) => (
    strategy === 'avalanche'
      ? (b.apr - a.apr) || (a.balance - b.balance)
      : (a.balance - b.balance) || (b.apr - a.apr)
  ));
  const live = ordered.map((debt) => ({ ...debt }));
  const minimums = live.reduce((sum, debt) => sum + debt.minPayment, 0);
  const monthlyPool = minimums + Math.max(0, extraPerMonth);

  const payoffMonth = new Map();
  const series = [live.reduce((sum, debt) => sum + debt.balance, 0)];
  let interestPaid = 0;
  let month = 0;

  while (live.some((debt) => debt.balance > 0.005) && month < 600) {
    month += 1;
    for (const debt of live) {
      if (debt.balance <= 0) continue;
      const interest = (debt.balance * debt.apr) / 100 / 12;
      debt.balance += interest;
      interestPaid += interest;
    }
    let pool = monthlyPool;
    for (const debt of live) {
      if (debt.balance <= 0) continue;
      const due = Math.min(debt.minPayment, debt.balance);
      debt.balance -= due;
      pool -= due;
    }
    for (const debt of ordered) {
      const target = live.find((item) => item.id === debt.id);
      if (!target || target.balance <= 0 || pool <= 0) continue;
      const extra = Math.min(pool, target.balance);
      target.balance -= extra;
      pool -= extra;
      if (target.balance <= 0.005) payoffMonth.set(debt.id, month);
    }
    for (const debt of live) {
      if (debt.balance <= 0.005 && !payoffMonth.has(debt.id)) payoffMonth.set(debt.id, month);
    }
    series.push(Math.max(0, live.reduce((sum, debt) => sum + debt.balance, 0)));
  }

  return {
    strategy,
    months: month,
    interest: Math.round(interestPaid),
    totalPaid: Math.round(series[0] + interestPaid),
    order: ordered.map((debt) => ({ ...debt, payoffMonth: payoffMonth.get(debt.id) || month })),
    series,
  };
}

/** Two payoff curves on one SVG: snowball teal, avalanche amber. */
function payoffCurves(snowball, avalanche) {
  const width = 560;
  const height = 190;
  const padL = 52;
  const padR = 16;
  const padT = 14;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const months = Math.max(snowball.series.length, avalanche.series.length) - 1;
  const peak = Math.max(snowball.series[0], avalanche.series[0], 1);

  const lineFor = (series, color) => {
    const points = series.map((balance, i) => {
      const x = padL + (i / Math.max(1, months)) * plotW;
      const y = padT + plotH - (balance / peak) * plotH;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
    return `<polyline points="${points}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round"/>`;
  };

  const gridVals = [0, 0.5, 1].map((frac) => {
    const value = Math.round(peak * frac);
    const y = padT + plotH - frac * plotH;
    return `
      <line x1="${padL}" y1="${y.toFixed(1)}" x2="${width - padR}" y2="${y.toFixed(1)}" stroke="#e6dfd3" stroke-width="1"/>
      <text x="${padL - 7}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="10.5" fill="#6c7974">${fmtCurrency(value)}</text>
    `;
  }).join('');

  const xLabels = [0, Math.round(months / 2), months].map((m) => {
    const x = padL + (m / Math.max(1, months)) * plotW;
    return `<text x="${x.toFixed(1)}" y="${height - 9}" text-anchor="middle" font-size="11" fill="#5b6863">Mo ${m}</text>`;
  }).join('');

  return `
    <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Debt balance curves for snowball and avalanche payoff plans">
      ${gridVals}
      ${lineFor(snowball.series, '#1b4d42')}
      ${lineFor(avalanche.series, '#c87a19')}
      ${xLabels}
    </svg>
  `;
}

function goalCard(goal) {
  const pct = goal.target > 0 ? Math.round((goal.saved / goal.target) * 100) : 0;
  const remaining = Math.max(0, goal.target - goal.saved);
  const monthsLeft = goal.monthly > 0 ? Math.ceil(remaining / goal.monthly) : 0;
  return `
    <section class="card goal-card">
      <div class="card-head">
        <h2 class="card-title">${escapeHtml(goal.name)}</h2>
        <span class="tag tag-neutral">${escapeHtml(goal.kind)}</span>
      </div>
      <div class="goal-mini-top">
        <span class="num" style="font-size:15px;font-weight:700">${fmtCurrency(goal.saved)} of ${fmtCurrency(goal.target)}</span>
        <strong class="num" style="color:#257a5b">${pct}%</strong>
      </div>
      <div class="bar-track" style="margin:8px 0">
        <div class="bar-fill" style="width:${pct}%;background:#257a5b"></div>
      </div>
      <p style="margin:0 0 12px;font-size:12.5px;color:#4e5c57">
        ${fmtCurrency(goal.monthly)} / mo · ${remaining > 0 ? `${fmtCurrency(remaining)} to go · about ${monthsLeft} more month${monthsLeft === 1 ? '' : 's'}` : 'Fully funded'} · target ${escapeHtml(goal.targetDate)}
      </p>
      <button class="btn-secondary btn-sm" type="button" data-deposit-goal="${goal.id}" data-deposit-amount="${goal.monthly}" ${remaining <= 0 ? 'disabled' : ''}>Deposit ${fmtCurrency(goal.monthly)}</button>
    </section>
  `;
}

function payoffOrderList(plan, accent) {
  return `
    <div class="bill-mini-item" style="align-items:flex-start">
      <div>
        <span class="bill-mini-title">${plan.strategy === 'snowball' ? 'Snowball order' : 'Avalanche order'}</span>
        ${plan.order.map((debt, i) => `
          <span class="bill-mini-due">${i + 1}. ${escapeHtml(debt.name)} — ${fmtCurrency(debt.balance)} at ${debt.apr.toFixed(1)}% APR · clear by month ${debt.payoffMonth}</span>
        `).join('')}
      </div>
      <span class="tag ${accent} num">${plan.months} mo</span>
    </div>
  `;
}

// The simulator's knobs live outside render so slider input keeps its place.
const lab = { strategy: 'snowball', extra: 200 };

export function render(container, state, ctx) {
  const facts = buildMonthFacts(state);
  const emergency = facts.emergencyGoal;
  const emergencyPct = emergency.target > 0 ? Math.round((emergency.saved / emergency.target) * 100) : 0;
  const totalDebt = state.debts.reduce((sum, debt) => sum + debt.balance, 0);
  const totalMinimums = state.debts.reduce((sum, debt) => sum + debt.minPayment, 0);

  const snowball = simulatePayoff(state.debts, lab.extra, 'snowball');
  const avalanche = simulatePayoff(state.debts, lab.extra, 'avalanche');
  const shown = lab.strategy === 'snowball' ? snowball : avalanche;
  const savedVsOther = Math.abs(snowball.interest - avalanche.interest);
  const cheaper = snowball.interest <= avalanche.interest ? 'Snowball' : 'Avalanche';

  container.innerHTML = `
    <div class="overview-grid">
      <section class="card">
        <div class="card-head">
          <h2 class="card-title">Emergency Runway</h2>
          <span class="tag tag-ok">${emergencyPct}% of 6-month target</span>
        </div>
        <p style="margin:0;font-size:13px;color:#4e5c57">
          <strong style="font-size:26px;color:#1a2421">${facts.runwayMonths.toFixed(1)} mo</strong>
          &nbsp;of essential spending covered by the ${fmtCurrency(emergency.saved)} liquid reserve.
        </p>
        <div class="bar-track" style="margin:12px 0 6px">
          <div class="bar-fill" style="width:${emergencyPct}%;background:#257a5b"></div>
        </div>
        <p style="margin:0;font-size:12.5px;color:#4e5c57">
          ${fmtCurrency(emergency.saved)} saved of ${fmtCurrency(emergency.target)} · ${fmtCurrency(emergency.monthly)} / mo · fully funded ${escapeHtml(emergency.targetDate)} at this pace.
        </p>
      </section>

      <section class="card">
        <div class="card-head">
          <h2 class="card-title">Debt Snapshot</h2>
          <span class="card-meta num">${fmtCurrency(totalMinimums)} / mo minimums</span>
        </div>
        <p style="margin:0;font-size:13px;color:#4e5c57">
          <strong style="font-size:26px;color:#1a2421">${fmtCurrency(totalDebt)}</strong>
          &nbsp;across ${state.debts.length} balances. Every minimum is already inside the budget envelopes; the simulator below adds an extra monthly payment on top.
        </p>
        <p style="margin:10px 0 0;font-size:12.5px;color:#4e5c57">
          Highest APR first saves the most interest; smallest balance first clears a debt soonest and keeps momentum. Run both and compare.
        </p>
      </section>
    </div>

    <div class="goals-grid" style="margin-top:14px">
      ${state.goals.map(goalCard).join('')}
    </div>

    <section class="card" style="margin-top:14px">
      <div class="card-head">
        <h2 class="card-title">Debt Payoff Lab — Snowball vs. Avalanche</h2>
        <span class="card-meta">${cheaper} saves ${fmtCurrency(savedVsOther)} in interest at ${fmtCurrency(lab.extra)} / mo extra</span>
      </div>

      <div class="filter-bar">
        <button id="btn-strategy-snowball" class="btn-secondary" type="button" aria-pressed="${lab.strategy === 'snowball'}" ${lab.strategy === 'snowball' ? 'style="background:#d8ece3;border-color:#173b34"' : ''}>Snowball · smallest first</button>
        <button id="btn-strategy-avalanche" class="btn-secondary" type="button" aria-pressed="${lab.strategy === 'avalanche'}" ${lab.strategy === 'avalanche' ? 'style="background:#d8ece3;border-color:#173b34"' : ''}>Avalanche · highest APR first</button>
        <label class="field" style="flex:1;min-width:220px">
          <span>Extra payment: <strong class="num">${fmtCurrency(lab.extra)} / mo</strong></span>
          <input id="lab-extra" type="range" min="0" max="500" step="25" value="${lab.extra}">
        </label>
      </div>

      <div class="debt-layout">
        <div>
          <div class="chart-wrap">${payoffCurves(snowball, avalanche)}</div>
          <p style="margin:8px 0 0;font-size:12.5px;color:#4e5c57;display:flex;flex-wrap:wrap;gap:4px 16px">
            <span style="display:inline-flex;align-items:center;gap:6px"><span class="cat-dot" style="background:#1b4d42"></span>Snowball · ${snowball.months} mo · ${fmtCurrency(snowball.interest)} interest</span>
            <span style="display:inline-flex;align-items:center;gap:6px"><span class="cat-dot" style="background:#c87a19"></span>Avalanche · ${avalanche.months} mo · ${fmtCurrency(avalanche.interest)} interest</span>
          </p>
        </div>
        <div class="health-list">
          ${payoffOrderList(snowball, 'tag-ok')}
          ${payoffOrderList(avalanche, 'tag-warn')}
          <div class="bill-mini-item">
            <div>
              <span class="bill-mini-title">Showing: ${shown.strategy === 'snowball' ? 'Snowball' : 'Avalanche'}</span>
              <span class="bill-mini-due">Debt-free in ${shown.months} months · ${fmtCurrency(shown.interest)} total interest · ${fmtCurrency(shown.totalPaid)} paid overall</span>
            </div>
            <strong class="num" style="color:#1b4d42">${shown.months} mo</strong>
          </div>
        </div>
      </div>
    </section>
  `;

  container.querySelectorAll('[data-deposit-goal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-deposit-goal');
      const amount = Number(btn.getAttribute('data-deposit-amount'));
      const goal = state.goals.find((item) => item.id === id);
      ctx.commit(depositToGoal(state, id, amount), `Deposited ${fmtCurrency(amount)} to ${goal.name}.`);
    });
  });

  document.getElementById('btn-strategy-snowball').addEventListener('click', () => {
    lab.strategy = 'snowball';
    render(container, state, ctx);
  });
  document.getElementById('btn-strategy-avalanche').addEventListener('click', () => {
    lab.strategy = 'avalanche';
    render(container, state, ctx);
  });
  document.getElementById('lab-extra').addEventListener('input', (event) => {
    lab.extra = Number(event.target.value);
    render(container, state, ctx);
  });
}
