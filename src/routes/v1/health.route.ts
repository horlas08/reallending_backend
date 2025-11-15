import express from 'express';
import { getHealth, getCronLastRuns } from '../../services/health.service';

const router = express.Router();

router.get('/', async (_req, res) => {
  const health = await getHealth();
  res.json(health);
});

router.get('/cron', async (_req, res) => {
  res.json({ cron: getCronLastRuns() });
});

export default router;
