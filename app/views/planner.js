// Lazy-loaded Paycheck Splitter, What-If Budget Simulator & Offline CSV/JSON Backup Tools.
import { getMonthSummary, saveBudgetState, fmtCurrency } from '../store.js';

const scenario = { incomeDelta: 0, diningCut: 60, groceriesCut: 40 };

export function exportTransactionsCsv(state) {
  const header = ['Date', 'Merchant', 'Category', 'Type', 'Member', 'Amount'];
  const lines = [
    header.join(','),
    ...state.transactions.map((t) => [
      t.date,
      `"${String(t.merchant).replace(/"/g, '""')}"`,
      t.category,
      t.type,
      t.member,
      t.amount.toFixed(2),
    ].join(',')),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `hearthledger-${state.activeMonth}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export function exportBackupJson(state) {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `hearthledger-backup-${state.activeMonth}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

export function render(container, state, ctx) {
  const summary = getMonthSummary(state);
  const halfBills = state.bills.filter((b) => b.day <= 15).reduce((s, b) => s + b.amount, 0);
  const secondHalfBills = state.bills.filter((b) => b.day > 15).reduce((s, b) => s + b.amount, 0);
  const firstHalfPay = 4210;
  const secondHalfPay = 4210;

  const projIncome = summary.income + scenario.incomeDelta;
  const projOutflows = Math.max(0, summary.totalOutflows - scenario.diningCut - scenario.groceriesCut);
  const projSaved = projIncome - projOutflows;
  const projRate = projIncome > 0 ? (projSaved / projIncome) * 100 : 0;
  const annualGain = (projSaved - summary.netSaved) * 12;

  container.innerHTML = `
    <div class="planner-grid">
      <section class="card">
        <div class="card-head">
          <h2 class="card-title">Biweekly Paycheck Allocation</h2>
          <span class="card-meta">Balances bills across pay periods</span>
        </div>
        <div class="health-list">
          <div class="bill-mini-item">
            <div>
              <span class="bill-mini-title">Pay Period 1 (Nov 1–15)</span>
              <span class="bill-mini-due">Elena $2,410 + Samira $1,800 · Fixed bills ${fmtCurrency(halfBills)}</span>
            </div>
            <span class="tag ${firstHalfPay - halfBills >= 0 ? 'tag-ok' : 'tag-over'} num">${fmtCurrency(firstHalfPay - halfBills)} for groceries &amp; living</span>
          </div>
          <div class="bill-mini-item">
            <div>
              <span class="bill-mini-title">Pay Period 2 (Nov 16–30)</span>
              <span class="bill-mini-due">Elena $2,410 + Samira $1,800 · Fixed bills ${fmtCurrency(secondHalfBills)}</span>
            </div>
            <span class="tag tag-ok num">${fmtCurrency(secondHalfPay - secondHalfBills)} for savings &amp; reserves</span>
          </div>
        </div>
        <p style="margin:12px 0 0;font-size:12.5px;color:#4e5c57">
          <strong>Tip:</strong> Keeping a $1,200 paycheck buffer in checking smooths Period 1 mortgage &amp; childcare drafts while routing Period 2 surplus straight to Emergency &amp; Roof reserves.
        </p>
      </section>

      <section class="card">
        <div class="card-head">
          <h2 class="card-title">What-If Monthly Scenario</h2>
          <span class="tag tag-ok num">${projRate.toFixed(1)}% projected savings</span>
        </div>
        <div class="slider-row">
          <div class="slider-head">
            <label for="sc-income">Monthly Income Change</label>
            <span class="num">${fmtCurrency(scenario.incomeDelta, true)}</span>
          </div>
          <input id="sc-income" type="range" min="-1000" max="1500" step="100" value="${scenario.incomeDelta}">
        </div>
        <div class="slider-row">
          <div class="slider-head">
            <label for="sc-dining">Trim Dining &amp; Coffee</label>
            <span class="num">-${fmtCurrency(scenario.diningCut)} / mo</span>
          </div>
          <input id="sc-dining" type="range" min="0" max="200" step="10" value="${scenario.diningCut}">
        </div>
        <div class="slider-row">
          <div class="slider-head">
            <label for="sc-groc">Meal-Plan Grocery Savings</label>
            <span class="num">-${fmtCurrency(scenario.groceriesCut)} / mo</span>
          </div>
          <input id="sc-groc" type="range" min="0" max="200" step="10" value="${scenario.groceriesCut}">
        </div>
        <div class="bill-mini-item" style="margin-top:6px">
          <span class="bill-mini-title">Projected Annual Savings Impact</span>
          <strong class="num" style="color:#1b4d42;font-size:16px">${fmtCurrency(annualGain, true)} / yr</strong>
        </div>
      </section>

      <section class="card" style="grid-column:1 / -1">
        <div class="card-head">
          <h2 class="card-title">Offline Data Portability &amp; Reset</h2>
          <span class="card-meta">100% private — stored only in your browser</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center">
          <button id="btn-export-csv" class="btn-secondary" type="button">Download Ledger CSV</button>
          <button id="btn-export-json" class="btn-secondary" type="button">Export JSON Backup</button>
          <label class="btn-secondary" style="display:inline-flex;align-items:center;cursor:pointer">
            Restore JSON Backup
            <input id="input-import-json" type="file" accept="application/json" hidden>
          </label>
          <button id="btn-reset-demo" class="btn-danger-sm" type="button" style="margin-left:auto">Reset to Demo Household</button>
        </div>
      </section>
    </div>
  `;

  document.getElementById('sc-income').addEventListener('input', (e) => { scenario.incomeDelta = Number(e.target.value); render(container, state, ctx); });
  document.getElementById('sc-dining').addEventListener('input', (e) => { scenario.diningCut = Number(e.target.value); render(container, state, ctx); });
  document.getElementById('sc-groc').addEventListener('input', (e) => { scenario.groceriesCut = Number(e.target.value); render(container, state, ctx); });

  document.getElementById('btn-export-csv').addEventListener('click', () => {
    exportTransactionsCsv(state);
    ctx.toast('Exported household ledger as CSV.');
  });
  document.getElementById('btn-export-json').addEventListener('click', () => {
    exportBackupJson(state);
    ctx.toast('Exported full JSON backup.');
  });
  document.getElementById('input-import-json').addEventListener('change', async (ev) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!Array.isArray(parsed.envelopes) || !Array.isArray(parsed.transactions)) throw new Error('Invalid backup format');
      saveBudgetState(parsed);
      ctx.commit(parsed, 'Restored household budget backup.');
    } catch {
      ctx.toast('Could not restore file — invalid JSON backup.');
    }
  });
  document.getElementById('btn-reset-demo').addEventListener('click', () => ctx.resetDemo());
}
