import { models } from '../models/index.js';
import { fail } from '../middleware/index.js';

const isAdmin = req => req.session.user.role === 'admin';
const allowed = (rule, req) => rule === 'any' || (rule === 'admin' && isAdmin(req));
const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Which records may this person see or change?
async function scope(r, req) {
  if (r.scope === 'all' || (r.scope === 'ownUnlessAdmin' && isAdmin(req))) return {};
  if (typeof r.scope === 'function') return r.scope(req, models, isAdmin(req));
  return { owner: req.session.user.id };
}
// Copy only the fields a person is allowed to send
function pick(r, req) {
  const keys = [...r.input, ...(isAdmin(req) ? r.adminInput || [] : [])];
  return Object.fromEntries(keys.filter(k => req.body?.[k] !== undefined).map(k => [k, req.body[k]]));
}

export function crud(name, r) {
  const Model = models[name];
  const findOwn = async req => {
    const doc = await Model.findOne({ $and: [{ _id: req.params.id }, await scope(r, req)] });
    if (!doc) throw fail(404, 'Record not found');
    return doc;
  };
  return {
    async list(req, res) {
      const page = Math.max(1, parseInt(req.query.page) || 1);
      const limit = Math.min(1000, Math.max(1, parseInt(req.query.limit) || 8));
      const and = [await scope(r, req)];
      const q = String(req.query.q || '').trim();
      if (q) and.push({ $or: r.search.map(f => ({ [f]: { $regex: escape(q), $options: 'i' } })) });
      if (r.filter && req.query.filter) and.push({ [r.filter]: String(req.query.filter) });
      const [docs, total] = await Promise.all([
        Model.find({ $and: and }).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).populate(r.populate || []),
        Model.countDocuments({ $and: and })
      ]);
      const items = r.present ? await r.present(docs, req, models) : docs;
      res.json({ items, total, pages: Math.max(1, Math.ceil(total / limit)) });
    },
    async create(req, res) {
      if (!allowed(r.create, req)) throw fail(403, 'You are not allowed to add this');
      const data = { ...pick(r, req), owner: req.session.user.id };
      const undo = await r.beforeCreate?.(data, req, models);
      try { res.status(201).json(await Model.create(data)); }
      catch (e) { await undo?.(); throw e; }
    },
    async update(req, res) {
      if (!allowed(r.update, req)) throw fail(403, 'You are not allowed to edit this');
      const doc = await findOwn(req);
      const data = pick(r, req);
      await r.beforeUpdate?.(doc, data, req, models);
      doc.set(data);
      res.json(await doc.save());
    },
    async remove(req, res) {
      if (!allowed(r.remove, req)) throw fail(403, 'You are not allowed to delete this');
      const doc = await findOwn(req);
      await r.beforeRemove?.(doc, models);
      await doc.deleteOne();
      res.json({ message: 'Deleted' });
    },
    async action(req, res) {
      if (!r.action || !allowed(r.action.who, req)) throw fail(403, 'Not allowed');
      const doc = await findOwn(req);
      res.json(await r.action.run(doc, models));
    }
  };
}
