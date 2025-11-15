import express from 'express';
import validate from '../../middlewares/validate';
import auth from '../../middlewares/auth';
import * as kycController from '../../controllers/kyc.controller';
import kycValidation from '../../validations/kyc.validation';

const router = express.Router();

// Authenticated user can view/submit their KYC
router.get('/me', auth(), kycController.getStatus);
router.post('/me', auth(), validate(kycValidation.submit), kycController.submit);

// Verification endpoints (YouVerify-backed)
router.post('/me/bvn', auth(), validate(kycValidation.verifyBVN), kycController.verifyBVN);
router.post('/me/nin', auth(), validate(kycValidation.verifyNIN), kycController.verifyNIN);
router.post('/me/phone', auth(), validate(kycValidation.verifyPhone), kycController.verifyPhone);
router.post('/me/address', auth(), validate(kycValidation.verifyAddress), kycController.verifyAddress);
router.post('/me/upload-id', auth(), validate(kycValidation.uploadId), kycController.uploadId);

// Optional: admin can fetch KYC by user id in future (guard to be added later)
// router.get('/:userId', adminApi, validate(kycValidation.getByUser), kycController.getStatus);

export default router;
