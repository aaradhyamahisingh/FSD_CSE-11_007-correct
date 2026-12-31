import { fail } from './middleware/index.js';
const day = 86400000, RATE = 5; // fine in rupees per late day
const fineFor = (due, end = new Date()) => Math.max(0, Math.floor((end - due) / day)) * RATE;

export const resources = {
  books: {
    model: 'Book', scope: 'all', create: 'admin', update: 'admin', remove: 'admin',
    input: ['title', 'author', 'category', 'copies'], search: ['title', 'author', 'category'],
    schema: { title: { type: String, required: true }, author: { type: String, required: true }, category: { type: String, required: true },
      copies: { type: Number, required: true, min: 0 }, available: { type: Number, min: 0 } },
    beforeCreate: d => { d.available = d.copies; },
    beforeUpdate: (doc, d) => {
      if (d.copies === undefined) return;
      const issued = doc.copies - doc.available;
      if (Number(d.copies) < issued) throw fail(400, `${issued} copies are currently issued`);
      d.available = Number(d.copies) - issued;
    },
    beforeRemove: async (doc, m) => { if (await m.loans.exists({ book: doc._id, status: 'Issued' })) throw fail(400, 'This book is still issued'); }
  },
  loans: {
    model: 'Loan', create: 'admin', update: 'none', remove: 'none', populate: 'book', filter: 'status',
    scope: (req, m, admin) => admin ? {} : { borrowerEmail: req.session.user.email },
    input: ['book', 'borrowerEmail', 'dueDate'], search: ['borrowerEmail'],
    schema: { book: { type: 'ObjectId', ref: 'Book', required: true }, borrowerEmail: { type: String, required: true, lowercase: true, trim: true },
      dueDate: { type: Date, required: true }, returnedAt: Date, status: { type: String, enum: ['Issued', 'Returned'], default: 'Issued' }, fine: { type: Number, default: 0 } },
    beforeCreate: async (d, req, m) => {
      const User = m.books.db.model('User');
      if (!await User.exists({ email: String(d.borrowerEmail).toLowerCase() })) throw fail(400, 'No account has this email');
      // Atomic: two requests cannot take the last copy
      const book = await m.books.findOneAndUpdate({ _id: d.book, available: { $gt: 0 } }, { $inc: { available: -1 } });
      if (!book) throw fail(400, 'No copy is available');
      return () => m.books.updateOne({ _id: d.book }, { $inc: { available: 1 } });
    },
    present: docs => docs.map(d => ({ ...d.toObject(), fine: d.status === 'Issued' ? fineFor(d.dueDate) : d.fine })),
    action: { who: 'admin', run: async (loan, m) => {
      const done = await m.loans.findOneAndUpdate({ _id: loan._id, status: 'Issued' },
        { status: 'Returned', returnedAt: new Date(), fine: fineFor(loan.dueDate) }, { new: true });
      if (!done) throw fail(400, 'Already returned');
      await m.books.updateOne({ _id: loan.book }, { $inc: { available: 1 } });
      return done;
    } }
  }
};
export async function stats(user, m) {
  const mine = user.role === 'admin' ? {} : { borrowerEmail: user.email };
  const books = await m.books.find();
  const chart = {};
  books.forEach(b => chart[b.category] = (chart[b.category] || 0) + b.copies);
  return { cards: [['Book titles', books.length], ['Copies available', books.reduce((s, b) => s + b.available, 0)],
      ['Books on loan', await m.loans.countDocuments({ ...mine, status: 'Issued' })],
      ['Overdue', await m.loans.countDocuments({ ...mine, status: 'Issued', dueDate: { $lt: new Date() } })]],
    chart: Object.entries(chart).map(([name, value]) => ({ name, value })) };
}
export async function seed(m, admin, user) {
  const books = await m.books.create([['Let Us C', 'Yashavant Kanetkar', 'Programming', 4], ['Operating System Concepts', 'Silberschatz', 'Systems', 3],
    ['Database System Concepts', 'Korth', 'Databases', 5], ['Introduction to Algorithms', 'Cormen', 'Programming', 2]]
    .map(([title, author, category, copies]) => ({ title, author, category, copies, available: copies, owner: admin._id })));
  await m.loans.create({ book: books[0]._id, borrowerEmail: user.email, dueDate: new Date(Date.now() - 3 * day), owner: admin._id });
  await m.books.updateOne({ _id: books[0]._id }, { $inc: { available: -1 } });
}
