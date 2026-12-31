import { fail } from './middleware/index.js';
const states = ['Open', 'In progress', 'Resolved'];
const myTickets = async (req, m) => (await m.tickets.find({ owner: req.session.user.id }, '_id')).map(t => t._id);
export const resources = {
  tickets: {
    model: 'Ticket', scope: 'ownUnlessAdmin', create: 'any', update: 'admin', remove: 'admin', filter: 'status',
    input: ['title', 'category', 'priority', 'description'], adminInput: ['status', 'assignee'], search: ['title', 'category', 'assignee'],
    schema: { title: { type: String, required: true }, category: { type: String, required: true }, priority: { type: String, enum: ['Low', 'Medium', 'High'], required: true },
      description: { type: String, required: true }, status: { type: String, enum: states, default: 'Open' }, assignee: String },
    beforeRemove: (doc, m) => m.replies.deleteMany({ ticket: doc._id })
  },
  replies: {
    model: 'Reply', create: 'any', update: 'none', remove: 'admin', populate: ['ticket', { path: 'owner', select: 'name' }],
    scope: async (req, m, admin) => admin ? {} : { ticket: { $in: await myTickets(req, m) } },
    input: ['ticket', 'message'], search: ['message'],
    schema: { ticket: { type: 'ObjectId', ref: 'Ticket', required: true }, message: { type: String, required: true } },
    beforeCreate: async (d, req, m) => {
      const own = req.session.user.role === 'admin' ? {} : { owner: req.session.user.id };
      if (!await m.tickets.exists({ _id: d.ticket, ...own })) throw fail(403, 'You cannot reply to this ticket');
    }
  }
};
export async function stats(user, m) {
  const list = await m.tickets.find(user.role === 'admin' ? {} : { owner: user.id });
  const count = s => list.filter(t => t.status === s).length;
  return { cards: [['Total tickets', list.length], ...states.map(s => [s, count(s)])],
    chart: list.length ? ['Low', 'Medium', 'High'].map(name => ({ name, value: list.filter(t => t.priority === name).length })) : [] };
}
export async function seed(m, admin, user) {
  const [t] = await m.tickets.create([['Wi-Fi not working', 'Hostel', 'High', 'Open'], ['Projector fault', 'Classroom', 'Medium', 'In progress'], ['ID card reprint', 'Office', 'Low', 'Resolved']]
    .map(([title, category, priority, status]) => ({ title, category, priority, status, description: title + ' since Monday.', owner: user._id })));
  await m.replies.create({ ticket: t._id, message: 'A technician will visit today.', owner: admin._id });
}
