import express from 'express';
import auth from '../../middlewares/auth';
import validate from '../../middlewares/validate';
import * as controller from '../../controllers/profile.controller';
import profileValidation from '../../validations/profile.validation';
import { imageUploadMW } from '../../utils/upload';

const router = express.Router();
const uploadAvatar = imageUploadMW('uploads/avatars', { fieldName: 'avatar' });

router.get('/me', auth(), controller.getMe);
router.patch('/me', auth(), uploadAvatar, validate(profileValidation.update), controller.updateMe);

export default router;
