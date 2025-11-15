import Joi from 'joi';

const base = {
  name: Joi.string().min(2).max(100),
  type: Joi.string().valid(
    'QUICK_LOAN',
    'STUDENT_LOAN',
    'SALARY_ADVANCE',
    'SMALL_BUSINESS_LOAN'
  ),
  description: Joi.string().allow('', null),
  interestRateMin: Joi.string().regex(/^\d+(\.\d+)?$/),
  interestRateMax: Joi.string().regex(/^\d+(\.\d+)?$/),
  repaymentFrequency: Joi.string().valid(
    'DAILY',
    'WEEKLY',
    'MONTHLY'
  ),
  tenureMinDays: Joi.number().integer().min(1),
  tenureMaxDays: Joi.number().integer().min(1),
  latePenaltyRate: Joi.string().regex(/^\d+(\.\d+)?$/).allow(null),
  gracePeriodDays: Joi.number().integer().min(0),
  isActive: Joi.boolean()
};

const create = {
  body: Joi.object({
    name: base.name.required(),
    type: base.type.required(),
    description: base.description,
    interestRateMin: base.interestRateMin.required(),
    interestRateMax: base.interestRateMax.required(),
    repaymentFrequency: base.repaymentFrequency.required(),
    tenureMinDays: base.tenureMinDays.required(),
    tenureMaxDays: base.tenureMaxDays.required(),
    latePenaltyRate: base.latePenaltyRate,
    gracePeriodDays: base.gracePeriodDays,
    isActive: base.isActive
  })
};

const get = {
  params: Joi.object({ id: Joi.number().integer().required() })
};

const update = {
  params: Joi.object({ id: Joi.number().integer().required() }),
  body: Joi.object(base).min(1)
};

const remove = {
  params: Joi.object({ id: Joi.number().integer().required() })
};

export default { create, get, update, remove };
