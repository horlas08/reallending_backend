import Joi from 'joi';

const withdraw = {
  body: Joi.object({
    amount: Joi.string().pattern(/^\d+(\.\d+)?$/).required()
  })
};

export default { withdraw };
