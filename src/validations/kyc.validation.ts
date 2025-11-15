import Joi from 'joi';

const submit = {
  body: Joi.object({
    bvn: Joi.string().length(11).pattern(/^\d{11}$/).optional(),
    nin: Joi.string().min(8).max(20).optional(),
    phone: Joi.string().min(7).max(20).optional(),
    address: Joi.string().min(5).max(300).optional(),
    idType: Joi.string().valid('NIN', 'BVN', 'PASSPORT', 'DRIVERS_LICENSE', 'VOTER_ID').optional(),
    idNumber: Joi.string().min(4).max(50).optional(),
    idDocumentUrl: Joi.string().uri().optional()
  })
};

const getByUser = {
  params: Joi.object({ userId: Joi.number().integer().required() })
};

const verifyBVN = {
  body: Joi.object({ bvn: Joi.string().length(11).pattern(/^\d{11}$/).required() })
};

const verifyNIN = {
  body: Joi.object({ nin: Joi.string().min(8).max(20).required() })
};

const verifyPhone = {
  body: Joi.object({ phone: Joi.string().min(7).max(20).required() })
};

const verifyAddress = {
  body: Joi.object({ address: Joi.string().min(5).max(300).required() })
};

const uploadId = {
  body: Joi.object({
    idType: Joi.string().valid('NIN', 'BVN', 'PASSPORT', 'DRIVERS_LICENSE', 'VOTER_ID').required(),
    idNumber: Joi.string().min(4).max(50).required(),
    idDocumentUrl: Joi.string().uri().required()
  })
};

export default { submit, getByUser, verifyBVN, verifyNIN, verifyPhone, verifyAddress, uploadId };
