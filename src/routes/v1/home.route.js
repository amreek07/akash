const express = require('express');
const router = express.Router();
const auth = require('../../middlewares/auth.middleware');
const validate = require('../../middlewares/validate.middleware');
const { uploadHomeImages } = require('../../middlewares/upload.middleware');
const { homeValidation } = require('../../validations');
const homeController = require('../../controllers/home.controller');

router
    .route('/')
    .get(homeController.getHome)
    .put(auth, uploadHomeImages, validate(homeValidation.updateHomeValidation), homeController.updateHome);

module.exports = router;
