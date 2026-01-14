import * as Joi from 'joi';

export const configValidationSchema = Joi.object({
    PORT: Joi.number().port().required(),
    NODE_ENV: Joi.string().valid('development', 'production', 'test', 'local').required(),
});
