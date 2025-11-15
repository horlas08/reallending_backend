import Joi from 'joi';

const setPin = {
  body: Joi.object({ pin: Joi.string().pattern(/^\d{4}$/).required() })
};

const verifyPin = {
  body: Joi.object({ pin: Joi.string().pattern(/^\d{4}$/).required() })
};

const changePassword = {
  body: Joi.object({
    oldPassword: Joi.string().min(8).required(),
    newPassword: Joi.string().min(8).required()
  })
};

export default { setPin, verifyPin, changePassword };
