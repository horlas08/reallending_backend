import express from 'express';
import validate from '../../middlewares/validate';
import adminApi from '../../middlewares/adminApi';
import * as loanProductController from '../../controllers/loanProduct.controller';
import loanProductValidation from '../../validations/loanProduct.validation';

const router = express.Router();

router.get('/', loanProductController.list);
router.post('/', adminApi, validate(loanProductValidation.create), loanProductController.create);
router.get('/:id', validate(loanProductValidation.get), loanProductController.get);
router.patch('/:id', adminApi, validate(loanProductValidation.update), loanProductController.update);
router.delete('/:id', adminApi, validate(loanProductValidation.remove), loanProductController.remove);

export default router;
