const express = require('express');
const router = express.Router();
const auth = require('../../middlewares/auth.middleware');
const validate = require('../../middlewares/validate.middleware');
const { reviewValidation } = require('../../validations');
const reviewController = require('../../controllers/review.controller');

router
    .route('/')
    .get(reviewController.getAllReviews)
    .post(auth, validate(reviewValidation.createReviewValidation), reviewController.createReview);

router
    .route('/:id')
    .get(auth, validate(reviewValidation.reviewIdValidation), reviewController.getReviewById)
    .put(auth, validate(reviewValidation.updateReviewValidation), reviewController.updateReview)
    .delete(auth, validate(reviewValidation.reviewIdValidation), reviewController.deleteReview);

module.exports = router;
