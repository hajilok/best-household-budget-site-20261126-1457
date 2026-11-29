// Budget Plan: zero-based 50/30/20 balance, over-cap health check, the three
// envelope groups with inline cap steppers and rollover toggles, and the
// add-envelope form. Every edit commits through the shell context, so the
// Overview, donut and cash flow update with it.

import {
  buildMonthFacts,
  fmtCurrency,
  setEnvelopeCap,
  nudgeEnvelopeCap,
  toggleEnvelopeRollover,
  addEnvelope,
  coverOveragesFromUnassigned,
} from '../store.js';

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));
}

function remainingCell(env) {
  if (env.actual > env.budget) {
    return `<td class="num" style="color:#be3f32;font-weight:700">-${fmtCurrency(env.remaining * -1)}</td>`;
  }
  if (env.actual >= env.budget) {
    return '<td><span class="tag tag-neutral">Paid</span></td>';
  }
  return `<td class="num"><span class="tag tag-ok">${fmtCurrency(env.remaining)}</span></td>`;
}

function envelopeRow(env) {
  return `
    <tr>
      <td>
        <span class="health-name" style="font-weight:700">
          <span class="cat-dot" style="background:${env.color}"></span>${escapeHtml(env.name)}
        </span>
      </td>
      <td>
        <span class="limit-editor">
          <button class="step-btn" type="button" data-step-env="${env.id}" data-step="-10" aria-label="Decrease ${escapeHtml(env.name)} cap">−</button>
          <input class="limit-input num" type="number" min="0" step="10" value="${env.budget}" data-cap-env="${env.id}" aria-label="${escapeHtml(env.name)} monthly cap">
          <button class="step-btn" type="button" data-step-env="${env.id}" data-step="10" aria-label="Increase ${escapeHtml(env.name)} cap">+</button>
        </span>
      </td>
      <td class="num" style="font-weight:700">${fmtCurrency(env.actual)}</td>
      ${remainingCell(env)}
      <td>
        <button class="rollover-pill ${env.rollover ? 'is-on' : 'is-off'}" type="button" data-rollover-env="${env.id}">${env.rollover ? 'On' : 'Off'}</button>
      </td>
    </tr>
  `;
}

function envelopeGroupCard(title, groupEnvs, totals) {
  return `
    <section class="card">
      <div class="card-head">
        <h2 class="card-title">${title}</h2>
        <span class="card-meta num">${fmtCurrency(totals.spent)} spent of ${fmtCurrency(totals.planned)} planned</span>
      </div>
      <div class="data-table-wrap">
        <table class="data-table envelope-table">
          <thead>
            <tr>
              <th>Category Envelope</th>
              <th>Monthly Cap</th>
              <th class="num">Actual</th>
              <th>Remaining</th>
              <th>Rollover</th>
            </tr>
          </thead>
          <tbody>
            ${groupEnvs.map(envelopeRow).join('')}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

export function render(container, state, ctx) {
  const facts = buildMonthFacts(state);
  const byGroup = (group) => facts.envelopes.filter((env) => env.group === group);
  const needs = byGroup('needs');
  const wants = byGroup('wants');
  const savings = byGroup('savings');

  const needsShare = Math.round((facts.groupTotals.needs.planned / facts.income) * 100);
  const wantsShare = Math.round((facts.groupTotals.wants.planned / facts.income) * 100);
  const savingsShare = Math.round((facts.groupTotals.savings.planned / facts.income) * 100);
  const freeShare = Math.max(0, 100 - needsShare - wantsShare - savingsShare);

  const overage = facts.overages[0];
  const healthBody = facts.overages.length === 0
    ? '<p style="margin:0;font-size:13px;color:#4e5c57">Every envelope is inside its cap this month. Unassigned cash stays free for whatever comes next.</p>'
    : `<p style="margin:0;font-size:13px;color:#4e5c57">${escapeHtml(overage.envelope.name)} is ${fmtCurrency(overage.over)} over its cap. Cover it directly from unassigned cash.</p>`;

  container.innerHTML = `
    <div class="overview-grid">
      <section class="card">
        <div class="card-head">
          <h2 class="card-title">Zero-Based &amp; 50 / 30 / 20 Balance</h2>
          <span class="card-meta num">Income ${fmtCurrency(facts.income)} · Planned ${fmtCurrency(facts.plannedTotal)}</span>
        </div>
        <div class="segmented-bar" role="img" aria-label="Needs ${needsShare} percent, wants ${wantsShare} percent, savings and debt ${savingsShare} percent">
          <span class="seg-needs" style="width:${(facts.groupTotals.needs.planned / facts.income) * 100}%"></span>
          <span class="seg-wants" style="width:${(facts.groupTotals.wants.planned / facts.income) * 100}%"></span>
          <span class="seg-savings" style="width:${(facts.groupTotals.savings.planned / facts.income) * 100}%"></span>
          <span class="seg-unassigned" style="width:${Math.max(0, (facts.unassigned / facts.income) * 100)}%"></span>
        </div>
        <p style="margin:10px 0 0;font-size:13px;color:#4e5c57;display:flex;flex-wrap:wrap;gap:4px 16px">
          <span style="display:inline-flex;align-items:center;gap:6px"><span class="cat-dot" style="background:#1b4d42"></span>Needs: <strong>${needsShare}%</strong> (${fmtCurrency(facts.groupTotals.needs.planned)})</span>
          <span style="display:inline-flex;align-items:center;gap:6px"><span class="cat-dot" style="background:#c87a19"></span>Wants: <strong>${wantsShare}%</strong> (${fmtCurrency(facts.groupTotals.wants.planned)})</span>
          <span style="display:inline-flex;align-items:center;gap:6px"><span class="cat-dot" style="background:#257a5b"></span>Savings &amp; Debt: <strong>${savingsShare}%</strong> (${fmtCurrency(facts.groupTotals.savings.planned)})</span>
        </p>
      </section>

      <section class="card">
        <div class="card-head">
          <h2 class="card-title">Envelope Health Check</h2>
          ${facts.overages.length > 0
            ? `<span class="tag tag-over">${facts.overages.length} over cap</span>`
            : '<span class="tag tag-ok">All inside cap</span>'}
        </div>
        ${healthBody}
        <div style="display:flex;flex-wrap:nowrap;gap:8px;margin-top:14px">
          <button id="btn-cover-overages" class="btn-primary" type="button" style="white-space:nowrap" ${facts.overages.length === 0 ? 'disabled' : ''}>Cover Overages from Unassigned</button>
          <a class="btn-secondary" href="#/planner" style="white-space:nowrap">Paycheck Splitter</a>
        </div>
      </section>
    </div>

    <div class="overview-grid" style="margin-top:14px">
      <div class="stack-col">
        ${envelopeGroupCard('Fixed &amp; Essential Needs', needs, facts.groupTotals.needs)}
        ${envelopeGroupCard('Savings Reserves &amp; Debt Reduction', savings, facts.groupTotals.savings)}
      </div>
      <div class="stack-col">
        ${envelopeGroupCard('Flexible Wants &amp; Lifestyle', wants, facts.groupTotals.wants)}

        <section class="card">
          <div class="card-head">
            <h2 class="card-title">Add New Budget Envelope</h2>
            <span class="card-meta">Custom categories update all charts immediately</span>
          </div>
          <form id="add-envelope-form">
            <div style="display:flex;gap:8px;align-items:center">
              <input class="input-control" style="flex:1;min-width:0" name="name" type="text" placeholder="e.g., Pet Care &amp; Vet Reserve" aria-label="Envelope name" required maxlength="60">
              <select class="select-control" style="flex:0 0 76px" name="group" aria-label="Envelope group">
                <option value="needs">Needs</option>
                <option value="wants" selected>Wants</option>
                <option value="savings">Savings</option>
              </select>
              <input class="input-control" style="flex:0 0 88px;min-width:0" name="budget" type="number" min="0" step="10" placeholder="Monthly $" aria-label="Monthly amount" required>
            </div>
            <div style="display:flex;align-items:center;gap:14px;margin-top:12px">
              <label style="display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;color:#4e5c57"><input type="checkbox" name="rollover" checked> Rollover</label>
              <button class="btn-primary" type="submit">+ Add Envelope</button>
            </div>
          </form>
        </section>
      </div>
    </div>
  `;

  container.querySelectorAll('[data-step-env]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-step-env');
      const delta = Number(btn.getAttribute('data-step'));
      const env = state.envelopes.find((item) => item.id === id);
      ctx.commit(nudgeEnvelopeCap(state, id, delta), `${env.name} cap ${delta > 0 ? 'raised' : 'lowered'} to ${fmtCurrency(env.budget + delta)}.`);
    });
  });

  container.querySelectorAll('[data-cap-env]').forEach((input) => {
    input.addEventListener('change', () => {
      const id = input.getAttribute('data-cap-env');
      const env = state.envelopes.find((item) => item.id === id);
      ctx.commit(setEnvelopeCap(state, id, input.value), `${env.name} cap set to ${fmtCurrency(input.value)}.`);
    });
  });

  container.querySelectorAll('[data-rollover-env]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-rollover-env');
      const env = state.envelopes.find((item) => item.id === id);
      ctx.commit(
        toggleEnvelopeRollover(state, id),
        `${env.name} rollover ${env.rollover ? 'off' : 'on'}.`,
      );
    });
  });

  const coverBtn = document.getElementById('btn-cover-overages');
  if (coverBtn) {
    coverBtn.addEventListener('click', () => {
      const total = facts.overages.reduce((s, item) => s + item.over, 0);
      ctx.commit(coverOveragesFromUnassigned(state), `Covered ${fmtCurrency(total)} of overages from unassigned cash.`);
    });
  }

  document.getElementById('add-envelope-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get('name'));
    const draft = {
      name,
      group: String(form.get('group')),
      budget: Number(form.get('budget')),
      rollover: form.get('rollover') === 'on',
    };
    if (!name.trim() || !(draft.budget > 0)) return;
    ctx.commit(addEnvelope(state, draft), `Added envelope “${name.trim()}” at ${fmtCurrency(draft.budget)} / mo.`);
  });
}
