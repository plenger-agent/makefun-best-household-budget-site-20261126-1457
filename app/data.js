// Seed data for Hearth & Ledger: the Marlowe household's November 2026 budget.
// All figures are invented sample data for a demo household of four.
// Currency is USD. Stored in localStorage under STORE_KEY; edit freely in the app.

export const STORE_KEY = 'hearth-ledger-v1';
export const MONTH_LABEL = 'November 2026';
export const MONTH_ID = '2026-11';

export const CATEGORIES = [
  { id: 'groceries', name: 'Groceries', color: '#1e4d3b' },
  { id: 'dining', name: 'Dining out', color: '#c96f3f' },
  { id: 'housing', name: 'Housing', color: '#5b7a8c' },
  { id: 'transport', name: 'Transport', color: '#d9a441' },
  { id: 'utilities', name: 'Utilities', color: '#7fa08b' },
  { id: 'kids', name: 'Kids & school', color: '#8a6fb8' },
  { id: 'health', name: 'Health', color: '#4a9a8c' },
  { id: 'fun', name: 'Fun & leisure', color: '#d4697a' },
  { id: 'pets', name: 'Pets', color: '#a0714f' },
  { id: 'other', name: 'Other', color: '#8a8a7a' },
];

export const BUDGETS = [
  { category: 'groceries', limit: 720 },
  { category: 'dining', limit: 240 },
  { category: 'housing', limit: 1650 },
  { category: 'transport', limit: 380 },
  { category: 'utilities', limit: 310 },
  { category: 'kids', limit: 420 },
  { category: 'health', limit: 200 },
  { category: 'fun', limit: 180 },
  { category: 'pets', limit: 90 },
  { category: 'other', limit: 150 },
];

// Monthly income for the household: two salaries plus a small side income.
export const INCOME_PLAN = [
  { name: 'Maya — teaching salary', amount: 3850 },
  { name: 'Daniel — workshop salary', amount: 3420 },
  { name: 'Weekend market stall', amount: 310 },
];

export const GOALS = [
  {
    id: 'goal-emergency',
    name: 'Emergency fund',
    target: 6000,
    saved: 4350,
    note: 'Six months of essentials, kept in a separate savings account.',
  },
  {
    id: 'goal-car',
    name: 'Replace the family car',
    target: 9000,
    saved: 3120,
    note: 'The old sedan is 14 years old; aiming to buy in cash next spring.',
  },
  {
    id: 'goal-holiday',
    name: 'Summer trip to the coast',
    target: 1800,
    saved: 1240,
    note: 'A week by the sea for the four of us, trains included.',
  },
];

export const BILLS = [
  { id: 'bill-rent', name: 'Rent — Maple Street house', amount: 1450, day: 1, category: 'housing', paid: true },
  { id: 'bill-electric', name: 'Electricity', amount: 128, day: 8, category: 'utilities', paid: true },
  { id: 'bill-water', name: 'Water & sewer', amount: 64, day: 10, category: 'utilities', paid: true },
  { id: 'bill-internet', name: 'Internet & phone', amount: 96, day: 12, category: 'utilities', paid: true },
  { id: 'bill-insurance', name: 'Car insurance', amount: 142, day: 15, category: 'transport', paid: false },
  { id: 'bill-gym', name: 'Family gym', amount: 58, day: 20, category: 'health', paid: false },
  { id: 'bill-streaming', name: 'Streaming & music', amount: 24, day: 22, category: 'fun', paid: false },
  { id: 'bill-school', name: 'After-school club', amount: 180, day: 25, category: 'kids', paid: false },
];

// November 2026 transactions, newest first. ids are stable so edits survive reloads.
export const TRANSACTIONS = [
  { id: 't01', date: '2026-11-25', desc: 'Weekly shop — GreenMart', category: 'groceries', type: 'expense', amount: 132.40 },
  { id: 't02', date: '2026-11-24', desc: 'Bus passes for the kids', category: 'transport', type: 'expense', amount: 48.00 },
  { id: 't03', date: '2026-11-24', desc: 'Pizza night (takeaway)', category: 'dining', type: 'expense', amount: 34.50 },
  { id: 't04', date: '2026-11-23', desc: 'Daniel — workshop salary', category: 'other', type: 'income', amount: 1710.00 },
  { id: 't05', date: '2026-11-22', desc: 'Vet check for Biscuit', category: 'pets', type: 'expense', amount: 86.00 },
  { id: 't06', date: '2026-11-22', desc: 'Cinema — family film', category: 'fun', type: 'expense', amount: 41.00 },
  { id: 't07', date: '2026-11-21', desc: 'Farmers market stall takings', category: 'other', type: 'income', amount: 96.00 },
  { id: 't08', date: '2026-11-20', desc: 'Weekly shop — GreenMart', category: 'groceries', type: 'expense', amount: 118.75 },
  { id: 't09', date: '2026-11-19', desc: 'School trip contribution', category: 'kids', type: 'expense', amount: 65.00 },
  { id: 't10', date: '2026-11-18', desc: 'Petrol — family car', category: 'transport', type: 'expense', amount: 52.30 },
  { id: 't11', date: '2026-11-17', desc: 'Pharmacy — flu medicine', category: 'health', type: 'expense', amount: 27.90 },
  { id: 't12', date: '2026-11-16', desc: 'Maya — teaching salary', category: 'other', type: 'income', amount: 1925.00 },
  { id: 't13', date: '2026-11-15', desc: 'Rent — Maple Street house', category: 'housing', type: 'expense', amount: 1450.00 },
  { id: 't14', date: '2026-11-14', desc: 'New school shoes (Lena)', category: 'kids', type: 'expense', amount: 74.00 },
  { id: 't15', date: '2026-11-13', desc: 'Lunch out with friends', category: 'dining', type: 'expense', amount: 28.40 },
  { id: 't16', date: '2026-11-12', desc: 'Internet & phone', category: 'utilities', type: 'expense', amount: 96.00 },
  { id: 't17', date: '2026-11-11', desc: 'Weekly shop — GreenMart', category: 'groceries', type: 'expense', amount: 141.20 },
  { id: 't18', date: '2026-11-10', desc: 'Water & sewer', category: 'utilities', type: 'expense', amount: 64.00 },
  { id: 't19', date: '2026-11-09', desc: 'Daniel — workshop salary', category: 'other', type: 'income', amount: 1710.00 },
  { id: 't20', date: '2026-11-08', desc: 'Electricity', category: 'utilities', type: 'expense', amount: 128.00 },
  { id: 't21', date: '2026-11-07', desc: 'Dog food & treats', category: 'pets', type: 'expense', amount: 38.50 },
  { id: 't22', date: '2026-11-06', desc: 'Birthday gift for Aunt Rosa', category: 'other', type: 'expense', amount: 45.00 },
  { id: 't23', date: '2026-11-05', desc: 'Weekly shop — GreenMart', category: 'groceries', type: 'expense', amount: 126.85 },
  { id: 't24', date: '2026-11-04', desc: 'Swimming lessons (Noah)', category: 'kids', type: 'expense', amount: 55.00 },
  { id: 't25', date: '2026-11-03', desc: 'Petrol — family car', category: 'transport', type: 'expense', amount: 47.80 },
  { id: 't26', date: '2026-11-02', desc: 'Maya — teaching salary', category: 'other', type: 'income', amount: 1925.00 },
  { id: 't27', date: '2026-11-01', desc: 'Monthly train pass (Daniel)', category: 'transport', type: 'expense', amount: 89.00 },
  { id: 't28', date: '2026-11-01', desc: 'Coffee & cake at the bakery', category: 'dining', type: 'expense', amount: 18.60 },
];

// Six-month spending history (Jun–Nov 2026) for the Reports page.
export const MONTHLY_HISTORY = [
  { month: 'Jun 2026', income: 7420, spent: 4810 },
  { month: 'Jul 2026', income: 7580, spent: 5340 },
  { month: 'Aug 2026', income: 7490, spent: 6120 },
  { month: 'Sep 2026', income: 7610, spent: 4980 },
  { month: 'Oct 2026', income: 7580, spent: 5160 },
  { month: 'Nov 2026', income: 7580, spent: 0 }, // November fills in from the transactions
];

export function seedState() {
  return {
    version: 1,
    budgets: structuredClone(BUDGETS),
    goals: structuredClone(GOALS),
    bills: structuredClone(BILLS),
    transactions: structuredClone(TRANSACTIONS),
  };
}
