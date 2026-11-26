// main.js — Hearth & Ledger's controller: routing, state and every control.
// State lives in localStorage (STORE_KEY) so edits survive reloads; the seed in
// data.js is only used on the very first visit. Hash routes: #/dashboard,
// #/transactions, #/budgets, #/goals, #/bills, #/reports.

import { CATEGORIES, STORE_KEY, seedState } from './data.js';
import { drawDonut, drawGroupedBars } from './charts.js';
import {
  categoryById, esc, money, money0, monthIncome, monthSpent,
  renderBills, renderBudgets, renderDashboard, renderGoals,
  renderReports, renderTransactions, spentByCategory,
} from './views.js';

const app = document.getElementById('app');
const ROUTES = ['dashboard', 'transactions', 'budgets', 'goals', 'bills', 'reports'];

// ---------- state ----------
function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions)) return seedState();
    return parsed;
  } catch {
    return seedState();
  }
}

let state = loadState();

function saveState() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch {
    // Private mode or full storage: the site still works for this visit.
  }
}

let txFilter = { category: 'all', type: 'all', query: '' };

// ---------- routing ----------
function currentRoute() {
  const hash = location.hash.replace(/^#\/?/, '').split('?')[0];
  return ROUTES.includes(hash) ? hash : 'dashboard';
}

function render() {
  const route = currentRoute();
  document.querySelectorAll('.mainnav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.route === route);
  });

  if (route === 'dashboard') app.innerHTML = renderDashboard(state);
  else if (route === 'transactions') app.innerHTML = renderTransactions(state, txFilter);
  else if (route === 'budgets') app.innerHTML = renderBudgets(state);
  else if (route === 'goals') app.innerHTML = renderGoals(state);
  else if (route === 'bills') app.innerHTML = renderBills(state);
  else app.innerHTML = renderReports(state);

  paintCharts(route);
  window.scrollTo(0, 0);
}

function paintCharts(route) {
  if (route === 'dashboard') {
    const canvas = document.getElementById('donutChart');
    if (!canvas) return;
    const byCat = spentByCategory(state);
    const slices = [...byCat.entries()]
      .filter(([, v]) => v > 0)
      .sort((a, b) => b[1] - a[1])
      .map(([id, value]) => ({ ...categoryById(id), value }));
    drawDonut(canvas, slices);
  }
  if (route === 'reports') {
    const canvas = document.getElementById('historyChart');
    if (!canvas) return;
    drawGroupedBars(canvas, historyGroups());
  }
}

function historyGroups() {
  // November is live: its bars come from the real transactions.
  const months = [
    { label: 'Jun', income: 7420, spent: 4810 },
    { label: 'Jul', income: 7580, spent: 5340 },
    { label: 'Aug', income: 7490, spent: 6120 },
    { label: 'Sep', income: 7610, spent: 4980 },
    { label: 'Oct', income: 7580, spent: 5160 },
    { label: 'Nov', income: monthIncome(state), spent: monthSpent(state) },
  ];
  return months;
}

// ---------- transaction dialog ----------
const txDialog = document.getElementById('txDialog');
const txForm = document.getElementById('txForm');

function fillCategorySelect(select, selected) {
  select.innerHTML = CATEGORIES.map((c) =>
    `<option value="${c.id}" ${c.id === selected ? 'selected' : ''}>${esc(c.name)}</option>`).join('');
}

function openTxDialog(existing) {
  fillCategorySelect(document.getElementById('txCategory'), existing ? existing.category : 'groceries');
  document.getElementById('txDialogTitle').textContent = existing ? 'Edit transaction' : 'Add transaction';
  document.getElementById('txId').value = existing ? existing.id : '';
  document.getElementById('txDate').value = existing ? existing.date : '2026-11-26';
  document.getElementById('txDesc').value = existing ? existing.desc : '';
  document.getElementById('txType').value = existing ? existing.type : 'expense';
  document.getElementById('txAmount').value = existing ? existing.amount : '';
  txDialog.showModal();
}

txForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const id = document.getElementById('txId').value;
  const entry = {
    id: id || 't' + Date.now().toString(36),
    date: document.getElementById('txDate').value,
    desc: document.getElementById('txDesc').value.trim(),
    category: document.getElementById('txCategory').value,
    type: document.getElementById('txType').value,
    amount: Math.round(Number(document.getElementById('txAmount').value) * 100) / 100,
  };
  if (!entry.desc || !entry.date || !(entry.amount > 0)) return;
  if (id) {
    const i = state.transactions.findIndex((t) => t.id === id);
    if (i !== -1) state.transactions[i] = entry;
  } else {
    state.transactions.unshift(entry);
  }
  saveState();
  txDialog.close();
  render();
});

document.getElementById('txCancel').addEventListener('click', () => txDialog.close());
document.getElementById('quickAddBtn').addEventListener('click', () => openTxDialog(null));

// ---------- goal dialog ----------
const goalDialog = document.getElementById('goalDialog');
const goalForm = document.getElementById('goalForm');

function openGoalDialog(goal) {
  document.getElementById('goalId').value = goal.id;
  document.getElementById('goalHint').textContent =
    `${goal.name}: ${money0(goal.saved)} saved of ${money0(goal.target)} — ${money0(Math.max(0, goal.target - goal.saved))} to go.`;
  document.getElementById('goalAmount').value = '';
  goalDialog.showModal();
}

goalForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const goal = state.goals.find((g) => g.id === document.getElementById('goalId').value);
  const amount = Math.round(Number(document.getElementById('goalAmount').value) * 100) / 100;
  if (!goal || !(amount > 0)) return;
  goal.saved = Math.round((goal.saved + amount) * 100) / 100;
  saveState();
  goalDialog.close();
  render();
});

document.getElementById('goalCancel').addEventListener('click', () => goalDialog.close());

// ---------- bill dialog ----------
const billDialog = document.getElementById('billDialog');
const billForm = document.getElementById('billForm');
fillCategorySelect(document.getElementById('billCategory'), 'utilities');

billForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const bill = {
    id: 'bill-' + Date.now().toString(36),
    name: document.getElementById('billName').value.trim(),
    amount: Math.round(Number(document.getElementById('billAmount').value) * 100) / 100,
    day: Math.min(28, Math.max(1, Number(document.getElementById('billDay').value) || 1)),
    category: document.getElementById('billCategory').value,
    paid: false,
  };
  if (!bill.name || !(bill.amount > 0)) return;
  state.bills.push(bill);
  saveState();
  billDialog.close();
  render();
});

document.getElementById('billCancel').addEventListener('click', () => billDialog.close());

// ---------- delegated clicks ----------
app.addEventListener('click', (event) => {
  const target = event.target.closest('[data-edit-tx], [data-delete-tx], [data-add-goal], [data-withdraw-goal], [data-pay-bill], #addTxBtn, #addBillBtn, #resetDataBtn, [data-cat-chip]');
  if (!target) return;

  if (target.id === 'addTxBtn') { openTxDialog(null); return; }
  if (target.id === 'addBillBtn') { billDialog.showModal(); return; }

  if (target.id === 'resetDataBtn') {
    if (window.confirm('Reset all demo data to the original November figures? Your changes will be lost.')) {
      state = seedState();
      saveState();
      render();
    }
    return;
  }

  const editId = target.dataset.editTx;
  if (editId) {
    const tx = state.transactions.find((t) => t.id === editId);
    if (tx) openTxDialog(tx);
    return;
  }

  const deleteId = target.dataset.deleteTx;
  if (deleteId) {
    const tx = state.transactions.find((t) => t.id === deleteId);
    if (tx && window.confirm(`Delete “${tx.desc}” (${money(tx.amount)})?`)) {
      state.transactions = state.transactions.filter((t) => t.id !== deleteId);
      saveState();
      render();
    }
    return;
  }

  const goalId = target.dataset.addGoal;
  if (goalId) {
    const goal = state.goals.find((g) => g.id === goalId);
    if (goal) openGoalDialog(goal);
    return;
  }

  const withdrawId = target.dataset.withdrawGoal;
  if (withdrawId) {
    const goal = state.goals.find((g) => g.id === withdrawId);
    if (goal && window.confirm(`Take $50 out of “${goal.name}”?`)) {
      goal.saved = Math.max(0, Math.round((goal.saved - 50) * 100) / 100);
      saveState();
      render();
    }
    return;
  }

  const billId = target.dataset.payBill;
  if (billId) {
    const bill = state.bills.find((b) => b.id === billId);
    if (bill) {
      bill.paid = true;
      saveState();
      render();
    }
    return;
  }

  const chip = target.dataset.catChip;
  if (chip) {
    txFilter.category = chip;
    render();
  }
});

// ---------- delegated input (filters, budget limits) ----------
app.addEventListener('input', (event) => {
  if (event.target.id === 'txSearch') {
    txFilter.query = event.target.value;
    const pos = event.target.selectionStart;
    render();
    const box = document.getElementById('txSearch');
    if (box) { box.focus(); box.setSelectionRange(pos, pos); }
  }
});

app.addEventListener('change', (event) => {
  if (event.target.id === 'txTypeFilter') {
    txFilter.type = event.target.value;
    render();
  }
  const limitCat = event.target.dataset && event.target.dataset.budgetLimit;
  if (limitCat) {
    const budget = state.budgets.find((b) => b.category === limitCat);
    const value = Math.max(0, Math.round(Number(event.target.value) || 0));
    if (budget) {
      budget.limit = value;
      saveState();
      render();
    }
  }
});

window.addEventListener('hashchange', render);

// First paint. A missing route (or none) lands on the dashboard.
if (!location.hash) history.replaceState(null, '', '#/dashboard');
render();
