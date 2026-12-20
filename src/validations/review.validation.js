const Joi = require('joi');

const reviewBody = {
    rating: Joi.number().integer().min(1).max(5).required(),
    review: Joi.string().trim().min(1).required(),
    reviewedBy: Joi.string().trim().min(1).required(),
    courseName: Joi.string().trim().min(1).required(),
};

const createReviewValidation = {
    body: Joi.object().keys(reviewBody),
};

const updateReviewValidation = {
    params: Joi.object().keys({
        id: Joi.string().required(),
    }),
    body: Joi.object().keys(reviewBody),
};

const reviewIdValidation = {
    params: Joi.object().keys({
        id: Joi.string().required(),
    }),
};

module.exports = {
    createReviewValidation,
    updateReviewValidation,
    reviewIdValidation,
};
