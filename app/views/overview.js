// Overview dashboard: KPIs, paycheck coverage, envelope health,
// six-month cash flow, spending donut, upcoming bills, savings reserves.
import { buildMonthFacts, formatUSD, formatPct, esc, TODAY } from '../store.js';

function kpiCard(label, value, sub, accent) {
  return '<section class="hl-kpi" style="border-top:3px solid ' + accent + '">'
    + '<div class="hl-kpi-label">' + esc(label) + '</div>'
    + '<div class="hl-kpi-value">' + esc(value) + '</div>'
    + '<div class="hl-kpi-sub">' + esc(sub) + '</div>'
    + '</section>';
}

function payCard(pay, facts) {
  const short = facts.label.split(' ')[0].slice(0, 3);
  const width = pay.short ? 100 : Math.max(12, Math.round((pay.remaining / pay.amount) * 100));
  const barColor = pay.short ? '#c0392b' : '#2e7d5b';
  const foot = pay.short
    ? '<span class="hl-red">' + formatUSD(-pay.remaining) + ' short</span>'
    : '<span class="hl-green">' + formatUSD(pay.remaining) + ' left</span>';
  return '<div class="hl-pay' + (pay.short ? ' hl-pay-short' : '') + '">'
    + '<div class="hl-pay-head"><span>' + short + ' ' + pay.date.slice(8, 10) + ' &middot; ' + esc(pay.member) + '</span><strong>' + formatUSD(pay.amount) + '</strong></div>'
    + '<div class="hl-track"><span style="width:' + width + '%;background:' + barColor + '"></span></div>'
    + '<div class="hl-pay-sub">Bills ' + short + ' ' + pay.date.slice(8, 10) + '&ndash;' + pay.endDay + ' &middot; ' + formatUSD(pay.windowTotal) + '</div>'
    + '<div class="hl-pay-foot">' + foot + '</div>'
    + '</div>';
}

function healthRow(row) {
  const pill = row.status === 'over'
    ? '<span class="hl-pill hl-pill-red">+' + formatUSD(-row.remaining) + ' over</span>'
    : row.status === 'paid'
      ? '<span class="hl-pill hl-pill-gray">Paid</span>'
      : '<span class="hl-pill hl-pill-green">' + formatUSD(row.remaining) + ' left</span>';
  const width = Math.min(100, Math.round(row.pct));
  const color = row.status === 'over' ? '#c0392b' : row.color;
  return '<div class="hl-health-row">'
    + '<div class="hl-health-top"><span><i class="hl-dot" style="background:' + row.color + '"></i>' + esc(row.name) + '</span>'
    + '<span><strong>' + formatUSD(row.spent) + ' / ' + formatUSD(row.cap) + '</strong> ' + pill + '</span></div>'
    + '<div class="hl-track"><span style="width:' + width + '%;background:' + color + '"></span></div>'
    + '</div>';
}

function donutSVG(facts) {
  const size = 124;
  const radius = 50;
  const circ = 2 * Math.PI * radius;
  let offset = 0;
  const arcs = facts.donut.map((slice) => {
    const len = Math.max(0, (slice.pct / 100) * circ - 1.5);
    const arc = '<circle cx="62" cy="62" r="' + radius + '" fill="none" stroke="' + slice.color
      + '" stroke-width="22" stroke-dasharray="' + len.toFixed(1) + ' ' + circ.toFixed(1)
      + '" stroke-dashoffset="' + (-offset).toFixed(1) + '" />';
    offset += (slice.pct / 100) * circ;
    return arc;
  }).join('');
  return '<svg class="hl-donut" width="' + size + '" height="' + size + '" viewBox="0 0 124 124" role="img" aria-label="Spending breakdown donut">'
    + '<g transform="rotate(-90 62 62)">' + arcs + '</g>'
    + '<text x="62" y="58" text-anchor="middle" class="hl-donut-value">' + formatUSD(facts.livingSpend) + '</text>'
    + '<text x="62" y="76" text-anchor="middle" class="hl-donut-sub">SPENT</text>'
    + '</svg>';
}

function cashflowSVG(facts) {
  const width = 560;
  const height = 168;
  const base = 148;
  const top = 12;
  const scale = (base - top) / 9000;
  const grid = [0, 3000, 6000, 9000].map((v) => {
    const y = base - v * scale;
    const label = v === 0 ? '$0' : '$' + (v / 1000) + 'k';
    return '<line x1="34" y1="' + y + '" x2="' + width + '" y2="' + y + '" class="hl-gridline" />'
      + '<text x="28" y="' + (y + 4) + '" text-anchor="end" class="hl-axis">' + label + '</text>';
  }).join('');
  const groupW = (width - 44) / 6;
  const bars = facts.cashflow.map((row, i) => {
    const x0 = 44 + i * groupW + 8;
    const mk = (value, color, dx) => {
      const h = Math.max(2, value * scale);
      return '<rect x="' + (x0 + dx).toFixed(1) + '" y="' + (base - h).toFixed(1)
        + '" width="15" height="' + h.toFixed(1) + '" rx="2" fill="' + color + '" />';
    };
    return mk(row.income, '#1f4d3a', 0)
      + mk(row.out, '#c07a2a', 19)
      + mk(row.saved, '#4c9a6d', 38)
      + '<text x="' + (x0 + 26).toFixed(1) + '" y="' + (base + 16) + '" text-anchor="middle" class="hl-axis">' + row.label + '</text>';
  }).join('');
  return '<svg class="hl-chart" width="100%" viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Six month cash flow chart">'
    + grid + bars + '</svg>';
}

export function renderOverview(root, facts) {
  const f = facts || buildMonthFacts();
  const livingPct = Math.round((f.livingSpend / f.livingPlanned) * 100);
  const short = f.paychecks.find((p) => p.short);
  const coverNote = short
    ? 'Nov ' + short.date.slice(8, 10) + ' is ' + formatUSD(-short.remaining) + ' short &mdash; checking covers it.'
    : 'Every payday covers its bills with room to spare.';
  const healthRows = [...f.health]
    .sort((a, b) => (a.status === 'over' ? 0 : 1) - (b.status === 'over' ? 0 : 1) || b.spent - a.spent)
    .slice(0, 6)
    .map(healthRow)
    .join('');
  const donutLegend = f.donut.map((slice) => {
    return '<div class="hl-legend-row"><span><i class="hl-dot" style="background:' + slice.color + '"></i>' + esc(slice.label) + '</span>'
      + '<strong>' + formatUSD(slice.value) + ' (' + Math.round(slice.pct) + '%)</strong></div>';
  }).join('');
  const upcoming = f.dueBills.slice(0, 3).map((bill) => {
    return '<label class="hl-bill-line"><span class="hl-check" aria-hidden="true"></span>'
      + '<span class="hl-bill-name">' + esc(bill.name) + '<small>Due ' + f.label.split(' ')[0].slice(0, 3) + ' ' + bill.day + ' &middot; ' + esc(bill.method === 'Autopay' ? 'Autopay' : 'Manual') + '</small></span>'
      + '<strong>' + formatUSD(bill.amount) + '</strong></label>';
  }).join('');
  const reserveCards = f.goals.slice(0, 2).map((goal) => {
    const pct = Math.round((goal.saved / goal.target) * 100);
    return '<div class="hl-mini-goal"><div class="hl-mini-head"><span>' + esc(goal.name) + '</span><strong>' + pct + '%</strong></div>'
      + '<div class="hl-track"><span style="width:' + pct + '%;background:#2e7d5b"></span></div>'
      + '<div class="hl-mini-sub">' + formatUSD(goal.saved) + ' of ' + formatUSD(goal.target) + '</div></div>';
  }).join('');

  root.innerHTML =
    '<div class="hl-kpi-row">'
    + kpiCard('Monthly Net Income', formatUSD(f.income), '4 paychecks deposited', '#2e7d5b')
    + kpiCard('Total Outflows', formatUSD(f.outflows), formatUSD(f.livingSpend) + ' living spend &middot; ' + livingPct + '% of ' + formatUSD(f.livingPlanned) + ' plan', '#c07a2a')
    + kpiCard('Safe to Spend', formatUSD(f.safeToSpend), formatUSD(f.envelopeFree) + ' in envelopes + ' + formatUSD(f.readyToAssign) + ' free', '#2f7d6e')
    + kpiCard('Monthly Savings Rate', formatPct(f.savingsRate), formatUSD(f.saved) + ' net saved this month', '#33506e')
    + '</div>'

    + '<section class="hl-card hl-paycheck">'
    + '<div class="hl-card-head"><div><h2>Paycheck Coverage</h2><p>' + coverNote + '</p></div>'
    + '<a class="hl-link" href="#/planner">Paycheck Tools &rarr;</a></div>'
    + '<div class="hl-pay-grid">' + f.paychecks.map((p) => payCard(p, f)).join('') + '</div>'
    + '</section>'

    + '<div class="hl-ov-grid">'
    + '<div class="hl-col">'
    + '<section class="hl-card"><div class="hl-card-head"><h2>Category Budget Health</h2>'
    + '<a class="hl-link" href="#/budget">Edit all ' + f.envelopes.length + ' envelopes &rarr;</a></div>'
    + healthRows + '</section>'
    + '<section class="hl-card"><div class="hl-card-head"><h2>6-Month Cash Flow</h2>'
    + '<div class="hl-legend"><span><i class="hl-dot" style="background:#1f4d3a"></i>Income</span><span><i class="hl-dot" style="background:#c07a2a"></i>Outflows</span><span><i class="hl-dot" style="background:#4c9a6d"></i>Saved</span></div></div>'
    + cashflowSVG(f) + '</section>'
    + '</div>'
    + '<div class="hl-col">'
    + '<section class="hl-card"><div class="hl-card-head"><h2>Spending Breakdown</h2>'
    + '<a class="hl-link" href="#/transactions">View ledger &rarr;</a></div>'
    + '<div class="hl-donut-wrap">' + donutSVG(f) + '<div class="hl-legend-list">' + donutLegend + '</div></div>'
    + '</section>'
    + '<section class="hl-card"><div class="hl-card-head"><h2>Upcoming Bills</h2>'
    + '<span class="hl-muted">' + formatUSD(f.dueTotal) + ' remaining due</span></div>'
    + upcoming
    + '<a class="hl-link" href="#/bills">Open full bill calendar &rarr;</a></section>'
    + '<section class="hl-card"><div class="hl-card-head"><h2>Savings Reserves</h2>'
    + '<a class="hl-link" href="#/goals">All goals &amp; debt &rarr;</a></div>'
    + '<div class="hl-mini-grid">' + reserveCards + '</div></section>'
    + '</div>'
    + '</div>';
}

export default renderOverview;
