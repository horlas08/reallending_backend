import express from 'express';
import auth from '../../middlewares/auth';
import validate from '../../middlewares/validate';
import * as controller from '../../controllers/security.controller';
import securityValidation from '../../validations/security.validation';

const router = express.Router();

router.post('/pin', auth(), validate(securityValidation.setPin), controller.setPin);
router.post('/pin/verify', auth(), validate(securityValidation.verifyPin), controller.verifyPin);
router.post('/change-password', auth(), validate(securityValidation.changePassword), controller.changePassword);

export default router;
