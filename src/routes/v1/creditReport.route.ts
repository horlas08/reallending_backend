import express from 'express';
import auth from '../../middlewares/auth';
import * as controller from '../../controllers/creditReport.controller';

const router = express.Router();

router.get('/me', auth(), controller.latestMe);
router.post('/me/run', auth(), controller.runMe);

export default router;
