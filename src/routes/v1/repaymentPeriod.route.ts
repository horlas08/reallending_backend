import express from 'express';
import auth from '../../middlewares/auth';
import * as controller from '../../controllers/repaymentPeriod.controller';

const router = express.Router();

// Public list or require auth? Using auth() to align with other protected lists
router.get('/', auth(), controller.list);

export default router;
