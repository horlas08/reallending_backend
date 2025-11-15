import express from 'express';
import auth from '../../middlewares/auth';
import adminApi from '../../middlewares/adminApi';
import * as payroll from '../../services/payroll.service';
import httpStatus from 'http-status';

const router = express.Router();

// User signs deduction mandate with employer
router.post('/mandate', auth(), async (req, res) => {
  const userId = (req as any).user?.id as number;
  const { employerId } = req.body as { employerId: number };
  const pi = await payroll.createMandate(Number(userId), Number(employerId));
  return res.status(httpStatus.OK).json({ data: pi });
});

// Admin views mandates
router.get('/mandates', adminApi, async (_req, res) => {
  const items = await payroll.listMandatesAdmin();
  return res.status(httpStatus.OK).json({ data: items });
});

// Admin triggers monthly payroll run
router.post('/monthly-run', adminApi, async (_req, res) => {
  const result = await payroll.monthlyRunAdmin();
  return res.status(httpStatus.OK).json({ data: result });
});

export default router;
