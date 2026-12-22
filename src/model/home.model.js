const mongoose = require('mongoose');

const homeStatSchema = new mongoose.Schema(
    {
        value: { type: String, required: true, trim: true },
        label: { type: String, required: true, trim: true },
    },
    { _id: true },
);

const homeSchema = new mongoose.Schema(
    {
        logo: {
            type: String,
            default: '',
            trim: true,
        },
        heroImage: {
            type: String,
            default: '',
            trim: true,
        },
        badgeText: {
            type: String,
            required: true,
            trim: true,
        },
        heading: {
            type: String,
            required: true,
            trim: true,
        },
        headingHighlight: {
            type: String,
            default: '',
            trim: true,
        },
        description: {
            type: String,
            required: true,
            trim: true,
        },
        recognition: {
            type: String,
            required: true,
            trim: true,
        },
        rating: {
            type: String,
            required: true,
            trim: true,
        },
        scholarship: {
            type: String,
            required: true,
            trim: true,
        },
        stats: {
            type: [homeStatSchema],
            default: [],
        },
    },
    { timestamps: true },
);

const Home = mongoose.model('Home', homeSchema);

module.exports = Home;
