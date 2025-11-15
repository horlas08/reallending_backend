import express from 'express';
import auth from '../../middlewares/auth';
import validate from '../../middlewares/validate';
import * as controller from '../../controllers/bankAccount.controller';
import bankAccountValidation from '../../validations/bankAccount.validation';

const router = express.Router();

router.post('/', auth(), validate(bankAccountValidation.upsert), controller.upsert);

export default router;
