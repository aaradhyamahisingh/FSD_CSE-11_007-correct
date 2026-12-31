import bcrypt from 'bcryptjs';
import { User } from '../models/index.js';
import { fail } from '../middleware/index.js';

function startSession(req, res, user, status = 200) {
  req.session.regenerate(err => {
    if (err) return res.status(500).json({ message: 'Session error' });
    req.session.user = { id: String(user._id), name: user.name, email: user.email, role: user.role };
    res.status(status).json(req.session.user);
  });
}
export async function register(req, res) {
  const { name, email, password } = req.body || {};
  if (typeof password !== 'string' || password.length < 6) throw fail(400, 'Password needs at least 6 characters');
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) }); // role is always "user"
  startSession(req, res, user, 201);
}
export async function login(req, res) {
  const { email, password } = req.body || {};
  const user = await User.findOne({ email: String(email).toLowerCase() });
  if (!user || !(await bcrypt.compare(String(password), user.password))) throw fail(401, 'Wrong email or password');
  startSession(req, res, user);
}
export const me = (req, res) => res.json(req.session.user || null);
export const logout = (req, res) => req.session.destroy(() => res.clearCookie('connect.sid').json({ message: 'Logged out' }));
