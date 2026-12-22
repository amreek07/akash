const express = require('express');
const router = express.Router();
const auth = require('../../middlewares/auth.middleware');
const validate = require('../../middlewares/validate.middleware');
const { uploadAboutImage } = require('../../middlewares/upload.middleware');
const { aboutValidation } = require('../../validations');
const aboutController = require('../../controllers/about.controller');

router
    .route('/')
    .get(aboutController.getAbout)
    .put(auth, uploadAboutImage, validate(aboutValidation.updateAboutValidation), aboutController.updateAbout);

module.exports = router;
