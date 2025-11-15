import Joi from 'joi';

const create = {
  body: Joi.object({
    subject: Joi.string().min(3).max(200).required(),
    description: Joi.string().min(3).max(5000).required()
  })
};

const addMessage = {
  params: Joi.object({ id: Joi.number().integer().required() }),
  body: Joi.object({ message: Joi.string().min(1).max(5000).required() })
};

const getById = {
  params: Joi.object({ id: Joi.number().integer().required() })
};

export default { create, addMessage, getById };
