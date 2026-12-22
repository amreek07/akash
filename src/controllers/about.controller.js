const fs = require('fs');
const path = require('path');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const { aboutService } = require('../services');
const { aboutDir } = require('../middlewares/upload.middleware');

function toAbout(about) {
    const data = typeof about.toObject === 'function' ? about.toObject() : about;
    return {
        id: String(data._id || data.id || ''),
        heroEyebrow: data.heroEyebrow || '',
        heroTitle: data.heroTitle || '',
        heroDescription: data.heroDescription || '',
        storyImage: data.storyImage || '',
        storyEyebrow: data.storyEyebrow || '',
        storyTitle: data.storyTitle || '',
        storyBody: data.storyBody || '',
        missionTitle: data.missionTitle || '',
        missionText: data.missionText || '',
        valuesTitle: data.valuesTitle || '',
        valuesText: data.valuesText || '',
        createdAt: data.createdAt || null,
        updatedAt: data.updatedAt || null,
    };
}

function removeAboutFile(imagePath) {
    if (!imagePath || !imagePath.startsWith('/uploads/about/')) return;
    const filename = path.basename(imagePath);
    const fullPath = path.join(aboutDir, filename);
    fs.unlink(fullPath, () => {});
}

const getAbout = asyncHandler(async (_req, res) => {
    const about = await aboutService.getAbout();
    res.status(200).json(new ApiResponse(200, { about: toAbout(about) }, 'About content fetched successfully'));
});

const updateAbout = asyncHandler(async (req, res) => {
    const existing = await aboutService.getAbout();
    const payload = { ...req.body };
    if (req.file) {
        payload.storyImage = `/uploads/about/${req.file.filename}`;
    }

    try {
        const about = await aboutService.updateAbout(payload);
        if (payload.storyImage && existing.storyImage && existing.storyImage !== payload.storyImage) {
            removeAboutFile(existing.storyImage);
        }
        res.status(200).json(new ApiResponse(200, { about: toAbout(about) }, 'About content updated successfully'));
    } catch (error) {
        if (req.file) removeAboutFile(`/uploads/about/${req.file.filename}`);
        throw error;
    }
});

module.exports = {
    getAbout,
    updateAbout,
};
