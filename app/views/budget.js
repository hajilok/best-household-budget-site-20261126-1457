// Budget Plan & Envelopes: zero-based 50/30/20 balance, health check,
// the three envelope groups and the add-envelope form.
import { buildMonthFacts, formatUSD, esc } from '../store.js';

function remainPill(env) {
  const left = env.cap - env.spent;
  if (left < 0) return '<span class="hl-pill hl-pill-red">-' + formatUSD(-left) + '</span>';
  if (left === 0) return '<span class="hl-pill hl-pill-gray">Paid</span>';
  return '<span class="hl-pill hl-pill-green">' + formatUSD(left) + '</span>';
}

function capCell(env) {
  return '<td class="hl-cap"><button type="button" class="hl-step" data-act="cap-minus" data-id="' + env.id + '" aria-label="Lower cap">&minus;</button>'
    + '<input class="hl-cap-input" type="number" min="0" step="10" value="' + env.cap + '" data-act="cap-input" data-id="' + env.id + '" aria-label="Monthly cap for ' + esc(env.name) + '" />'
    + '<button type="button" class="hl-step" data-act="cap-plus" data-id="' + env.id + '" aria-label="Raise cap">+</button></td>';
}

function rolloverCell(env) {
  return '<td><button type="button" class="hl-toggle' + (env.rollover ? ' hl-toggle-on' : '') + '" data-act="rollover" data-id="' + env.id + '" aria-pressed="' + env.rollover + '">'
    + (env.rollover ? 'On' : 'Off') + '</button></td>';
}

function groupTable(title, spent, planned, envelopes, withRollover) {
  const rows = envelopes.map((env) => {
    return '<tr><td><span class="hl-env-name"><i class="hl-dot" style="background:' + env.color + '"></i>' + esc(env.name) + '</span></td>'
      + capCell(env)
      + '<td class="hl-num">' + formatUSD(env.spent) + '</td>'
      + '<td class="hl-num">' + remainPill(env) + '</td>'
      + (withRollover ? rolloverCell(env) : '')
      + '</tr>';
  }).join('');
  return '<section class="hl-card"><div class="hl-card-head"><h2>' + esc(title) + '</h2>'
    + '<span class="hl-muted">' + formatUSD(spent) + ' spent of ' + formatUSD(planned) + ' planned</span></div>'
    + '<table class="hl-table"><thead><tr><th>Category envelope</th><th>Monthly cap</th><th>Actual</th><th>Remaining</th>'
    + (withRollover ? '<th>Rollover</th>' : '') + '</tr></thead><tbody>' + rows + '</tbody></table></section>';
}

export function renderBudget(root, facts) {
  const f = facts || buildMonthFacts();
  const pct = (part) => Math.round((part / Math.max(1, f.income)) * 100);
  const needsPct = pct(f.needs.planned);
  const wantsPct = pct(f.wants.planned);
  const savePct = pct(f.savings.planned);
  const over = f.overCap[0];
  const healthText = over
    ? esc(over.name) + ' is ' + formatUSD(over.spent - over.cap) + ' over its cap. Cover it directly from unassigned cash.'
    : 'Every envelope is inside its cap. Unassigned cash is free to save or spend.';
  const needs = f.envelopes.filter((e) => e.group === 'needs');
  const wants = f.envelopes.filter((e) => e.group === 'wants');
  const savings = f.envelopes.filter((e) => e.group === 'savings');

  root.innerHTML =
    '<div class="hl-budget-top">'
    + '<section class="hl-card"><div class="hl-card-head"><h2>Zero-Based &amp; 50 / 30 / 20 Balance</h2>'
    + '<span class="hl-muted">Income ' + formatUSD(f.income) + ' &middot; Planned ' + formatUSD(f.planned) + '</span></div>'
    + '<div class="hl-split-bar"><span style="width:' + needsPct + '%;background:#1f4d3a"></span>'
    + '<span style="width:' + wantsPct + '%;background:#c07a2a"></span>'
    + '<span style="width:' + savePct + '%;background:#2f7d6e"></span></div>'
    + '<div class="hl-split-legend"><span><i class="hl-dot" style="background:#1f4d3a"></i>Needs: <strong>' + needsPct + '% (' + formatUSD(f.needs.planned) + ')</strong></span>'
    + '<span><i class="hl-dot" style="background:#c07a2a"></i>Wants: <strong>' + wantsPct + '% (' + formatUSD(f.wants.planned) + ')</strong></span>'
    + '<span><i class="hl-dot" style="background:#2f7d6e"></i>Savings &amp; Debt: <strong>' + savePct + '% (' + formatUSD(f.savings.planned) + ')</strong></span></div>'
    + '</section>'
    + '<section class="hl-card"><div class="hl-card-head"><h2>Envelope Health Check</h2>'
    + '<span class="hl-pill ' + (f.overCount > 0 ? 'hl-pill-red' : 'hl-pill-green') + '">' + f.overCount + ' over cap</span></div>'
    + '<p class="hl-health-note">' + healthText + '</p>'
    + '<div class="hl-btn-row"><button type="button" class="hl-btn hl-btn-primary" data-act="cover-overages">Cover Overages from Unassigned</button>'
    + '<a class="hl-btn hl-btn-outline" href="#/planner">Paycheck Splitter</a></div>'
    + '</section>'
    + '</div>'

    + '<div class="hl-budget-mid">'
    + groupTable('Fixed & Essential Needs', f.needs.spent, f.needs.planned, needs, true)
    + groupTable('Flexible Wants & Lifestyle', f.wants.spent, f.wants.planned, wants, false)
    + '</div>'

    + '<div class="hl-budget-bottom">'
    + groupTable('Savings Reserves & Debt Reduction', f.savings.spent, f.savings.planned, savings, true)
    + '<section class="hl-card"><div class="hl-card-head"><h2>Add New Budget Envelope</h2></div>'
    + '<p class="hl-health-note">Custom categories update all charts immediately</p>'
    + '<form class="hl-add-form" data-act="add-envelope">'
    + '<input class="hl-input hl-input-name" name="name" type="text" maxlength="48" placeholder="e.g., Pet Care &amp; Vet Reserve" aria-label="Envelope name" required />'
    + '<select class="hl-input hl-input-group" name="group" aria-label="Envelope group"><option value="needs">Needs</option><option value="wants" selected>Wants</option><option value="savings">Savings</option></select>'
    + '<input class="hl-input hl-input-amount" name="cap" type="number" min="0" step="10" placeholder="Monthly cap" aria-label="Monthly cap" required />'
    + '<label class="hl-checkline"><input type="checkbox" name="rollover" checked /> Rollover</label>'
    + '<button type="submit" class="hl-btn hl-btn-primary">+ Add Envelope</button>'
    + '</form></section>'
    + '</div>';
}

export default renderBudget;
