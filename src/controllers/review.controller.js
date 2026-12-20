const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const { reviewService } = require('../services');

function toReview(review) {
    const data = typeof review.toObject === 'function' ? review.toObject() : review;
    return {
        id: String(data._id || data.id || ''),
        rating: Number(data.rating) || 0,
        review: data.review || '',
        reviewedBy: data.reviewedBy || '',
        courseName: data.courseName || '',
        createdAt: data.createdAt || null,
        updatedAt: data.updatedAt || null,
    };
}

const createReview = asyncHandler(async (req, res) => {
    const review = await reviewService.createReview(req.body);
    res.status(201).json(new ApiResponse(201, { review: toReview(review) }, 'Review created successfully'));
});

const getAllReviews = asyncHandler(async (req, res) => {
    const { search, page, limit } = req.query;
    const { reviews, pagination } = await reviewService.getAllReviews(
        { search },
        { page: Number(page) || 1, limit: Number(limit) || 50 },
    );
    res.status(200).json(
        new ApiResponse(
            200,
            { reviews: reviews.map(toReview), pagination },
            'Reviews fetched successfully',
        ),
    );
});

const getReviewById = asyncHandler(async (req, res) => {
    const review = await reviewService.getReviewById(req.params.id);
    res.status(200).json(new ApiResponse(200, { review: toReview(review) }, 'Review fetched successfully'));
});

const updateReview = asyncHandler(async (req, res) => {
    const review = await reviewService.updateReview(req.params.id, req.body);
    res.status(200).json(new ApiResponse(200, { review: toReview(review) }, 'Review updated successfully'));
});

const deleteReview = asyncHandler(async (req, res) => {
    await reviewService.deleteReview(req.params.id);
    res.status(200).json(new ApiResponse(200, null, 'Review deleted successfully'));
});

module.exports = {
    createReview,
    getAllReviews,
    getReviewById,
    updateReview,
    deleteReview,
};
