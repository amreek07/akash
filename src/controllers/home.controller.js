const fs = require('fs');
const path = require('path');
const asyncHandler = require('../utils/asyncHandler');
const ApiResponse = require('../utils/ApiResponse');
const { homeService } = require('../services');
const { homeDir } = require('../middlewares/upload.middleware');

function toHome(home) {
    const data = typeof home.toObject === 'function' ? home.toObject() : home;
    return {
        id: String(data._id || data.id || ''),
        logo: data.logo || '',
        heroImage: data.heroImage || '',
        badgeText: data.badgeText || '',
        heading: data.heading || '',
        headingHighlight: data.headingHighlight || '',
        description: data.description || '',
        recognition: data.recognition || '',
        rating: data.rating || '',
        scholarship: data.scholarship || '',
        stats: (data.stats || []).map((stat) => ({
            id: String(stat._id || stat.id || ''),
            value: stat.value || '',
            label: stat.label || '',
        })),
        createdAt: data.createdAt || null,
        updatedAt: data.updatedAt || null,
    };
}

function removeHomeFile(imagePath) {
    if (!imagePath || !imagePath.startsWith('/uploads/home/')) return;
    const filename = path.basename(imagePath);
    const fullPath = path.join(homeDir, filename);
    fs.unlink(fullPath, () => {});
}

const getHome = asyncHandler(async (_req, res) => {
    const home = await homeService.getHome();
    res.status(200).json(new ApiResponse(200, { home: toHome(home) }, 'Home content fetched successfully'));
});

const updateHome = asyncHandler(async (req, res) => {
    const existing = await homeService.getHome();
    const payload = { ...req.body };
    const uploaded = [];

    if (req.files?.logo?.[0]) {
        payload.logo = `/uploads/home/${req.files.logo[0].filename}`;
        uploaded.push(payload.logo);
    }
    if (req.files?.heroImage?.[0]) {
        payload.heroImage = `/uploads/home/${req.files.heroImage[0].filename}`;
        uploaded.push(payload.heroImage);
    }

    try {
        const home = await homeService.updateHome(payload);
        if (payload.logo && existing.logo && existing.logo !== payload.logo) {
            removeHomeFile(existing.logo);
        }
        if (payload.heroImage && existing.heroImage && existing.heroImage !== payload.heroImage) {
            removeHomeFile(existing.heroImage);
        }
        res.status(200).json(new ApiResponse(200, { home: toHome(home) }, 'Home content updated successfully'));
    } catch (error) {
        uploaded.forEach(removeHomeFile);
        throw error;
    }
});

module.exports = {
    getHome,
    updateHome,
};
