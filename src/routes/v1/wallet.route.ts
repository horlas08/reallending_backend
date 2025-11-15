import express from 'express';
import auth from '../../middlewares/auth';
import validate from '../../middlewares/validate';
import * as controller from '../../controllers/wallet.controller';
import walletValidation from '../../validations/wallet.validation';
import requirePinVerified from '../../middlewares/requirePinVerified';

const router = express.Router();

router.get('/', auth(), controller.getBalance);
router.post('/withdraw', auth(), requirePinVerified, validate(walletValidation.withdraw), controller.withdraw);

export default router;
