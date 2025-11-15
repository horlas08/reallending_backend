import express from 'express';
import adminApi from '../../middlewares/adminApi';
import validate from '../../middlewares/validate';
import * as controller from '../../controllers/loanAdmin.controller';
import Joi from 'joi';

const router = express.Router();

const idParam = { params: Joi.object({ id: Joi.number().integer().required() }) };
const repayBody = {
  params: Joi.object({ id: Joi.number().integer().required() }),
  body: Joi.object({ amount: Joi.string().regex(/^\d+(\.\d+)?$/).required() })
};
const metaBody = {
  params: Joi.object({ id: Joi.number().integer().required() }),
  body: Joi.object({
    authorizationCode: Joi.string().optional(),
    recipientCode: Joi.string().optional(),
    email: Joi.string().email().optional()
  }).min(1)
};

router.post('/:id/review', adminApi, validate(idParam), controller.review);
router.post('/:id/approve', adminApi, validate(idParam), controller.approve);
router.post('/:id/disburse', adminApi, validate(idParam), controller.disburse);
router.post('/:id/repay', adminApi, validate(repayBody), controller.repay);
router.post('/_maintenance/recalc-overdue', adminApi, controller.recalcOverdue);
router.post('/_maintenance/run-recurring', adminApi, controller.runRecurring);
router.post('/:id/meta', adminApi, validate(metaBody), controller.setMeta);

export default router;
