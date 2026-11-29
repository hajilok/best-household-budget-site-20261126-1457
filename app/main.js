// Hearthledger shell: sidebar, top bar, hash router, quick-add modal and
// the delegated controls for every page. No static imports here on purpose:
// the file boots the same whether the page loads it as a module or as a
// classic script, and every view arrives through a literal dynamic import.
(function () {
  'use strict';

  var CSS = [
    'body{margin:0}',
    '.hl-shell{display:flex;min-height:100vh;background:#f7f2e9;color:#2b2b26;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}',
    '.hl-shell h1,.hl-shell h2,.hl-shell h3{font-family:Georgia,"Iowan Old Style","Times New Roman",serif;color:#22301f;margin:0}',
    '.hl-sidebar{width:208px;flex:0 0 208px;background:#16352a;color:#dce8df;display:flex;flex-direction:column;padding:18px 14px;position:sticky;top:0;height:100vh;box-sizing:border-box}',
    '.hl-brand{display:flex;gap:10px;align-items:center;padding:2px 6px 16px;border-bottom:1px solid rgba(255,255,255,.12)}',
    '.hl-brand-mark{width:38px;height:38px;flex:0 0 38px;border-radius:9px;background:#f2ead6;display:flex;align-items:center;justify-content:center}',
    '.hl-brand-name{font-family:Georgia,serif;font-size:19px;font-weight:700;color:#f5efdd;line-height:1.1}',
    '.hl-brand-sub{font-size:11.5px;color:#9db8a8}',
    '.hl-nav{display:flex;flex-direction:column;gap:4px;margin-top:16px}',
    '.hl-nav a{display:flex;align-items:center;gap:10px;padding:9px 12px;border-radius:8px;color:#dce8df;text-decoration:none;font-size:14px}',
    '.hl-nav a svg{flex:0 0 16px}',
    '.hl-nav a:hover{background:#21463a}',
    '.hl-nav a.hl-active{background:#2e5240;color:#fff;box-shadow:inset 3px 0 0 #d97b29}',
    '.hl-nav .hl-badge{margin-left:auto}',
    '.hl-badge{display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:20px;padding:0 6px;border-radius:999px;background:#c0392b;color:#fff;font-size:11px;font-weight:700;box-sizing:border-box}',
    '.hl-badge-gray{background:#5a6b60}',
    '.hl-side-foot{margin-top:auto;display:flex;flex-direction:column;gap:12px}',
    '.hl-runway{background:#1d4032;border:1px solid rgba(255,255,255,.1);border-radius:10px;padding:12px}',
    '.hl-runway-label{font-size:10.5px;letter-spacing:.08em;color:#9db8a8;text-transform:uppercase}',
    '.hl-runway-value{font-family:Georgia,serif;font-size:21px;font-weight:700;color:#f2c14e;margin:2px 0}',
    '.hl-runway-sub{font-size:12px;color:#c4d6c9}',
    '.hl-main{flex:1;min-width:0;display:flex;flex-direction:column}',
    '.hl-topbar{background:#fff;border-bottom:1px solid #e5ddcc;padding:14px 24px;display:flex;align-items:center;justify-content:space-between;gap:16px;position:sticky;top:0;z-index:5}',
    '.hl-topbar h1{font-size:22px}',
    '.hl-topbar p{margin:3px 0 0;font-size:13px;color:#7a7264}',
    '.hl-top-right{display:flex;align-items:center;gap:12px}',
    '.hl-assign-pill{background:#e6f2ea;color:#256b45;border:1px solid #bcd8c3;font-size:13px;font-weight:600;padding:7px 12px;border-radius:999px;white-space:nowrap}',
    '.hl-month-select{padding:8px 10px;border:1px solid #d8cfb8;border-radius:8px;background:#fff;font-size:13.5px;color:#2b2b26}',
    '.hl-add-fab{display:none}',
    '.hl-view{padding:18px 24px 32px;display:flex;flex-direction:column;gap:16px}',
    '.hl-kpi-row{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}',
    '.hl-kpi{background:#fff;border:1px solid #e5ddcc;border-radius:10px;padding:14px 16px}',
    '.hl-kpi-label{font-size:11px;letter-spacing:.07em;text-transform:uppercase;color:#7a7264}',
    '.hl-kpi-value{font-family:Georgia,serif;font-size:27px;font-weight:700;color:#22301f;margin:5px 0 3px}',
    '.hl-kpi-sub{font-size:12.5px;color:#7a7264}',
    '.hl-card{background:#fff;border:1px solid #e5ddcc;border-radius:10px;padding:16px 18px}',
    '.hl-card-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:12px}',
    '.hl-card-head h2{font-size:17px}',
    '.hl-card-head h3{font-size:15px}',
    '.hl-card-head p{margin:4px 0 0;font-size:13px;color:#7a7264}',
    '.hl-link{color:#2f7d6e;font-size:13px;text-decoration:none;white-space:nowrap}',
    '.hl-link:hover{text-decoration:underline}',
    '.hl-muted{font-size:12.5px;color:#7a7264}',
    '.hl-red{color:#b3261e;font-weight:600}',
    '.hl-green{color:#256b45;font-weight:600}',
    '.hl-dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;vertical-align:1px}',
    '.hl-track{height:8px;background:#ece5d3;border-radius:4px;overflow:hidden}',
    '.hl-track span{display:block;height:100%;border-radius:4px}',
    '.hl-track-big{height:10px}',
    '.hl-pay-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}',
    '.hl-pay{border:1px solid #e5ddcc;border-radius:8px;padding:11px 12px;background:#fff}',
    '.hl-pay-short{border-color:#e0a49c;background:#fdf3f2}',
    '.hl-pay-head{display:flex;justify-content:space-between;font-size:13.5px;margin-bottom:8px}',
    '.hl-pay-head strong{font-size:14px}',
    '.hl-pay-sub{font-size:12px;color:#7a7264;margin-top:7px}',
    '.hl-pay-foot{font-size:13px;margin-top:3px}',
    '.hl-ov-grid{display:grid;grid-template-columns:1.55fr 1fr;gap:16px;align-items:start}',
    '.hl-col{display:flex;flex-direction:column;gap:16px;min-width:0}',
    '.hl-health-row{padding:9px 0;border-bottom:1px solid #f0ead9}',
    '.hl-health-row:last-child{border-bottom:0}',
    '.hl-health-top{display:flex;justify-content:space-between;gap:10px;font-size:13.5px;margin-bottom:7px}',
    '.hl-health-top strong{font-weight:600}',
    '.hl-pill{display:inline-block;font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;white-space:nowrap}',
    '.hl-pill-red{background:#fbe9e7;color:#b3261e}',
    '.hl-pill-green{background:#e6f2ea;color:#256b45}',
    '.hl-pill-gray{background:#eef0ee;color:#5a6b60}',
    '.hl-pill-amber{background:#fdf0d3;color:#8a6100}',
    '.hl-pill-teal{background:#e2f0ec;color:#22665a}',
    '.hl-legend{display:flex;gap:14px;font-size:12.5px;color:#7a7264;flex-wrap:wrap}',
    '.hl-legend-list{display:flex;flex-direction:column;gap:2px;flex:1}',
    '.hl-legend-row{display:flex;justify-content:space-between;gap:10px;font-size:13px;padding:4px 0}',
    '.hl-donut-wrap{display:flex;gap:18px;align-items:center}',
    '.hl-donut{flex:0 0 124px}',
    '.hl-donut-value{font-family:Georgia,serif;font-size:19px;font-weight:700;fill:#22301f}',
    '.hl-donut-sub{font-size:9.5px;font-weight:700;letter-spacing:1.5px;fill:#7a7264}',
    '.hl-chart{display:block;width:100%}',
    '.hl-gridline{stroke:#e8e0cc;stroke-width:1}',
    '.hl-axis{font-size:11px;fill:#8a8172;font-family:-apple-system,"Segoe UI",Roboto,sans-serif}',
    '.hl-bill-line{display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid #e5ddcc;border-radius:8px;margin-bottom:8px}',
    '.hl-check{width:18px;height:18px;flex:0 0 18px;border:1.5px solid #b9ac8d;border-radius:4px;background:#fff}',
    '.hl-bill-name{flex:1;font-size:13.5px;font-weight:600}',
    '.hl-bill-name small{display:block;font-weight:400;font-size:12px;color:#7a7264;margin-top:2px}',
    '.hl-mini-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}',
    '.hl-mini-goal{border:1px solid #e5ddcc;border-radius:8px;padding:11px 12px}',
    '.hl-mini-head{display:flex;justify-content:space-between;font-size:13px;font-weight:600;margin-bottom:8px}',
    '.hl-mini-sub{font-size:12px;color:#7a7264;margin-top:7px}',
    '.hl-health-note{font-size:13.5px;color:#5a5344;margin:0 0 12px;line-height:1.45}',
    '.hl-btn-row{display:flex;gap:10px;flex-wrap:wrap}',
    '.hl-btn{display:inline-block;padding:9px 14px;border-radius:8px;font-size:13.5px;font-weight:600;cursor:pointer;border:1px solid transparent;text-decoration:none;text-align:center}',
    '.hl-btn-primary{background:#cf7a26;color:#fff}',
    '.hl-btn-primary:hover{background:#b96c1f}',
    '.hl-btn-outline{background:#fff;border-color:#cfc6ae;color:#2b2b26}',
    '.hl-btn-small{padding:5px 10px;font-size:12.5px}',
    '.hl-budget-top,.hl-budget-mid,.hl-budget-bottom{display:grid;grid-template-columns:1fr 1fr;gap:16px;align-items:start}',
    '.hl-split-bar{display:flex;height:12px;border-radius:6px;overflow:hidden;background:#ece5d3;margin:6px 0 10px}',
    '.hl-split-bar span{display:block;height:100%}',
    '.hl-split-legend{display:flex;gap:16px;flex-wrap:wrap;font-size:13px;color:#5a5344}',
    '.hl-table{width:100%;border-collapse:collapse}',
    '.hl-table th{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#7a7264;text-align:left;padding:6px 8px;border-bottom:1px solid #e5ddcc}',
    '.hl-table td{padding:9px 8px;border-bottom:1px solid #f0ead9;font-size:13.5px;vertical-align:middle}',
    '.hl-table tr:last-child td{border-bottom:0}',
    '.hl-table .hl-num{text-align:right;white-space:nowrap}',
    '.hl-env-name{white-space:normal}',
    '.hl-cap{white-space:nowrap}',
    '.hl-step{width:23px;height:23px;border:1px solid #d8cfb8;border-radius:6px;background:#fff;font-size:14px;line-height:1;cursor:pointer;vertical-align:middle}',
    '.hl-cap-input{width:62px;text-align:center;padding:4px 2px;border:1px solid #d8cfb8;border-radius:6px;font-size:13.5px;margin:0 4px;box-sizing:border-box}',
    '.hl-toggle{padding:3px 11px;border-radius:999px;border:1px solid #cfc6ae;background:#f4efe2;font-size:12px;cursor:pointer}',
    '.hl-toggle-on{background:#1f4d3a;color:#fff;border-color:#1f4d3a}',
    '.hl-add-form{display:grid;grid-template-columns:2fr 1fr 1fr;gap:10px;align-items:center}',
    '.hl-input{width:100%;min-width:0;box-sizing:border-box;padding:9px 10px;border:1px solid #d8cfb8;border-radius:8px;font-size:13.5px;background:#fff}',
    '.hl-checkline{display:flex;align-items:center;gap:6px;font-size:13.5px;grid-column:1}',
    '.hl-add-form .hl-btn{grid-column:2 / 4;justify-self:end}',
    '.hl-bills-grid{display:grid;grid-template-columns:1.55fr 1fr;gap:16px;align-items:start}',
    '.hl-cal{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}',
    '.hl-cal-head{font-size:11px;letter-spacing:.05em;color:#7a7264;text-align:center;padding:2px 0}',
    '.hl-cal-cell{min-height:66px;border:1px solid #e5ddcc;border-radius:6px;padding:5px 6px;font-size:12px;background:#fff;box-sizing:border-box}',
    '.hl-cal-blank{background:transparent;border-color:transparent}',
    '.hl-cal-today{outline:2px solid #c07a2a;outline-offset:-2px}',
    '.hl-cal-day{font-weight:700;font-size:12px;color:#5a5344}',
    '.hl-chip{display:block;font-size:11px;line-height:1.3;padding:2px 5px;border-radius:4px;margin-top:3px}',
    '.hl-chip-paid{background:#dcefe2;color:#256b45}',
    '.hl-chip-due{background:#fdf0d3;color:#8a6100}',
    '.hl-chip-pay{background:#d8ecec;color:#1f6b5c}',
    '.hl-cash-strip{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}',
    '.hl-cash-stop{border-top:2px solid #e5ddcc;padding-top:8px}',
    '.hl-cash-stop strong{display:block;font-size:13px;margin-bottom:3px}',
    '.hl-cash-stop span{font-size:12px;color:#7a7264}',
    '.hl-dec-row{display:flex;justify-content:space-between;gap:10px;font-size:13.5px;padding:7px 0;border-bottom:1px solid #f0ead9}',
    '.hl-sched-row{display:flex;align-items:center;gap:10px;padding:10px 2px;border-bottom:1px solid #f0ead9;cursor:pointer}',
    '.hl-sched-row:last-child{border-bottom:0}',
    '.hl-sched-check{width:18px;height:18px;flex:0 0 18px;accent-color:#2e7d5b}',
    '.hl-sched-name{flex:1;font-size:13.5px;font-weight:600}',
    '.hl-sched-name small{display:block;font-weight:400;font-size:12px;color:#7a7264;margin-top:2px}',
    '.hl-goal-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}',
    '.hl-goal-card{border:1px solid #e5ddcc;border-radius:10px;padding:14px 16px}',
    '.hl-goal-nums{display:flex;justify-content:space-between;font-size:13.5px;margin:8px 0 10px}',
    '.hl-goal-foot{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:12.5px;color:#7a7264}',
    '.hl-deposit{display:flex;gap:6px;align-items:center}',
    '.hl-deposit input{width:76px;padding:6px 8px;border:1px solid #d8cfb8;border-radius:7px;font-size:13px;box-sizing:border-box}',
    '.hl-sim-control{display:flex;align-items:center;gap:14px;margin-bottom:14px;flex-wrap:wrap}',
    '.hl-sim-control label{font-size:13.5px}',
    '.hl-sim-control input[type=range]{flex:1;min-width:180px;accent-color:#2e7d5b}',
    '.hl-sim-results{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:10px}',
    '.hl-sim-box{border:1px solid #e5ddcc;border-radius:8px;padding:12px 14px}',
    '.hl-sim-box h3{font-size:14px;margin-bottom:6px}',
    '.hl-sim-big{font-family:Georgia,serif;font-size:23px;font-weight:700;color:#22301f}',
    '.hl-sim-box p{font-size:12.5px;color:#7a7264;margin:6px 0 0;line-height:1.45}',
    '.hl-sim-verdict{font-size:13.5px;color:#5a5344;margin:0 0 12px}',
    '.hl-bottomnav{display:none}',
    '.hl-modal-veil{position:fixed;inset:0;background:rgba(20,30,25,.45);display:none;align-items:center;justify-content:center;z-index:50;padding:16px}',
    '.hl-modal-veil.hl-open{display:flex}',
    '.hl-modal{background:#fff;border-radius:12px;padding:20px;width:min(480px,94vw);box-sizing:border-box}',
    '.hl-modal h2{font-size:19px;margin-bottom:4px}',
    '.hl-modal p{font-size:13px;color:#7a7264;margin:0 0 14px}',
    '.hl-form-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
    '.hl-form-grid label{display:flex;flex-direction:column;gap:5px;font-size:12.5px;color:#5a5344}',
    '.hl-form-grid .hl-full{grid-column:1 / -1}',
    '.hl-modal-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:16px}',
    '.hl-toast{position:fixed;right:16px;bottom:16px;background:#1f4d3a;color:#fff;padding:11px 15px;border-radius:8px;font-size:13.5px;opacity:0;pointer-events:none;transition:opacity .2s;z-index:60;max-width:88vw}',
    '.hl-toast.hl-show{opacity:1}',
    '.hl-error{color:#b3261e}',
    '@media (max-width:960px){.hl-sidebar{display:none}.hl-kpi-row{grid-template-columns:1fr 1fr}.hl-pay-grid{grid-template-columns:1fr 1fr}.hl-ov-grid,.hl-bills-grid,.hl-budget-top,.hl-budget-mid,.hl-budget-bottom{grid-template-columns:1fr}.hl-bottomnav{display:flex;position:fixed;left:0;right:0;bottom:0;background:#16352a;z-index:40;padding:6px 4px calc(6px + env(safe-area-inset-bottom))}.hl-bottomnav a{flex:1;text-align:center;color:#c4d6c9;text-decoration:none;font-size:12px;padding:7px 2px;border-radius:8px}.hl-bottomnav a.hl-active{background:#2e5240;color:#fff}.hl-view{padding:14px 14px 86px}.hl-topbar{padding:12px 14px;flex-wrap:wrap}.hl-topbar h1{font-size:19px}.hl-add-fab{display:inline-block}.hl-cash-strip{grid-template-columns:1fr 1fr}.hl-cal-cell{min-height:52px}.hl-sim-results,.hl-goal-grid,.hl-mini-grid{grid-template-columns:1fr}.hl-add-form{grid-template-columns:1fr 1fr}.hl-add-form .hl-input-name{grid-column:1 / -1}.hl-add-form .hl-btn{grid-column:1 / -1;justify-self:stretch}}',
    '@media (max-width:520px){.hl-kpi-row{grid-template-columns:1fr 1fr}.hl-pay-grid{grid-template-columns:1fr 1fr}.hl-cash-strip{grid-template-columns:1fr 1fr}.hl-top-right .hl-assign-pill{display:none}.hl-donut-wrap{flex-direction:column;align-items:flex-start}}'
  ].join('\n');

  var ROUTES = {
    overview: { title: 'Household Overview', sub: 'Elena & Samira Brooks · Tacoma, WA', view: 'overview' },
    budget: { title: 'Budget Plan & Envelopes', sub: 'Zero-based allocation & 50 / 30 / 20 balance', view: 'budget' },
    transactions: { title: 'Transactions', sub: 'Every dollar in and out, searchable', view: 'transactions', lazy: true },
    bills: { title: 'Bills & Due-Date Calendar', sub: 'Monthly recurring obligations and payment status', view: 'bills' },
    goals: { title: 'Goals & Debt', sub: 'Savings targets and the payoff lab', view: 'goals' },
    planner: { title: 'Paycheck Tools', sub: 'Split every paycheck before it lands', view: 'planner', lazy: true }
  };

  var VIEW_FILES = {
    overview: './views/overview.js',
    budget: './views/budget.js',
    bills: './views/bills.js',
    goals: './views/goals.js',
    transactions: './views/transactions.js',
    planner: './views/planner.js'
  };

  var VIEW_RENDER = {
    overview: ['renderOverview', 'default'],
    budget: ['renderBudget', 'default'],
    bills: ['renderBills', 'default'],
    goals: ['renderGoals', 'default'],
    transactions: ['renderTransactions', 'render', 'mount', 'default', 'showTransactions'],
    planner: ['renderPlanner', 'render', 'mount', 'default', 'showPlanner']
  };

  var store = null;
  var mount = null;
  var viewEl = null;
  var booted = false;

  function icon(name) {
    var paths = {
      overview: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
      budget: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/><circle cx="17" cy="14.5" r="1.4"/>',
      transactions: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1.2"/><circle cx="3.5" cy="12" r="1.2"/><circle cx="3.5" cy="18" r="1.2"/>',
      bills: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
      goals: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4"/>',
      planner: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/>'
    };
    return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (paths[name] || '') + '</svg>';
  }

  function shellHTML() {
    var nav = ['overview', 'budget', 'transactions', 'bills', 'goals', 'planner'].map(function (key) {
      var label = { overview: 'Overview', budget: 'Budget Plan', transactions: 'Transactions', bills: 'Bills & Calendar', goals: 'Goals & Debt', planner: 'Paycheck Tools' }[key];
      return '<a href="#/' + (key === 'overview' ? '' : key) + '" data-route="' + key + '">' + icon(key) + '<span>' + label + '</span>'
        + '<span class="hl-badge" id="hl-badge-' + key + '" style="display:none"></span></a>';
    }).join('');
    var bottom = ['overview', 'budget', 'transactions', 'bills', 'goals'].map(function (key) {
      var label = { overview: 'Overview', budget: 'Budget', transactions: 'Ledger', bills: 'Bills', goals: 'Goals' }[key];
      return '<a href="#/' + (key === 'overview' ? '' : key) + '" data-route="' + key + '">' + label + '</a>';
    }).join('');
    return '<div class="hl-shell">'
      + '<aside class="hl-sidebar"><div class="hl-brand"><span class="hl-brand-mark"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#16352a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h5v-6h4v6h5V10"/></svg></span>'
      + '<span><span class="hl-brand-name">Hearthledger</span><br /><span class="hl-brand-sub">Brooks Household</span></span></div>'
      + '<nav class="hl-nav" aria-label="Sections">' + nav + '</nav>'
      + '<div class="hl-side-foot"><div class="hl-runway"><div class="hl-runway-label">Emergency runway</div>'
      + '<div class="hl-runway-value" id="hl-runway">—</div><div class="hl-runway-sub" id="hl-runway-sub">—</div></div>'
      + '<button type="button" class="hl-btn hl-btn-primary" data-act="open-quick-add">+ Log Transaction</button></div></aside>'
      + '<div class="hl-main"><header class="hl-topbar"><div><h1 id="hl-title">Household Overview</h1><p id="hl-sub"></p></div>'
      + '<div class="hl-top-right"><span class="hl-assign-pill" id="hl-pill"></span>'
      + '<select class="hl-month-select" id="hl-month" data-act="month-select" aria-label="Month">'
      + '<option value="2026-11">November 2026</option><option value="2026-10">October 2026</option><option value="2026-09">September 2026</option>'
      + '</select><button type="button" class="hl-btn hl-btn-primary hl-add-fab" data-act="open-quick-add">+ Add</button></div></header>'
      + '<div class="hl-view" id="hl-view"></div></div>'
      + '<nav class="hl-bottomnav" aria-label="Sections">' + bottom + '</nav>'
      + '</div>'
      + '<div class="hl-modal-veil" id="hl-veil"><div class="hl-modal" role="dialog" aria-modal="true" aria-label="Log a transaction">'
      + '<h2>Log a Transaction</h2><p>It posts to the ledger and its envelope at once.</p>'
      + '<form data-act="quick-add"><div class="hl-form-grid">'
      + '<label>Type<select class="hl-input" name="type"><option value="expense">Expense</option><option value="income">Income</option></select></label>'
      + '<label>Date<input class="hl-input" type="date" name="date" value="2026-11-26" /></label>'
      + '<label class="hl-full">Merchant<input class="hl-input" type="text" name="merchant" maxlength="80" placeholder="e.g., Fred Meyer" required /></label>'
      + '<label>Amount<input class="hl-input" type="number" name="amount" min="0" step="0.01" placeholder="0.00" required /></label>'
      + '<label>Member<select class="hl-input" name="member"><option>Shared</option><option>Elena</option><option>Samira</option></select></label>'
      + '<label class="hl-full">Category<select class="hl-input" name="category" id="hl-quick-category"></select></label>'
      + '</div><div class="hl-modal-actions"><button type="button" class="hl-btn hl-btn-outline" data-act="close-modal">Cancel</button>'
      + '<button type="submit" class="hl-btn hl-btn-primary">Save Transaction</button></div></form></div></div>'
      + '<div class="hl-toast" id="hl-toast" role="status"></div>';
  }

  function findMount() {
    var el = document.getElementById('app') || document.getElementById('root');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'app';
    document.body.appendChild(el);
    return el;
  }

  function currentRoute() {
    var hash = (window.location.hash || '').replace(/^#\/?/, '');
    return ROUTES[hash] ? hash : 'overview';
  }

  function toast(message) {
    var el = document.getElementById('hl-toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('hl-show');
    window.setTimeout(function () { el.classList.remove('hl-show'); }, 2600);
  }

  function renderChrome(facts) {
    var route = currentRoute();
    var meta = ROUTES[route];
    var title = document.getElementById('hl-title');
    var sub = document.getElementById('hl-sub');
    if (title) title.textContent = meta.title;
    if (sub) sub.textContent = meta.sub;
    var pill = document.getElementById('hl-pill');
    if (pill) pill.textContent = store.formatUSD(facts.readyToAssign) + ' Ready to Assign';
    var month = document.getElementById('hl-month');
    if (month) month.value = store.state.currentMonth;
    var runway = document.getElementById('hl-runway');
    var runwaySub = document.getElementById('hl-runway-sub');
    var emergency = facts.goals.filter(function (g) { return g.id === 'emergency'; })[0] || facts.goals[0];
    if (runway && emergency) {
      runway.textContent = (emergency.saved / Math.max(1, facts.needs.planned)).toFixed(1) + ' mo';
      runwaySub.textContent = store.formatUSD(emergency.saved) + ' liquid reserve';
    }
    var budgetBadge = document.getElementById('hl-badge-budget');
    if (budgetBadge) {
      budgetBadge.style.display = facts.overCount > 0 ? '' : 'none';
      budgetBadge.textContent = String(facts.overCount);
    }
    var billsBadge = document.getElementById('hl-badge-bills');
    if (billsBadge) {
      billsBadge.style.display = facts.dueBills.length > 0 ? '' : 'none';
      billsBadge.textContent = String(facts.dueBills.length);
      billsBadge.classList.add('hl-badge-gray');
    }
    var links = document.querySelectorAll('[data-route]');
    for (var i = 0; i < links.length; i++) {
      if (links[i].getAttribute('data-route') === route) links[i].classList.add('hl-active');
      else links[i].classList.remove('hl-active');
    }
  }

  function resolveRender(mod, view) {
    var names = VIEW_RENDER[view] || ['render', 'default'];
    for (var i = 0; i < names.length; i++) {
      if (mod && typeof mod[names[i]] === 'function') return mod[names[i]];
    }
    return null;
  }

  function renderRoute() {
    if (!store || !viewEl) return;
    var route = currentRoute();
    var meta = ROUTES[route];
    var facts = store.buildMonthFacts();
    renderChrome(facts);
    viewEl.innerHTML = '<p class="hl-muted">Loading&hellip;</p>';
    import(VIEW_FILES[meta.view]).then(function (mod) {
      var fn = resolveRender(mod, meta.view);
      if (!fn) {
        viewEl.innerHTML = '<section class="hl-card"><h2>That page is not available</h2><p class="hl-health-note">The ' + meta.title + ' view did not load.</p></section>';
        return;
      }
      viewEl.innerHTML = '';
      fn(viewEl, facts, store);
    }).catch(function (err) {
      viewEl.innerHTML = '<section class="hl-card"><h2>That page did not load</h2><p class="hl-health-note hl-error">' + String(err && err.message ? err.message : err) + '</p></section>';
    });
  }

  function openModal() {
    var veil = document.getElementById('hl-veil');
    if (!veil || !store) return;
    var facts = store.buildMonthFacts();
    var select = document.getElementById('hl-quick-category');
    if (select) {
      select.innerHTML = facts.envelopes.map(function (e) {
        return '<option>' + e.name + '</option>';
      }).join('') + '<option>Paycheck</option>';
    }
    veil.classList.add('hl-open');
    var first = veil.querySelector('input[name="merchant"]');
    if (first) first.focus();
  }

  function closeModal() {
    var veil = document.getElementById('hl-veil');
    if (veil) veil.classList.remove('hl-open');
  }

  function wireEvents() {
    document.addEventListener('click', function (ev) {
      var t = ev.target && ev.target.closest ? ev.target.closest('[data-act]') : null;
      if (!t || !store) return;
      var act = t.getAttribute('data-act');
      var id = t.getAttribute('data-id');
      if (act === 'open-quick-add') { ev.preventDefault(); openModal(); }
      else if (act === 'close-modal') { closeModal(); }
      else if (act === 'cap-minus') { store.adjustEnvelopeCap(id, -10); }
      else if (act === 'cap-plus') { store.adjustEnvelopeCap(id, 10); }
      else if (act === 'rollover') { store.toggleRollover(id); }
      else if (act === 'cover-overages') { store.coverOverages(); toast('Overages covered from unassigned cash.'); }
      else if (act === 'goal-deposit') {
        var card = t.closest('.hl-goal-card');
        var input = card ? card.querySelector('input[type="number"]') : null;
        var amount = input ? Number(input.value) : 0;
        if (amount > 0) {
          store.depositToGoal(id, amount);
          toast('Deposited ' + store.formatUSD(amount) + ' to the goal.');
        }
      }
      var veil = document.getElementById('hl-veil');
      if (veil && ev.target === veil) closeModal();
    });
    document.addEventListener('change', function (ev) {
      var t = ev.target && ev.target.closest ? ev.target.closest('[data-act]') : null;
      if (!t || !store) return;
      var act = t.getAttribute('data-act');
      var id = t.getAttribute('data-id');
      if (act === 'cap-input') { store.setEnvelopeCap(id, Number(t.value)); }
      else if (act === 'toggle-bill') { store.toggleBillPaid(id); }
      else if (act === 'month-select') { store.setMonth(t.value); }
    });
    document.addEventListener('submit', function (ev) {
      var form = ev.target && ev.target.closest ? ev.target.closest('form[data-act]') : null;
      if (!form || !store) return;
      ev.preventDefault();
      var act = form.getAttribute('data-act');
      var data = new FormData(form);
      if (act === 'add-envelope') {
        store.addEnvelope({
          name: data.get('name'),
          group: data.get('group'),
          cap: Number(data.get('cap')),
          rollover: data.get('rollover') === 'on'
        });
        toast('Envelope added.');
        form.reset();
      } else if (act === 'quick-add') {
        var merchant = String(data.get('merchant') || '').trim();
        var amount = Number(data.get('amount'));
        if (!merchant || !(amount > 0)) return;
        store.addTransaction({
          type: data.get('type'),
          date: data.get('date'),
          merchant: merchant,
          amount: amount,
          category: data.get('category'),
          member: data.get('member')
        });
        closeModal();
        toast('Logged ' + store.formatUSD(amount) + ' — ' + merchant + '.');
        form.reset();
      }
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') closeModal();
    });
    window.addEventListener('hashchange', renderRoute);
  }

  function boot() {
    if (booted) return;
    booted = true;
    var style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);
    mount = findMount();
    mount.innerHTML = shellHTML();
    viewEl = document.getElementById('hl-view');
    wireEvents();
    import('./store.js').then(function (mod) {
      store = mod;
      store.subscribe(function () { renderRoute(); });
      renderRoute();
    }).catch(function (err) {
      if (viewEl) {
        viewEl.innerHTML = '<section class="hl-card"><h2>The budget did not load</h2><p class="hl-health-note hl-error">' + String(err && err.message ? err.message : err) + '</p></section>';
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
