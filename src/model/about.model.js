const mongoose = require('mongoose');

const aboutSchema = new mongoose.Schema(
    {
        heroEyebrow: {
            type: String,
            required: true,
            trim: true,
        },
        heroTitle: {
            type: String,
            required: true,
            trim: true,
        },
        heroDescription: {
            type: String,
            required: true,
            trim: true,
        },
        storyImage: {
            type: String,
            default: '',
            trim: true,
        },
        storyEyebrow: {
            type: String,
            required: true,
            trim: true,
        },
        storyTitle: {
            type: String,
            required: true,
            trim: true,
        },
        storyBody: {
            type: String,
            required: true,
            trim: true,
        },
        missionTitle: {
            type: String,
            required: true,
            trim: true,
        },
        missionText: {
            type: String,
            required: true,
            trim: true,
        },
        valuesTitle: {
            type: String,
            required: true,
            trim: true,
        },
        valuesText: {
            type: String,
            required: true,
            trim: true,
        },
    },
    { timestamps: true },
);

const About = mongoose.model('About', aboutSchema);

module.exports = About;
