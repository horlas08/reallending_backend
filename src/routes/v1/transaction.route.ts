import express from 'express';
import auth from '../../middlewares/auth';
import adminApi from '../../middlewares/adminApi';
import * as controller from '../../controllers/transaction.controller';

const router = express.Router();

router.get('/me', auth(), controller.listMe);
router.get('/', adminApi, controller.listAdmin);

export default router;
