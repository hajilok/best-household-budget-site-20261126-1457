// Goals & Debt: runway KPIs, savings goal cards, the debt table and the
// Snowball-versus-Avalanche payoff simulator with SVG balance curves.
import { buildMonthFacts, formatUSD, formatPct, esc, simulatePayoff } from '../store.js';

let simExtra = 200;

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];

function debtFreeLabel(months) {
  const total = 10 + months;
  const year = 2026 + Math.floor(total / 12);
  const month = total % 12;
  return MONTH_NAMES[month] + ' ' + year;
}

function kpiCard(label, value, sub, accent) {
  return '<section class="hl-kpi" style="border-top:3px solid ' + accent + '">'
    + '<div class="hl-kpi-label">' + esc(label) + '</div>'
    + '<div class="hl-kpi-value">' + esc(value) + '</div>'
    + '<div class="hl-kpi-sub">' + esc(sub) + '</div>'
    + '</section>';
}

function totalCurve(result) {
  const len = result.curves[0] ? result.curves[0].length : 0;
  const totals = [];
  for (let m = 0; m < len; m++) {
    totals.push(result.curves.reduce((t, curve) => t + (curve[m] || 0), 0));
  }
  return totals;
}

function payoffChart(snow, av) {
  const snowTotals = totalCurve(snow);
  const avTotals = totalCurve(av);
  const width = 560;
  const height = 210;
  const base = 184;
  const top = 14;
  const maxMonths = Math.max(snow.months, av.months, 1);
  const maxTotal = Math.max(snowTotals[0] || 1, avTotals[0] || 1);
  const x = (m) => 44 + (m / maxMonths) * (width - 54);
  const y = (v) => base - (v / maxTotal) * (base - top);
  const grid = [0, 10000, 20000, 30000].map((v) => {
    if (v > maxTotal) return '';
    return '<line x1="44" y1="' + y(v) + '" x2="' + width + '" y2="' + y(v) + '" class="hl-gridline" />'
      + '<text x="38" y="' + (y(v) + 4) + '" text-anchor="end" class="hl-axis">$' + (v / 1000) + 'k</text>';
  }).join('');
  const line = (totals, color) => {
    const pts = totals.map((v, m) => x(m).toFixed(1) + ',' + y(v).toFixed(1)).join(' ');
    return '<polyline points="' + pts + '" fill="none" stroke="' + color + '" stroke-width="2.5" stroke-linejoin="round" />';
  };
  const endSnow = '<text x="' + (width - 4) + '" y="' + (y(snowTotals[snowTotals.length - 1] || 0) - 6) + '" text-anchor="end" class="hl-axis">Snowball ' + snow.months + ' mo</text>';
  const endAv = '<text x="' + (width - 4) + '" y="' + (y(avTotals[avTotals.length - 1] || 0) + 16) + '" text-anchor="end" class="hl-axis">Avalanche ' + av.months + ' mo</text>';
  return '<svg class="hl-chart" width="100%" viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Debt payoff curves">'
    + grid + line(snowTotals, '#2f7d6e') + line(avTotals, '#c07a2a') + endSnow + endAv + '</svg>';
}

function simResults(extra) {
  const { snowball, avalanche } = simulatePayoff(extra);
  const savedInterest = snowball.interest - avalanche.interest;
  const savedMonths = snowball.months - avalanche.months;
  const verdict = savedMonths > 0
    ? 'Avalanche clears the same debts ' + savedMonths + ' month' + (savedMonths === 1 ? '' : 's') + ' sooner and saves ' + formatUSD(savedInterest) + ' in interest.'
    : savedMonths < 0
      ? 'Snowball clears the same debts ' + (-savedMonths) + ' month' + (savedMonths === -1 ? '' : 's') + ' sooner and saves ' + formatUSD(-savedInterest) + ' in interest.'
      : 'Both orders finish together this month — the extra payment, not the order, does the work.';
  return '<div class="hl-sim-results">'
    + '<div class="hl-sim-box"><h3>Snowball</h3><div class="hl-sim-big">' + snowball.months + ' months</div>'
    + '<p>Debt-free by ' + debtFreeLabel(snowball.months) + ' &middot; ' + formatUSD(snowball.interest) + ' interest &middot; ' + formatUSD(snowball.totalMin) + '/mo minimums</p></div>'
    + '<div class="hl-sim-box"><h3>Avalanche</h3><div class="hl-sim-big">' + avalanche.months + ' months</div>'
    + '<p>Debt-free by ' + debtFreeLabel(avalanche.months) + ' &middot; ' + formatUSD(avalanche.interest) + ' interest &middot; ' + formatUSD(avalanche.totalMin) + '/mo minimums</p></div>'
    + '</div>'
    + '<p class="hl-sim-verdict">' + verdict + '</p>'
    + payoffChart(snowball, avalanche);
}

function goalCard(goal) {
  const pct = Math.round((goal.saved / goal.target) * 100);
  return '<article class="hl-goal-card"><div class="hl-card-head"><h3>' + esc(goal.name) + '</h3>'
    + '<strong>' + pct + '%</strong></div>'
    + '<p class="hl-health-note">' + esc(goal.note) + '</p>'
    + '<div class="hl-track hl-track-big"><span style="width:' + pct + '%;background:#2e7d5b"></span></div>'
    + '<div class="hl-goal-nums"><strong>' + formatUSD(goal.saved) + '</strong><span>of ' + formatUSD(goal.target) + '</span></div>'
    + '<div class="hl-goal-foot"><span>' + formatUSD(goal.monthly) + '/mo planned</span>'
    + '<span class="hl-deposit"><input type="number" min="0" step="10" value="50" aria-label="Deposit to ' + esc(goal.name) + '" /><button type="button" class="hl-btn hl-btn-small" data-act="goal-deposit" data-id="' + goal.id + '">Deposit</button></span></div>'
    + '</article>';
}

export function renderGoals(root, facts) {
  const f = facts || buildMonthFacts();
  const emergency = f.goals.find((g) => g.id === 'emergency') || f.goals[0];
  const runway = emergency ? emergency.saved / Math.max(1, f.needs.planned) : 0;
  const savedTotal = f.goals.reduce((t, g) => t + g.saved, 0);
  const targetTotal = f.goals.reduce((t, g) => t + g.target, 0);
  const race = f.debts.filter((d) => d.race);
  const raceTotal = race.reduce((t, d) => t + d.balance, 0);
  const raceMin = race.reduce((t, d) => t + d.min, 0);
  const snowOrder = [...race].sort((a, b) => a.balance - b.balance).map((d) => d.id);
  const avOrder = [...race].sort((a, b) => b.apr - a.apr).map((d) => d.id);

  const debtRows = f.debts.map((debt) => {
    const strategy = !debt.race
      ? '<span class="hl-pill hl-pill-gray">Long-term</span>'
      : '<span class="hl-pill hl-pill-teal">Snowball #' + (snowOrder.indexOf(debt.id) + 1) + '</span> '
        + '<span class="hl-pill hl-pill-amber">Avalanche #' + (avOrder.indexOf(debt.id) + 1) + '</span>';
    return '<tr><td>' + esc(debt.name) + '</td><td class="hl-num">' + formatUSD(debt.balance) + '</td>'
      + '<td class="hl-num">' + debt.apr.toFixed(1) + '%</td><td class="hl-num">' + formatUSD(debt.min) + '</td>'
      + '<td>' + strategy + '</td></tr>';
  }).join('');

  root.innerHTML =
    '<div class="hl-kpi-row">'
    + kpiCard('Emergency Runway', runway.toFixed(1) + ' mo', formatUSD(emergency.saved) + ' liquid reserve', '#2e7d5b')
    + kpiCard('Saved Across Goals', formatUSD(savedTotal), Math.round((savedTotal / targetTotal) * 100) + '% of ' + formatUSD(targetTotal) + ' combined target', '#2f7d6e')
    + kpiCard('Total Debt in the Lab', formatUSD(raceTotal), race.length + ' loans in the payoff lab', '#c07a2a')
    + kpiCard('Monthly Debt Minimums', formatUSD(raceMin), 'plus ' + formatUSD(1985) + ' mortgage', '#33506e')
    + '</div>'

    + '<section class="hl-card"><div class="hl-card-head"><h2>Savings Goals</h2>'
    + '<span class="hl-muted">Deposits post straight to the goal</span></div>'
    + '<div class="hl-goal-grid">' + f.goals.map(goalCard).join('') + '</div></section>'

    + '<section class="hl-card"><div class="hl-card-head"><h2>Debts &amp; Payoff Order</h2>'
    + '<span class="hl-muted">The mortgage runs on its own schedule</span></div>'
    + '<table class="hl-table"><thead><tr><th>Debt</th><th>Balance</th><th>APR</th><th>Minimum</th><th>Race order</th></tr></thead>'
    + '<tbody>' + debtRows + '</tbody></table></section>'

    + '<section class="hl-card"><div class="hl-card-head"><h2>Snowball vs Avalanche &mdash; Payoff Lab</h2>'
    + '<div class="hl-legend"><span><i class="hl-dot" style="background:#2f7d6e"></i>Snowball</span><span><i class="hl-dot" style="background:#c07a2a"></i>Avalanche</span></div></div>'
    + '<div class="hl-sim-control"><label for="hl-sim-slider">Extra payment each month: <strong id="hl-sim-readout">' + formatUSD(simExtra) + '</strong></label>'
    + '<input id="hl-sim-slider" type="range" min="0" max="500" step="25" value="' + simExtra + '" aria-label="Extra monthly payment" />'
    + '<span class="hl-muted">$0 &ndash; $500</span></div>'
    + '<div id="hl-sim-out">' + simResults(simExtra) + '</div>'
    + '</section>';

  const slider = root.querySelector('#hl-sim-slider');
  if (slider) {
    slider.addEventListener('input', () => {
      simExtra = Number(slider.value) || 0;
      const readout = root.querySelector('#hl-sim-readout');
      if (readout) readout.textContent = formatUSD(simExtra);
      const out = root.querySelector('#hl-sim-out');
      if (out) out.innerHTML = simResults(simExtra);
    });
  }
}

export default renderGoals;
