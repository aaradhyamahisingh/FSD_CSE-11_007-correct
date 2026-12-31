import { Router } from 'express';
import * as auth from '../controllers/auth.js';
import { crud } from '../controllers/crud.js';
import { requireLogin } from '../middleware/index.js';
import { models } from '../models/index.js';
import { resources, stats } from '../project.js';

const router = Router();
router.post('/auth/register', auth.register);
router.post('/auth/login', auth.login);
router.post('/auth/logout', auth.logout);
router.get('/auth/me', auth.me);
router.use(requireLogin);
router.get('/stats', async (req, res) => res.json(await stats(req.session.user, models)));
for (const [name, r] of Object.entries(resources)) {
  const c = crud(name, r);
  router.route(`/${name}`).get(c.list).post(c.create);
  router.route(`/${name}/:id`).put(c.update).delete(c.remove);
  router.post(`/${name}/:id/action`, c.action);
}
export default router;
