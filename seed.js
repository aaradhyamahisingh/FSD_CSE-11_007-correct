import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDB } from './config/db.js';
import { User, models } from './models/index.js';
import { seed } from './project.js';

await connectDB();
await mongoose.connection.dropDatabase(); // wipes this project's database only
await Promise.all(Object.values(mongoose.models).map(m => m.init()));
const password = await bcrypt.hash('Demo@123', 10);
const admin = await User.create({ name: 'Admin', email: 'admin@demo.com', password, role: 'admin' });
const user = await User.create({ name: 'Riya Sharma', email: 'user@demo.com', password });
await seed(models, admin, user);
console.log('Demo data added');
await mongoose.disconnect();
