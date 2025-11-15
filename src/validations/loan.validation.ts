import Joi from 'joi';

const apply = {
  body: Joi.object({
    productId: Joi.number().integer().required(),
    principal: Joi.string().regex(/^\d+(\.\d+)?$/).required(),
    interestRate: Joi.string().regex(/^\d+(\.\d+)?$/).optional(),
    // New fields
    purpose: Joi.string().min(3).max(500).required(),
    loanType: Joi.string().valid('QUICK_LOAN', 'STUDENT_LOAN', 'SALARY_ADVANCE', 'SMALL_BUSINESS_LOAN').required(),
    repaymentMethod: Joi.string().valid('PAYROLL_DEDUCTION', 'MANUAL').required(),
    repaymentPeriodId: Joi.number().integer().required(),

    // Extra info based on loanType (optional here; enforced in service)
    schoolVerificationId: Joi.alternatives().try(Joi.number().integer(), Joi.string()).optional(),
    payrollEmployerId: Joi.alternatives().try(Joi.number().integer(), Joi.string()).optional(),
    cacNumber: Joi.string().optional(),

    // Backward-compat (allow provided tenure/frequency but not required)
    tenureDays: Joi.number().integer().min(1).optional(),
    repaymentFrequency: Joi.string().valid('DAILY', 'WEEKLY', 'MONTHLY').optional()
  })
};

export default { apply };
