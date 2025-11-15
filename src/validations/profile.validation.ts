import Joi from 'joi';

const update = {
  body: Joi.object({
    name: Joi.string().min(2).max(100).optional(),
    accountNumber: Joi.string().pattern(/^\d{10}$/).optional(),
    bankCode: Joi.string().optional()
  }).custom((value, helpers) => {
    if ((value.accountNumber && !value.bankCode) || (!value.accountNumber && value.bankCode)) {
      return helpers.error('any.invalid', {
        message: 'accountNumber and bankCode must be provided together'
      });
    }
    return value;
  })
};

export default { update };
