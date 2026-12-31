const cats = ['Food', 'Travel', 'Rent', 'Study', 'Salary', 'Other'];
const all = { create: 'any', update: 'any', remove: 'any' };
export default { name: 'PaisaTrail', color: '#32408f', tagline: 'See where your money goes before the month ends.', chartTitle: "This month's spending",
  pages: [
    { key: 'transactions', title: 'Transactions', addLabel: 'Add transaction', ...all, filter: ['Income', 'Expense'],
      columns: [{ key: 'title', label: 'Title' }, { key: 'type', label: 'Type' }, { key: 'category', label: 'Category' }, { key: 'amount', label: 'Amount (₹)' }, { key: 'date', label: 'Date', type: 'date' }],
      fields: [{ key: 'title', label: 'Title' }, { key: 'type', label: 'Type', options: ['Income', 'Expense'] }, { key: 'category', label: 'Category', options: cats }, { key: 'amount', label: 'Amount (₹)', type: 'number', min: 1 }, { key: 'date', label: 'Date', type: 'date' }] },
    { key: 'budgets', title: 'Monthly budgets', addLabel: 'Add budget', ...all,
      columns: [{ key: 'category', label: 'Category' }, { key: 'limit', label: 'Limit (₹)' }, { key: 'spent', label: 'Spent (₹)' }, { key: 'left', label: 'Left (₹)' }],
      fields: [{ key: 'category', label: 'Category', options: cats }, { key: 'limit', label: 'Monthly limit (₹)', type: 'number', min: 1 }] }
  ] };
