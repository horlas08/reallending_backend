import express from 'express';
import auth from '../../middlewares/auth';
import validate from '../../middlewares/validate';
import * as controller from '../../controllers/loan.controller';
import loanValidation from '../../validations/loan.validation';

const router = express.Router();

router.get('/me', auth(), controller.listMe);
router.post('/apply', auth(), validate(loanValidation.apply), controller.apply);

export default router;
