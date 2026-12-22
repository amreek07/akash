const express = require('express');
const authRoutes = require('./auth.route');
const categoryRoutes = require('./category.route');
const courseRoutes = require('./course.route');
const responseRoutes = require('./response.route');
const footerRoutes = require('./footer.route');
const aboutRoutes = require('./about.route');
const galleryRoutes = require('./gallery.route');
const notificationRoutes = require('./notification.route');
const partnerRoutes = require('./partner.route');
const studentRoutes = require('./student.route');
const dashboardRoutes = require('./dashboard.route');
const reviewRoutes = require('./review.route');
const router = express.Router();

router.use('/auth', authRoutes);
router.use('/category', categoryRoutes);
router.use('/course', courseRoutes);
router.use('/response', responseRoutes);
router.use('/footer', footerRoutes);
router.use('/about', aboutRoutes);
router.use('/gallery', galleryRoutes);
router.use('/notification', notificationRoutes);
router.use('/partner', partnerRoutes);
router.use('/student', studentRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/review', reviewRoutes);

module.exports = router;