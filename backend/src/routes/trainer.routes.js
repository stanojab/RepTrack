import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { listClientsWithAdherence } from '../services/adherence.service.js';
import { listInactiveClients } from '../services/inactivity.service.js';

const router = Router();

router.use(requireAuth, requireRole('Trainer'));

// GET /api/trainer/clients – the trainer's clients with this week's plan adherence and last workout date
router.get('/clients', async (req, res) => {
  res.json(await listClientsWithAdherence(req.user.id));
});

// GET /api/trainer/inactive-clients – the trainer's clients without a workout in the last 7 days (US-11)
router.get('/inactive-clients', async (req, res) => {
  res.json(await listInactiveClients(req.user.id));
});

export default router;
