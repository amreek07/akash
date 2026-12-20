const { Review } = require('../model');
const ApiError = require('../utils/ApiError');
const { isValidObjectId } = require('mongoose');

const createReview = async (payload) => {
    const review = await Review.create({
        rating: Number(payload.rating),
        review: String(payload.review || '').trim(),
        reviewedBy: String(payload.reviewedBy || '').trim(),
        courseName: String(payload.courseName || '').trim(),
    });
    if (!review) {
        throw new ApiError(400, 'Failed to create review');
    }
    return review;
};

const getAllReviews = async (filter = {}, options = {}) => {
    const page = Math.max(1, Number(options.page) || 1);
    const limit = Math.max(1, Number(options.limit) || 50);
    const skip = (page - 1) * limit;
    const query = {};

    if (filter.search) {
        const regex = { $regex: filter.search, $options: 'i' };
        query.$or = [{ reviewedBy: regex }, { courseName: regex }, { review: regex }];
    }

    const reviews = await Review.find(query).skip(skip).limit(limit).sort({ createdAt: -1 });
    const total = await Review.countDocuments(query);
    const totalPages = Math.ceil(total / limit) || 1;

    return {
        reviews,
        pagination: {
            total,
            page,
            limit,
            totalPages,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1,
        },
    };
};

const getReviewById = async (id) => {
    if (!isValidObjectId(id)) {
        throw new ApiError(400, 'Invalid review ID');
    }
    const review = await Review.findById(id);
    if (!review) {
        throw new ApiError(404, 'Review not found');
    }
    return review;
};

const updateReview = async (id, payload) => {
    if (!isValidObjectId(id)) {
        throw new ApiError(400, 'Invalid review ID');
    }
    const review = await Review.findByIdAndUpdate(
        id,
        {
            rating: Number(payload.rating),
            review: String(payload.review || '').trim(),
            reviewedBy: String(payload.reviewedBy || '').trim(),
            courseName: String(payload.courseName || '').trim(),
        },
        { new: true, runValidators: true },
    );
    if (!review) {
        throw new ApiError(404, 'Review not found');
    }
    return review;
};

const deleteReview = async (id) => {
    if (!isValidObjectId(id)) {
        throw new ApiError(400, 'Invalid review ID');
    }
    const review = await Review.findByIdAndDelete(id);
    if (!review) {
        throw new ApiError(404, 'Review not found');
    }
    return review;
};

module.exports = {
    createReview,
    getAllReviews,
    getReviewById,
    updateReview,
    deleteReview,
};
