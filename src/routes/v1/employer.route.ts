import express from 'express';
import validate from '../../middlewares/validate';
import adminApi from '../../middlewares/adminApi';
import * as controller from '../../controllers/employer.controller';
import employerValidation from '../../validations/employer.validation';

const router = express.Router();

router.get('/', adminApi, controller.list);
router.post('/', adminApi, validate(employerValidation.create), controller.create);
router.get('/:id', adminApi, validate(employerValidation.idParam), controller.get);
router.patch('/:id', adminApi, validate(employerValidation.update), controller.update);
router.delete('/:id', adminApi, validate(employerValidation.idParam), controller.remove);

export default router;
