const Joi = require('joi');

const statSchema = Joi.object().keys({
    id: Joi.string().optional(),
    _id: Joi.string().optional(),
    value: Joi.string().trim().min(1).required(),
    label: Joi.string().trim().min(1).required(),
});

const updateHomeValidation = {
    body: Joi.object().keys({
        badgeText: Joi.string().trim().min(1).required(),
        heading: Joi.string().trim().min(1).required(),
        headingHighlight: Joi.string().allow('').optional(),
        description: Joi.string().trim().min(1).required(),
        recognition: Joi.string().trim().min(1).required(),
        rating: Joi.string().trim().min(1).required(),
        scholarship: Joi.string().trim().min(1).required(),
        stats: Joi.alternatives()
            .try(Joi.array().items(statSchema).min(1), Joi.string().min(1))
            .required(),
        logo: Joi.string().allow('').optional(),
        heroImage: Joi.string().allow('').optional(),
    }),
};

module.exports = {
    updateHomeValidation,
};
