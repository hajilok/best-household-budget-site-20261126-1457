// Bills & Due-Date Calendar: KPIs, the monthly bill calendar, the
// cash-on-hand strip, the December preview and the recurring schedule.
import { buildMonthFacts, formatUSD, esc, TODAY } from '../store.js';

function kpiCard(label, value, sub, accent) {
  return '<section class="hl-kpi" style="border-top:3px solid ' + accent + '">'
    + '<div class="hl-kpi-label">' + esc(label) + '</div>'
    + '<div class="hl-kpi-value">' + esc(value) + '</div>'
    + '<div class="hl-kpi-sub">' + esc(sub) + '</div>'
    + '</section>';
}

function calendarGrid(facts) {
  const parts = facts.key.split('-');
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const firstDow = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();
  const monthShort = facts.label.split(' ')[0].slice(0, 3);
  const cells = [];
  for (let i = 0; i < firstDow; i++) {
    cells.push('<div class="hl-cal-cell hl-cal-blank"></div>');
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const dayBills = facts.bills.filter((b) => b.day === day);
    const dayPays = facts.paychecks.filter((p) => Number(p.date.slice(8, 10)) === day);
    const isToday = facts.key === TODAY.month && day === TODAY.day;
    let chips = '';
    dayBills.forEach((bill) => {
      chips += '<span class="hl-chip ' + (bill.paid ? 'hl-chip-paid' : 'hl-chip-due') + '">'
        + esc(bill.short) + ' ' + formatUSD(bill.amount) + '</span>';
    });
    dayPays.forEach((pay) => {
      chips += '<span class="hl-chip hl-chip-pay">Payday ' + formatUSD(pay.amount) + '</span>';
    });
    cells.push('<div class="hl-cal-cell' + (isToday ? ' hl-cal-today' : '') + '">'
      + '<span class="hl-cal-day">' + day + (isToday ? ' &middot; Today' : '') + '</span>' + chips + '</div>');
  }
  while (cells.length % 7 !== 0) {
    cells.push('<div class="hl-cal-cell hl-cal-blank"></div>');
  }
  const heads = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
    .map((d) => '<div class="hl-cal-head">' + d + '</div>').join('');
  return '<div class="hl-cal">' + heads + cells.join('') + '</div>';
}

function scheduleRow(bill) {
  return '<label class="hl-sched-row">'
    + '<input type="checkbox" class="hl-sched-check" data-act="toggle-bill" data-id="' + bill.id + '"' + (bill.paid ? ' checked' : '') + ' aria-label="Mark ' + esc(bill.name) + ' paid" />'
    + '<span class="hl-sched-name">' + esc(bill.name) + '<small>Day ' + bill.day + ' &middot; ' + esc(bill.method) + '</small></span>'
    + '<span class="hl-pill ' + (bill.paid ? 'hl-pill-green' : 'hl-pill-amber') + '">' + (bill.paid ? 'Paid' : 'Due') + '</span>'
    + '<strong>' + formatUSD(bill.amount) + '</strong></label>';
}

export function renderBills(root, facts) {
  const f = facts || buildMonthFacts();
  const monthShort = f.label.split(' ')[0].slice(0, 3);
  const coverage = f.checkingStart - f.dueTotal;
  const firstFour = [...f.bills].sort((a, b) => a.day - b.day).slice(0, 4);
  const decemberRows = firstFour.map((bill) => {
    return '<div class="hl-dec-row"><span>Dec ' + bill.day + ' &middot; ' + esc(bill.name) + ' &middot; ' + esc(bill.method) + '</span>'
      + '<strong>' + formatUSD(bill.amount) + '</strong></div>';
  }).join('');
  const cashStops = f.paychecks.map((pay) => {
    return '<div class="hl-cash-stop"><strong>' + monthShort + ' ' + pay.date.slice(8, 10) + ' &middot; ' + esc(pay.member) + ' ' + formatUSD(pay.balanceAfter) + '</strong>'
      + '<span>In ' + formatUSD(pay.earnedSoFar) + ' &middot; Out ' + formatUSD(pay.paidThrough) + '</span></div>';
  }).join('');

  root.innerHTML =
    '<div class="hl-kpi-row">'
    + kpiCard('Monthly Fixed Bills', formatUSD(f.billsTotal), f.billCount + ' recurring obligations', '#2e7d5b')
    + kpiCard('Paid This Month', formatUSD(f.paidTotal), f.paidCount + ' of ' + f.billCount + ' cleared', '#2f7d6e')
    + kpiCard('Remaining Due', formatUSD(f.dueTotal), f.dueBills.length + ' bills left in ' + monthShort, '#c07a2a')
    + kpiCard('Checking Coverage', formatUSD(coverage), 'After remaining bills (' + formatUSD(f.checkingStart) + ' cash)', '#33506e')
    + '</div>'

    + '<div class="hl-bills-grid">'
    + '<div class="hl-col">'
    + '<section class="hl-card"><div class="hl-card-head"><h2>' + esc(f.label) + ' Bill Calendar</h2>'
    + '<span class="hl-muted">Green = Paid &middot; Amber = Upcoming &middot; Teal = Payday</span></div>'
    + calendarGrid(f) + '</section>'
    + '<section class="hl-card"><div class="hl-card-head"><h2>Cash on Hand</h2></div>'
    + '<p class="hl-health-note">Checking ' + formatUSD(f.checkingStart) + ' + paychecks in &minus; bills due &middot; ' + monthShort + ' 30: ' + formatUSD(f.monthEndCash) + ' left.</p>'
    + '<div class="hl-cash-strip">' + cashStops + '</div></section>'
    + '<section class="hl-card"><div class="hl-card-head"><h2>December Preview &mdash; First Bills</h2>'
    + '<span class="hl-muted">Same schedule rolls forward</span></div>'
    + decemberRows
    + '<p class="hl-health-note">' + (f.billCount - 4) + ' more after Dec 5 &middot; December fixed bills ' + formatUSD(f.billsTotal) + ' &middot; checking covers it.</p>'
    + '</section>'
    + '</div>'
    + '<div class="hl-col">'
    + '<section class="hl-card"><div class="hl-card-head"><h2>Recurring Schedule</h2>'
    + '<span class="hl-muted">Check off bills as cleared</span></div>'
    + [...f.bills].sort((a, b) => a.day - b.day).map(scheduleRow).join('')
    + '</section>'
    + '</div>'
    + '</div>';
}

export default renderBills;
