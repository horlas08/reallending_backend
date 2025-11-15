import express from 'express';
import auth from '../../middlewares/auth';
import validate from '../../middlewares/validate';
import * as controller from '../../controllers/supportTicket.controller';
import supportValidation from '../../validations/supportTicket.validation';
import { attachmentUploadMW } from '../../utils/upload';

const router = express.Router();
const uploadSupport = attachmentUploadMW('uploads/support', { fieldName: 'files', multiple: true });

router.get('/', auth(), controller.listMine);
router.post('/', auth(), validate(supportValidation.create), controller.create);
router.get('/:id', auth(), validate(supportValidation.getById), controller.getById);
router.post('/:id/messages', auth(), uploadSupport, validate(supportValidation.addMessage), controller.addMessage);

export default router;
