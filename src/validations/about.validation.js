const Joi = require('joi');

const updateAboutValidation = {
    body: Joi.object().keys({
        heroEyebrow: Joi.string().trim().min(1).required(),
        heroTitle: Joi.string().trim().min(1).required(),
        heroDescription: Joi.string().trim().min(1).required(),
        storyEyebrow: Joi.string().trim().min(1).required(),
        storyTitle: Joi.string().trim().min(1).required(),
        storyBody: Joi.string().trim().min(1).required(),
        missionTitle: Joi.string().trim().min(1).required(),
        missionText: Joi.string().trim().min(1).required(),
        valuesTitle: Joi.string().trim().min(1).required(),
        valuesText: Joi.string().trim().min(1).required(),
        storyImage: Joi.string().allow('').optional(),
    }),
};

module.exports = {
    updateAboutValidation,
};
