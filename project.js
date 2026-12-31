const cats = ['Food', 'Travel', 'Rent', 'Study', 'Salary', 'Other'];
const money = { type: Number, required: true, min: [0.01, 'Amount must be above zero'] };
const thisMonth = () => new Date(new Date().toISOString().slice(0, 7) + '-01');
const spentBy = async (m, owner) => {
  const rows = await m.transactions.find({ owner, type: 'Expense', date: { $gte: thisMonth() } });
  return rows.reduce((o, t) => ({ ...o, [t.category]: (o[t.category] || 0) + t.amount }), {});
};
export const resources = {
  transactions: {
    model: 'Transaction', scope: 'own', create: 'any', update: 'any', remove: 'any', filter: 'type',
    input: ['title', 'type', 'category', 'amount', 'date'], search: ['title', 'category'],
    schema: { title: { type: String, required: true }, type: { type: String, enum: ['Income', 'Expense'], required: true },
      category: { type: String, enum: cats, required: true }, amount: money, date: { type: Date, required: true } }
  },
  budgets: {
    model: 'Budget', scope: 'own', create: 'any', update: 'any', remove: 'any',
    input: ['category', 'limit'], search: ['category'],
    schema: { category: { type: String, enum: cats, required: true }, limit: money },
    indexes: [[{ owner: 1, category: 1 }, { unique: true }]],
    present: async (docs, req, m) => {
      const spent = await spentBy(m, req.session.user.id);
      return docs.map(d => ({ ...d.toObject(), spent: spent[d.category] || 0, left: d.limit - (spent[d.category] || 0) }));
    }
  }
};
export async function stats(user, m) {
  const all = await m.transactions.find({ owner: user.id });
  const sum = type => all.filter(t => t.type === type).reduce((s, t) => s + t.amount, 0);
  const income = sum('Income'), expense = sum('Expense');
  return { cards: [['Total income (₹)', income], ['Total expense (₹)', expense], ['Balance (₹)', income - expense], ['Transactions', all.length]],
    chart: Object.entries(await spentBy(m, user.id)).map(([name, value]) => ({ name, value })) };
}
export async function seed(m, admin, user) {
  for (const owner of [admin._id, user._id]) {
    await m.transactions.create([['Stipend', 'Income', 'Salary', 12000], ['Hostel rent', 'Expense', 'Rent', 4500], ['Canteen', 'Expense', 'Food', 1200], ['Bus pass', 'Expense', 'Travel', 600], ['Books', 'Expense', 'Study', 900]]
      .map(([title, type, category, amount]) => ({ title, type, category, amount, date: new Date(), owner })));
    await m.budgets.create([{ category: 'Food', limit: 3000, owner }, { category: 'Travel', limit: 500, owner }]);
  }
}
