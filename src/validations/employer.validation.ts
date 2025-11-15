import Joi from 'joi';

const base = {
  name: Joi.string().min(2).max(200),
  email: Joi.string().email().allow(null),
  phone: Joi.string().min(7).max(20).allow(null),
  address: Joi.string().min(5).max(500).allow(null),
  cacNumber: Joi.string().min(4).max(50).allow(null),
  status: Joi.string().valid('ACTIVE', 'INACTIVE', 'SUSPENDED')
};

const create = {
  body: Joi.object({
    name: base.name.required(),
    email: base.email,
    phone: base.phone,
    address: base.address,
    cacNumber: base.cacNumber,
    status: base.status
  })
};

const update = {
  params: Joi.object({ id: Joi.number().integer().required() }),
  body: Joi.object(base).min(1)
};

const idParam = {
  params: Joi.object({ id: Joi.number().integer().required() })
};

export default { create, update, idParam };
