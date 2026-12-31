import mongoose from 'mongoose';
import { resources } from '../project.js';
const { Schema, model } = mongoose;

export const User = model('User', new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, match: [/^\S+@\S+\.\S+$/, 'Invalid email'] },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'user'], default: 'user' }
}, { timestamps: true }));

// One Mongoose model for every resource described in project.js
export const models = {};
for (const [name, r] of Object.entries(resources)) {
  const schema = new Schema({ ...r.schema, owner: { type: Schema.Types.ObjectId, ref: 'User' } }, { timestamps: true });
  for (const [fields, options] of r.indexes || []) schema.index(fields, options);
  models[name] = model(r.model, schema);
}
