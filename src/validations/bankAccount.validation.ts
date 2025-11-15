import Joi from 'joi';

const upsert = {
  body: Joi.object({
    accountNumber: Joi.string().pattern(/^\d{10}$/).required(),
    bankCode: Joi.string().required()
  })
};

export default { upsert };
