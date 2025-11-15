import express from 'express';
import adminApi from '../../middlewares/adminApi';
import * as controller from '../../controllers/creditReportAdmin.controller';

const router = express.Router();

router.get('/users/:userId', adminApi, controller.listByUser);
router.post('/users/:userId/run', adminApi, controller.runForUser);

export default router;
