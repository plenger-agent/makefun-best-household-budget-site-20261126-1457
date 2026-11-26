// views.js — renders every section of Hearth & Ledger from the household state.
// Each render function returns HTML for one hash route; main.js inserts it and
// wires up the controls. Figures come from state.transactions, never from thin air.

import { CATEGORIES, INCOME_PLAN, MONTHLY_HISTORY, MONTH_LABEL } from './data.js';

export function money(n) {
  return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function money0(n) {
  return '$' + Math.round(Number(n)).toLocaleString('en-US');
}

export function esc(s) {
  return String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || { id, name: 'Other', color: '#8a8a7a' };
}

export function monthIncome(state) {
  return state.transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function monthSpent(state) {
  return state.transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function spentByCategory(state) {
  const map = new Map(CATEGORIES.map((c) => [c.id, 0]));
  for (const t of state.transactions) {
    if (t.type === 'expense') map.set(t.category, (map.get(t.category) || 0) + t.amount);
  }
  return map;
}

export function plannedIncome() {
  return INCOME_PLAN.reduce((sum, row) => sum + row.amount, 0);
}

export function pageHead(title, lede, actionHtml = '') {
  return `<div class="page-head"><div><h1>${title}</h1><p class="lede">${lede}</p></div>${actionHtml}</div>`;
}

export function renderDashboard(state) {
  const income = monthIncome(state);
  const spent = monthSpent(state);
  const left = income - spent;
  const planned = plannedIncome();
  const savedRate = income > 0 ? Math.max(0, Math.round(((income - spent) / income) * 100)) : 0;
  const byCat = spentByCategory(state);
  const topCats = [...byCat.entries()]
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
  const recent = [...state.transactions]
    .sort((a, b) => (b.date + b.id).localeCompare(a.date + a.id))
    .slice(0, 6);
  const unpaid = state.bills.filter((b) => !b.paid);
  const nextBill = unpaid.sort((a, b) => a.day - b.day)[0];
  const overBudget = state.budgets
    .map((b) => ({ ...b, spent: byCat.get(b.category) || 0 }))
    .filter((b) => b.spent > b.limit);

  const donutSlices = topCats.map(([id, value]) => ({ ...categoryById(id), value }));
  const legend = topCats
    .map(([id, value]) => {
      const cat = categoryById(id);
      const pct = spent > 0 ? Math.round((value / spent) * 100) : 0;
      return `<li><span><span class="swatch" style="background:${cat.color}"></span>${esc(cat.name)}</span><span><b>${money0(value)}</b> <span class="pct">${pct}%</span></span></li>`;
    })
    .join('');

  return `
  ${pageHead('Good evening, Marlowe household', `Here is ${MONTH_LABEL} so far — what came in, what went out, and what is left for the rest of the month.`, `<a class="btn btn-primary" href="#/transactions">See all transactions</a>`)}
  <section class="grid grid-4" aria-label="Month at a glance">
    <div class="card stat"><div class="label">Income so far</div><div class="value income">${money0(income)}</div><div class="sub">of ${money0(planned)} expected this month</div></div>
    <div class="card stat"><div class="label">Spent so far</div><div class="value spending">${money0(spent)}</div><div class="sub">${state.transactions.filter((t) => t.type === 'expense').length} expenses recorded</div></div>
    <div class="card stat accent"><div class="label">Left to spend</div><div class="value">${money0(left)}</div><div class="sub">Keep <b>${money0(left / 5)}</b> a week to stay on track</div></div>
    <div class="card stat"><div class="label">Saving rate</div><div class="value">${savedRate}%</div><div class="sub">Household target: <b>20%</b> — ${savedRate >= 20 ? 'on target' : 'below target'}</div></div>
  </section>
  <section class="grid grid-2-1" style="margin-top:1rem">
    <div class="card">
      <h2>Where the money went <a class="more-link" href="#/budgets">Budgets →</a></h2>
      <div class="chart-wrap">
        <canvas id="donutChart" width="220" height="220" role="img" aria-label="Donut chart of spending by category"></canvas>
        <ul class="legend">${legend}</ul>
      </div>
      ${overBudget.length ? `<p class="insight warn"><b>${overBudget.length} budget${overBudget.length > 1 ? 's' : ''} over the line:</b> ${overBudget.map((b) => esc(categoryById(b.category).name) + ' is ' + money0(b.spent - b.limit) + ' over').join(', ')}. See the Budgets page for the full picture.</p>` : `<p class="insight good">Every category is still inside its budget for ${MONTH_LABEL}.</p>`}
    </div>
    <div class="card">
      <h2>Coming up</h2>
      ${nextBill ? `<p><b>Next bill:</b> ${esc(nextBill.name)} — <b>${money(nextBill.amount)}</b>, due day ${nextBill.day} of the month.</p>` : '<p>All bills are paid for this month. Well done.</p>'}
      <ul class="list-plain">
        ${unpaid.slice(0, 4).map((b) => `<li><span>${esc(b.name)} <span class="meta">due day ${b.day}</span></span><span class="amount">${money(b.amount)}</span></li>`).join('') || '<li>Nothing outstanding.</li>'}
      </ul>
      <p><a href="#/bills">All bills →</a></p>
      <h3 style="margin-top:1rem">Savings goals</h3>
      <ul class="list-plain">
        ${state.goals.map((g) => `<li><span>${esc(g.name)}</span><span class="amount">${money0(g.saved)} of ${money0(g.target)}</span></li>`).join('')}
      </ul>
      <p><a href="#/goals">Savings goals →</a></p>
    </div>
  </section>
  <section class="card" style="margin-top:1rem">
    <h2>Recent transactions <a class="more-link" href="#/transactions">All transactions →</a></h2>
    ${txTable(recent, false)}
  </section>`;
}

export function txTable(rows, withActions) {
  if (!rows.length) return '<p class="empty">No transactions match. Try clearing the filters, or add one.</p>';
  return `<div style="overflow-x:auto"><table>
    <thead><tr><th>Date</th><th>Description</th><th class="hide-phone">Category</th><th class="num">Amount</th>${withActions ? '<th><span class="sr-only">Actions</span></th>' : ''}</tr></thead>
    <tbody>
    ${rows.map((t) => {
      const cat = categoryById(t.category);
      return `<tr>
        <td>${esc(t.date)}</td>
        <td>${esc(t.desc)}</td>
        <td class="hide-phone"><span class="cat-dot" style="background:${cat.color}"></span>${esc(cat.name)}</td>
        <td class="num ${t.type === 'income' ? 'amount-in' : 'amount-out'}">${t.type === 'income' ? '+' : '−'}${money(t.amount)}</td>
        ${withActions ? `<td class="row-actions"><button class="icon-btn" data-edit-tx="${t.id}" type="button">Edit</button><button class="icon-btn danger" data-delete-tx="${t.id}" type="button">Delete</button></td>` : ''}
      </tr>`;
    }).join('')}
    </tbody></table></div>`;
}

export function renderTransactions(state, filter) {
  const byCat = spentByCategory(state);
  let rows = [...state.transactions].sort((a, b) => (b.date + b.id).localeCompare(a.date + a.id));
  if (filter.category && filter.category !== 'all') rows = rows.filter((t) => t.category === filter.category);
  if (filter.type && filter.type !== 'all') rows = rows.filter((t) => t.type === filter.type);
  if (filter.query) {
    const q = filter.query.toLowerCase();
    rows = rows.filter((t) => t.desc.toLowerCase().includes(q));
  }
  const totalIn = rows.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const totalOut = rows.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

  const chips = [{ id: 'all', name: 'All categories' }, ...CATEGORIES]
    .map((c) => `<button type="button" class="chip" data-cat-chip="${c.id}" aria-pressed="${(filter.category || 'all') === c.id}">${esc(c.name)}</button>`)
    .join('');

  return `
  ${pageHead('Transactions', `${state.transactions.length} transactions in ${MONTH_LABEL}. Add, edit or delete any of them — the dashboard, budgets and reports update at once.`, `<button class="btn btn-primary" id="addTxBtn" type="button">+ Add transaction</button>`)}
  <section class="card">
    <div class="toolbar">
      <label>Search <input type="text" id="txSearch" placeholder="Search descriptions…" value="${esc(filter.query || '')}"></label>
      <label>Type
        <select id="txTypeFilter">
          <option value="all" ${filter.type === 'all' ? 'selected' : ''}>Income &amp; expenses</option>
          <option value="expense" ${filter.type === 'expense' ? 'selected' : ''}>Expenses only</option>
          <option value="income" ${filter.type === 'income' ? 'selected' : ''}>Income only</option>
        </select>
      </label>
    </div>
    <div class="filter-chips" role="group" aria-label="Filter by category">${chips}</div>
    <p><b>${rows.length}</b> shown · income <span class="amount-in">${money(totalIn)}</span> · spending <b>${money(totalOut)}</b></p>
    ${txTable(rows, true)}
  </section>`;
}

export function renderBudgets(state) {
  const byCat = spentByCategory(state);
  const totalLimit = state.budgets.reduce((s, b) => s + b.limit, 0);
  const totalSpent = [...byCat.values()].reduce((s, v) => s + v, 0);
  const rows = state.budgets.map((b) => {
    const cat = categoryById(b.category);
    const spent = byCat.get(b.category) || 0;
    const pct = b.limit > 0 ? Math.round((spent / b.limit) * 100) : 0;
    const left = b.limit - spent;
    const cls = pct > 100 ? 'over' : pct >= 80 ? 'warn' : '';
    const bar = `<div class="bar" role="img" aria-label="${esc(cat.name)} budget ${pct} percent used"><span class="${cls}" style="width:${Math.min(100, pct)}%"></span></div>`;
    return `<div class="budget-row">
      <div class="row-top"><span><span class="cat-dot" style="background:${cat.color}"></span>${esc(cat.name)}</span><span class="spent ${left < 0 ? 'over' : ''}">${money0(spent)} <span style="color:var(--ink-soft);font-weight:400">of ${money0(b.limit)}</span></span></div>
      ${bar}
      <div class="row-sub"><span>${pct}% used</span><span>${left >= 0 ? money0(left) + ' left' : money0(-left) + ' over budget'}</span></div>
      <div class="row-sub"><label style="margin:.4rem 0 0">Monthly limit (USD) <input type="number" min="0" step="5" value="${b.limit}" data-budget-limit="${b.category}" style="display:inline-block;width:7rem"></label></div>
    </div>`;
  }).join('');

  return `
  ${pageHead('Budgets', `The Marlowe household plans <b>${money0(totalLimit)}</b> of spending for ${MONTH_LABEL} across ${state.budgets.length} categories, and has spent <b>${money0(totalSpent)}</b> so far. Change any limit below and it sticks.`)}
  <section class="grid grid-2-1">
    <div class="card"><h2>Category budgets</h2>${rows}</div>
    <div>
      <div class="card">
        <h2>How budgeting works here</h2>
        <p>Every dollar of the month gets a job before the month starts. Groceries and housing are fixed; fun money is capped so a good week never eats the savings.</p>
        <ul class="list-plain">
          <li><span>Planned spending</span><span class="amount">${money0(totalLimit)}</span></li>
          <li><span>Spent so far</span><span class="amount">${money0(totalSpent)}</span></li>
          <li><span>Still in the plan</span><span class="amount">${money0(Math.max(0, totalLimit - totalSpent))}</span></li>
        </ul>
      </div>
      <div class="card" style="margin-top:1rem">
        <h2>Budget tips that work</h2>
        <p class="insight">Shop once a week with a list — the Marlowes cut grocery overspend by a third this way.</p>
        <p class="insight">Give every category a number, even “fun”. A capped fun budget is spent happily; an uncapped one is regretted.</p>
        <p class="insight warn">Dining out is the leak to watch: small meals add up faster than any single big bill.</p>
      </div>
    </div>
  </section>`;
}

export function renderGoals(state) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const cards = state.goals.map((g) => {
    const pct = g.target > 0 ? Math.round((g.saved / g.target) * 100) : 0;
    const remaining = Math.max(0, g.target - g.saved);
    return `<article class="card goal-card ${pct >= 100 ? 'done' : ''}">
      <div class="goal-top"><h2>${esc(g.name)}</h2><span class="goal-amount">${money0(g.saved)}</span></div>
      <p class="goal-target">of ${money0(g.target)} target</p>
      <div class="bar" role="img" aria-label="${esc(g.name)} ${pct} percent funded"><span class="goal" style="width:${Math.min(100, pct)}%"></span></div>
      <div class="goal-sub"><span>${pct}% funded</span><span>${remaining > 0 ? money0(remaining) + ' to go' : 'Goal reached — well done!'}</span></div>
      <p>${esc(g.note)}</p>
      <div class="goal-actions">
        <button class="btn btn-primary btn-small" data-add-goal="${g.id}" type="button">+ Add money</button>
        ${g.saved > 0 ? `<button class="btn btn-ghost btn-small" data-withdraw-goal="${g.id}" type="button">Withdraw $50</button>` : ''}
      </div>
    </article>`;
  }).join('');

  return `
  ${pageHead('Savings goals', `Three things the Marlowes are saving for, with <b>${money0(totalSaved)}</b> put aside toward <b>${money0(totalTarget)}</b> in total. Add money whenever there is some to spare.`)}
  <section class="grid grid-3">${cards}</section>
  <section class="card" style="margin-top:1rem">
    <h2>How the household saves</h2>
    <p>On payday, $500 moves to the emergency fund before anything else is spent — “pay yourself first”, as Maya puts it. Whatever is left at the end of the month is split between the car fund and the holiday jar. The emergency fund is never touched for holidays or treats.</p>
    <p class="insight good">At the current pace the emergency fund reaches its $6,000 target in about 4 months, and the holiday jar is ready for booking by May.</p>
  </section>`;
}

export function renderBills(state) {
  const today = 26; // demo "today" inside November 2026, matching the seed data
  const unpaid = state.bills.filter((b) => !b.paid);
  const paid = state.bills.filter((b) => b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const paidTotal = paid.reduce((s, b) => s + b.amount, 0);
  const overdue = unpaid.filter((b) => b.day < today);

  const row = (b) => {
    const cat = categoryById(b.category);
    const isOverdue = !b.paid && b.day < today;
    return `<div class="bill-row">
      <div><div class="bill-name">${esc(b.name)}</div><div class="bill-meta"><span class="cat-dot" style="background:${cat.color}"></span>${esc(cat.name)} · due day ${b.day} of the month</div></div>
      <div style="display:flex;align-items:center;gap:.6rem">
        <span class="amount">${money(b.amount)}</span>
        ${b.paid
          ? '<span class="paid-tag">Paid ✓</span>'
          : `<span class="due-tag ${isOverdue ? 'overdue' : ''}">${isOverdue ? 'Overdue' : 'Due day ' + b.day}</span>
             <button class="btn btn-primary btn-small" data-pay-bill="${b.id}" type="button">Mark paid</button>`}
      </div>
    </div>`;
  };

  return `
  ${pageHead('Bills', `Recurring bills for ${MONTH_LABEL}: <b>${money0(paidTotal)}</b> already paid, <b>${money0(unpaidTotal)}</b> still to go. Mark each one paid as it leaves the account.`, `<button class="btn btn-primary" id="addBillBtn" type="button">+ Add a bill</button>`)}
  ${overdue.length ? `<p class="insight warn"><b>${overdue.length} bill${overdue.length > 1 ? 's are' : ' is'} overdue:</b> ${overdue.map((b) => esc(b.name)).join(', ')}. Pay them before any new spending.</p>` : ''}
  <section class="grid grid-2">
    <div class="card"><h2>Still to pay (${unpaid.length})</h2>${unpaid.length ? unpaid.map(row).join('') : '<p class="empty">Everything is paid. Enjoy the quiet.</p>'}</div>
    <div class="card"><h2>Paid this month (${paid.length})</h2>${paid.length ? paid.map(row).join('') : '<p class="empty">Nothing paid yet this month.</p>'}</div>
  </section>
  <section class="card" style="margin-top:1rem">
    <h2>Never miss a bill</h2>
    <p>Rent, utilities and insurance leave the account by standing order on the 1st, so the fixed costs are settled before the month begins. The rest are checked here every Sunday evening — five minutes, no surprises.</p>
  </section>`;
}

export function renderReports(state) {
  const spent = monthSpent(state);
  const income = monthIncome(state);
  const history = MONTHLY_HISTORY.map((m) => (m.month === 'Nov 2026' ? { ...m, income, spent } : m));
  const avgSpent = Math.round(history.slice(0, 5).reduce((s, m) => s + m.spent, 0) / 5);
  const byCat = spentByCategory(state);
  const topCat = [...byCat.entries()].sort((a, b) => b[1] - a[1])[0];
  const dining = byCat.get('dining') || 0;

  const rows = history.map((m) => {
    const saved = m.income - m.spent;
    return `<tr><td>${esc(m.month)}</td><td class="num amount-in">${money0(m.income)}</td><td class="num">${money0(m.spent)}</td><td class="num ${saved >= 0 ? 'amount-in' : ''}">${saved >= 0 ? '+' : '−'}${money0(Math.abs(saved))}</td></tr>`;
  }).join('');

  return `
  ${pageHead('Reports', `Six months of the Marlowe household, side by side. November is still running — its figures come straight from the transactions you see on this site.`)}
  <section class="grid grid-2">
    <div class="card">
      <h2>Income vs spending</h2>
      <canvas id="historyChart" class="chart" width="560" height="260" role="img" aria-label="Bar chart of income and spending for the last six months"></canvas>
      <p style="font-size:.88rem;color:var(--ink-soft)"><span style="color:#1e4d3b">■</span> Income &nbsp; <span style="color:#c96f3f">■</span> Spending</p>
    </div>
    <div class="card">
      <h2>Month by month</h2>
      <table>
        <thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spent</th><th class="num">Saved</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  </section>
  <section class="card" style="margin-top:1rem">
    <h2>What November is telling us</h2>
    <p class="insight ${spent <= avgSpent ? 'good' : 'warn'}">November spending so far is <b>${money0(spent)}</b> against a five-month average of <b>${money0(avgSpent)}</b> — ${spent <= avgSpent ? 'below average, keep it up.' : 'above average, mostly from one-off costs.'}</p>
    <p class="insight">The biggest category this month is <b>${esc(categoryById(topCat[0]).name)}</b> at <b>${money0(topCat[1])}</b>. Housing always leads; the number to watch is what follows it.</p>
    <p class="insight ${dining > 200 ? 'warn' : ''}">Dining out stands at <b>${money0(dining)}</b> of a $240 budget. ${dining > 200 ? 'Cooking at home for the last week of the month would bring it back inside the plan.' : 'Inside the plan with room for one more family meal out.'}</p>
    <p class="insight good">Saving rate this month: <b>${income > 0 ? Math.round(((income - spent) / income) * 100) : 0}%</b>. The household rule is 20% — anything above it goes straight to the emergency fund.</p>
  </section>
  <section class="card" style="margin-top:1rem">
    <h2>Start over</h2>
    <p>Reset the demo data to the original November figures. Your changes are stored in this browser only, so this is the only way back.</p>
    <button class="btn btn-ghost" id="resetDataBtn" type="button">Reset demo data</button>
  </section>`;
}
