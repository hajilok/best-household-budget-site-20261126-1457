// Lazy-loaded Transactions Ledger page: multi-filter search, inline add, member split, and delete.
import {
  getMonthTransactions,
  addTransaction,
  deleteTransaction,
  fmtCurrency,
} from '../store.js';

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
}

const filters = { query: '', category: 'all', member: 'all', type: 'all' };

export function filterTransactions(txs) {
  const q = filters.query.trim().toLowerCase();
  return txs.filter((t) => {
    if (filters.type !== 'all' && t.type !== filters.type) return false;
    if (filters.member !== 'all' && t.member !== filters.member) return false;
    if (filters.category !== 'all' && t.category !== filters.category) return false;
    if (q && !t.merchant.toLowerCase().includes(q) && !t.category.toLowerCase().includes(q)) return false;
    return true;
  });
}

export function render(container, state, ctx) {
  const monthTxs = getMonthTransactions(state);
  const visible = filterTransactions(monthTxs);
  const envMap = new Map(state.envelopes.map((e) => [e.id, e]));

  const filteredIn = visible.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const filteredOut = visible.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  const catOptions = state.envelopes
    .map((e) => `<option value="${e.id}"${filters.category === e.id ? ' selected' : ''}>${escapeHtml(e.name)}</option>`)
    .join('');

  const rows = visible.map((tx) => {
    const env = envMap.get(tx.category);
    const catLabel = tx.type === 'income' ? 'Income' : env ? env.name : tx.category;
    const dotColor = tx.type === 'income' ? '#257a5b' : env ? env.color : '#6c7974';
    return `
      <tr>
        <td class="num" style="white-space:nowrap;color:#5b6863">${escapeHtml(tx.date)}</td>
        <td style="font-weight:700">${escapeHtml(tx.merchant)}</td>
        <td><span class="health-name" style="font-weight:600;font-size:12.5px"><span class="cat-dot" style="background:${dotColor}"></span>${escapeHtml(catLabel)}</span></td>
        <td><span class="tag tag-neutral">${escapeHtml(tx.member)}</span></td>
        <td class="num ${tx.type === 'income' ? 'amt-income' : 'amt-expense'}">${tx.type === 'income' ? fmtCurrency(tx.amount, true) : fmtCurrency(-tx.amount)}</td>
        <td class="num"><button class="btn-danger-sm" type="button" data-del-tx="${tx.id}" aria-label="Delete ${escapeHtml(tx.merchant)}">Remove</button></td>
      </tr>
    `;
  }).join('');

  container.innerHTML = `
    <section class="card" style="margin-bottom:14px">
      <div class="card-head">
        <h2 class="card-title">Quick-Log Entry</h2>
        <span class="card-meta">Updates Overview, Budget Envelopes &amp; Cash Flow live</span>
      </div>
      <form id="inline-tx-form" class="filter-bar" style="margin-bottom:0">
        <select class="select-control" name="type">
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
        <input class="input-control" name="date" type="date" value="${state.activeMonth}-26" required>
        <input class="input-control grow" name="merchant" type="text" placeholder="Merchant or paycheck source" required maxlength="80">
        <input class="input-control" name="amount" type="number" step="0.01" min="0.01" placeholder="$ Amount" required style="width:110px">
        <select class="select-control" name="category">
          ${state.envelopes.map((e) => `<option value="${e.id}">${escapeHtml(e.name)}</option>`).join('')}
        </select>
        <select class="select-control" name="member">
          <option value="Shared">Shared</option>
          <option value="Elena">Elena</option>
          <option value="Samira">Samira</option>
        </select>
        <button class="btn-primary" type="submit">Add</button>
      </form>
    </section>

    <section class="card">
      <div class="card-head">
        <h2 class="card-title">Ledger (${visible.length} entries)</h2>
        <span class="card-meta num">Inflows ${fmtCurrency(filteredIn)} · Outflows ${fmtCurrency(filteredOut)} · Net ${fmtCurrency(filteredIn - filteredOut, true)}</span>
      </div>

      <div class="filter-bar">
        <input id="tx-search" class="input-control grow" type="search" value="${escapeHtml(filters.query)}" placeholder="Search merchant or category...">
        <select id="tx-cat-filter" class="select-control" aria-label="Filter by category">
          <option value="all">All Categories</option>
          <option value="income"${filters.category === 'income' ? ' selected' : ''}>Income</option>
          ${catOptions}
        </select>
        <select id="tx-member-filter" class="select-control" aria-label="Filter by member">
          <option value="all">All Members</option>
          <option value="Shared"${filters.member === 'Shared' ? ' selected' : ''}>Shared</option>
          <option value="Elena"${filters.member === 'Elena' ? ' selected' : ''}>Elena</option>
          <option value="Samira"${filters.member === 'Samira' ? ' selected' : ''}>Samira</option>
        </select>
        <select id="tx-type-filter" class="select-control" aria-label="Filter by type">
          <option value="all"${filters.type === 'all' ? ' selected' : ''}>All Types</option>
          <option value="expense"${filters.type === 'expense' ? ' selected' : ''}>Expenses Only</option>
          <option value="income"${filters.type === 'income' ? ' selected' : ''}>Income Only</option>
        </select>
      </div>

      <div class="data-table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Merchant / Source</th>
              <th>Category</th>
              <th>Member</th>
              <th class="num">Amount</th>
              <th class="num">Action</th>
            </tr>
          </thead>
          <tbody>
            ${rows || '<tr><td colspan="6" style="text-align:center;padding:24px;color:#6c7974">No transactions match the current filters.</td></tr>'}
          </tbody>
        </table>
      </div>
    </section>
  `;

  document.getElementById('inline-tx-form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const fd = new FormData(ev.currentTarget);
    const amount = Number(fd.get('amount'));
    if (!Number.isFinite(amount) || amount <= 0) return;
    const next = addTransaction(state, {
      type: String(fd.get('type')),
      date: String(fd.get('date')),
      merchant: String(fd.get('merchant')),
      amount,
      category: String(fd.get('category')),
      member: String(fd.get('member')),
    });
    ctx.commit(next, `Added ${fmtCurrency(amount)} entry.`);
  });

  const reRender = () => render(container, state, ctx);
  document.getElementById('tx-search').addEventListener('input', (ev) => {
    filters.query = ev.target.value;
    reRender();
    const el = document.getElementById('tx-search');
    if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  });
  document.getElementById('tx-cat-filter').addEventListener('change', (ev) => { filters.category = ev.target.value; reRender(); });
  document.getElementById('tx-member-filter').addEventListener('change', (ev) => { filters.member = ev.target.value; reRender(); });
  document.getElementById('tx-type-filter').addEventListener('change', (ev) => { filters.type = ev.target.value; reRender(); });

  container.querySelectorAll('[data-del-tx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-del-tx');
      ctx.commit(deleteTransaction(state, id), 'Transaction removed from ledger.');
    });
  });
}
