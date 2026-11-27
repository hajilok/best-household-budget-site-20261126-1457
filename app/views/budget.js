// Lazy-loaded Budget Plan & Envelopes page: 50/30/20 bar, zero-based editor, rollover toggles & rebalancing.
import {
  getMonthSummary,
  updateEnvelopeLimit,
  toggleEnvelopeRollover,
  addEnvelopeCategory,
  rebalanceOverages,
  fmtCurrency,
} from '../store.js';

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

export function renderRule503020Panel(summary) {
  const inc = summary.income || 1;
  const needsPct = Math.round((summary.needsBudget / inc) * 100);
  const wantsPct = Math.round((summary.wantsBudget / inc) * 100);
  const savPct = Math.round((summary.savingsBudget / inc) * 100);
  const freePct = Math.max(0, 100 - needsPct - wantsPct - savPct);

  const overList = summary.breakdown.filter((c) => c.status === 'over');
  const adviceText = overList.length > 0
    ? `${overList[0].name} is ${fmtCurrency(Math.abs(overList[0].remaining))} over its cap. Cover it directly from unassigned cash.`
    : 'Every active budget envelope is within its monthly cap.';

  return `
    <div class="rule-banner">
      <section class="card">
        <div class="card-head">
          <h2 class="card-title">Zero-Based &amp; 50 / 30 / 20 Balance</h2>
          <span class="card-meta num">Income ${fmtCurrency(summary.income)} · Planned ${fmtCurrency(summary.totalBudgeted)}</span>
        </div>
        <div class="segmented-bar" aria-label="Budget allocation ratios">
          <div class="seg-needs" style="width:${needsPct}%"></div>
          <div class="seg-wants" style="width:${wantsPct}%"></div>
          <div class="seg-savings" style="width:${savPct}%"></div>
          <div class="seg-unassigned" style="width:${freePct}%"></div>
        </div>
        <div class="rule-legend">
          <span><span class="cat-dot" style="display:inline-block;background:#1b4d42;margin-right:4px"></span>Needs: <strong>${needsPct}%</strong> (${fmtCurrency(summary.needsBudget)})</span>
          <span><span class="cat-dot" style="display:inline-block;background:#c87a19;margin-right:4px"></span>Wants: <strong>${wantsPct}%</strong> (${fmtCurrency(summary.wantsBudget)})</span>
          <span><span class="cat-dot" style="display:inline-block;background:#257a5b;margin-right:4px"></span>Savings &amp; Debt: <strong>${savPct}%</strong> (${fmtCurrency(summary.savingsBudget)})</span>
        </div>
      </section>

      <section class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:10px">
        <div>
          <div class="card-head" style="margin-bottom:5px">
            <h2 class="card-title">Envelope Health Check</h2>
            <span class="tag ${overList.length > 0 ? 'tag-over' : 'tag-ok'}">${overList.length > 0 ? `${overList.length} over cap` : 'Balanced'}</span>
          </div>
          <p style="margin:0;font-size:13px;color:#4e5c57">${escapeHtml(adviceText)}</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button id="btn-rebalance" class="btn-primary btn-sm" type="button" ${overList.length === 0 || summary.unassigned <= 0 ? 'disabled' : ''}>Cover Overages from Unassigned</button>
          <a class="btn-secondary btn-sm" href="#/planner" style="text-decoration:none">Paycheck Splitter</a>
        </div>
      </section>
    </div>
  `;
}

export function renderEnvelopeGroup(title, groupKey, items) {
  const groupBudget = items.reduce((s, i) => s + i.budget, 0);
  const groupSpent = items.reduce((s, i) => s + i.spent, 0);

  const rows = items.map((cat) => {
    const pct = Math.min(100, cat.pct);
    const statusTag = cat.remaining < 0
      ? `<span class="tag tag-over">-${fmtCurrency(Math.abs(cat.remaining))}</span>`
      : cat.status === 'settled'
        ? '<span class="tag tag-neutral">Paid</span>'
        : `<span class="tag ${cat.status === 'warn' ? 'tag-warn' : 'tag-ok'}">${fmtCurrency(cat.remaining)}</span>`;
    return `
      <tr>
        <td>
          <div class="health-name"><span class="cat-dot" style="background:${cat.color}"></span>${escapeHtml(cat.name)}</div>
          <div class="bar-track" style="height:6px;margin-top:6px;max-width:210px">
            <div class="bar-fill ${cat.status === 'ok' ? '' : cat.status}" style="width:${pct}%"></div>
          </div>
        </td>
        <td class="num">
          <div class="limit-editor">
            <button class="step-btn" type="button" data-step="-25" data-id="${cat.id}" aria-label="Decrease ${escapeHtml(cat.name)} budget">&minus;</button>
            <input class="limit-input" type="number" min="0" step="10" value="${cat.budget}" data-limit-id="${cat.id}" aria-label="${escapeHtml(cat.name)} monthly limit">
            <button class="step-btn" type="button" data-step="25" data-id="${cat.id}" aria-label="Increase ${escapeHtml(cat.name)} budget">+</button>
          </div>
        </td>
        <td class="num" style="font-weight:700">${fmtCurrency(cat.spent)}</td>
        <td class="num">${statusTag}</td>
        <td class="num">
          <button class="btn-ghost btn-sm" type="button" data-rollover-id="${cat.id}">${cat.rollover ? 'Rollover On' : 'Monthly Reset'}</button>
        </td>
      </tr>
    `;
  }).join('');

  return `
    <section class="card" data-group="${groupKey}">
      <div class="card-head">
        <h2 class="card-title">${escapeHtml(title)}</h2>
        <span class="card-meta num">${fmtCurrency(groupSpent)} spent of ${fmtCurrency(groupBudget)} planned</span>
      </div>
      <div class="data-table-wrap">
        <table class="envelope-table">
          <thead>
            <tr>
              <th>Category Envelope</th>
              <th class="num">Monthly Cap</th>
              <th class="num">Actual</th>
              <th class="num">Remaining</th>
              <th class="num">Rollover</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </section>
  `;
}

export function render(container, state, ctx) {
  const summary = getMonthSummary(state);
  const needs = summary.breakdown.filter((c) => c.group === 'needs');
  const wants = summary.breakdown.filter((c) => c.group === 'wants');
  const savings = summary.breakdown.filter((c) => c.group === 'savings');

  container.innerHTML = `
    ${renderRule503020Panel(summary)}
    <div class="envelope-groups">
      ${renderEnvelopeGroup('Fixed & Essential Needs', 'needs', needs)}
      ${renderEnvelopeGroup('Flexible Wants & Lifestyle', 'wants', wants)}
      ${renderEnvelopeGroup('Savings Reserves & Debt Reduction', 'savings', savings)}

      <section class="card">
        <div class="card-head">
          <h2 class="card-title">Add New Budget Envelope</h2>
          <span class="card-meta">Custom categories update all charts immediately</span>
        </div>
        <form id="add-envelope-form" class="filter-bar" style="margin-bottom:0">
          <input class="input-control grow" name="name" type="text" placeholder="e.g., Pet Care & Vet Reserve" required maxlength="40">
          <select class="select-control" name="group">
            <option value="needs">Needs</option>
            <option value="wants" selected>Wants</option>
            <option value="savings">Savings &amp; Debt</option>
          </select>
          <input class="input-control" name="budget" type="number" min="10" step="10" placeholder="Monthly $" required style="width:120px">
          <label style="display:flex;align-items:center;gap:5px;font-size:12.5px;font-weight:700">
            <input type="checkbox" name="rollover" checked> Rollover
          </label>
          <button class="btn-primary" type="submit">+ Add Envelope</button>
        </form>
      </section>
    </div>
  `;

  const rebalanceBtn = document.getElementById('btn-rebalance');
  if (rebalanceBtn) {
    rebalanceBtn.addEventListener('click', () => {
      ctx.commit(rebalanceOverages(state), 'Covered envelope overages from unassigned funds.');
    });
  }

  container.querySelectorAll('[data-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      const delta = Number(btn.getAttribute('data-step'));
      const current = state.envelopes.find((e) => e.id === id);
      if (!current) return;
      ctx.commit(updateEnvelopeLimit(state, id, current.budget + delta));
    });
  });

  container.querySelectorAll('[data-limit-id]').forEach((input) => {
    input.addEventListener('change', () => {
      const id = input.getAttribute('data-limit-id');
      ctx.commit(updateEnvelopeLimit(state, id, Number(input.value)), 'Updated monthly envelope cap.');
    });
  });

  container.querySelectorAll('[data-rollover-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-rollover-id');
      ctx.commit(toggleEnvelopeRollover(state, id));
    });
  });

  document.getElementById('add-envelope-form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const fd = new FormData(ev.currentTarget);
    const next = addEnvelopeCategory(state, {
      name: String(fd.get('name')),
      group: String(fd.get('group')),
      budget: Number(fd.get('budget')),
      rollover: fd.get('rollover') === 'on',
    });
    ctx.commit(next, `Added ${String(fd.get('name'))} envelope.`);
  });
}
