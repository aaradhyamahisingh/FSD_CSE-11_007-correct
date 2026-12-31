import { fail } from './middleware/index.js';
export const resources = {
  events: {
    model: 'Event', scope: 'all', create: 'admin', update: 'admin', remove: 'admin',
    input: ['title', 'venue', 'date', 'seats'], search: ['title', 'venue'],
    schema: { title: { type: String, required: true }, venue: { type: String, required: true }, date: { type: Date, required: true },
      seats: { type: Number, required: true, min: 1 }, booked: { type: Number, default: 0 } },
    beforeUpdate: (doc, d) => { if (d.seats !== undefined && Number(d.seats) < doc.booked) throw fail(400, `${doc.booked} seats are already booked`); },
    beforeRemove: (doc, m) => m.registrations.deleteMany({ event: doc._id })
  },
  registrations: {
    model: 'Registration', scope: 'ownUnlessAdmin', create: 'any', update: 'none', remove: 'any', populate: 'event',
    input: ['event', 'attendee', 'phone'], search: ['attendee', 'phone'],
    schema: { event: { type: 'ObjectId', ref: 'Event', required: true }, attendee: { type: String, required: true },
      phone: { type: String, required: true, match: [/^\d{10}$/, 'Phone must be 10 digits'] } },
    indexes: [[{ event: 1, owner: 1 }, { unique: true }]],
    beforeCreate: async (d, req, m) => {
      // Atomic seat check, so an event cannot be overbooked
      const event = await m.events.findOneAndUpdate(
        { _id: d.event, date: { $gte: new Date(new Date().toDateString()) }, $expr: { $lt: ['$booked', '$seats'] } }, { $inc: { booked: 1 } });
      if (!event) throw fail(400, 'This event is full or over');
      return () => m.events.updateOne({ _id: d.event }, { $inc: { booked: -1 } });
    },
    beforeRemove: (doc, m) => m.events.updateOne({ _id: doc.event }, { $inc: { booked: -1 } })
  }
};
export async function stats(user, m) {
  const events = await m.events.find().sort({ date: 1 });
  return { cards: [['Events', events.length], ['Seats booked', events.reduce((s, e) => s + e.booked, 0)],
      ['Seats open', events.reduce((s, e) => s + e.seats - e.booked, 0)],
      [user.role === 'admin' ? 'Registrations' : 'My registrations', await m.registrations.countDocuments(user.role === 'admin' ? {} : { owner: user.id })]],
    chart: events.map(e => ({ name: e.title, value: e.booked })) };
}
export async function seed(m, admin, user) {
  const soon = n => new Date(Date.now() + n * 86400000);
  const [first] = await m.events.create([['Hackathon', 'Lab Block A', 10, 60], ['AI Workshop', 'Seminar Hall', 18, 40], ['Cultural Night', 'Auditorium', 30, 200]]
    .map(([title, venue, days, seats]) => ({ title, venue, date: soon(days), seats, owner: admin._id })));
  await m.registrations.create({ event: first._id, attendee: user.name, phone: '9000000000', owner: user._id });
  await m.events.updateOne({ _id: first._id }, { booked: 1 });
}
