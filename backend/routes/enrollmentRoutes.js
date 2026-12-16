const express = require('express');
const { enroll, getMyCourses } = require('../controllers/enrollmentController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/enroll', protect, authorize('student'), enroll);
router.get('/my-courses', protect, authorize('student'), getMyCourses);

module.exports = router;
