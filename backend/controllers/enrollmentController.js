const mongoose = require('mongoose');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

const populateCourse = {
  path: 'course',
  populate: { path: 'instructor', select: 'name email' },
};

const enroll = async (req, res, next) => {
  try {
    const courseId = req.body.courseId || req.body.course;

    if (!mongoose.isValidObjectId(courseId)) {
      return res.status(400).json({ message: 'A valid course id is required' });
    }

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const existing = await Enrollment.findOne({ student: req.user._id, course: course._id });

    if (existing) {
      return res.status(400).json({ message: 'You are already enrolled in this course' });
    }

    const enrollment = await Enrollment.create({
      student: req.user._id,
      course: course._id,
    });

    await enrollment.populate(populateCourse);

    return res.status(201).json(enrollment);
  } catch (error) {
    return next(error);
  }
};

const getMyCourses = async (req, res, next) => {
  try {
    const enrollments = await Enrollment.find({ student: req.user._id })
      .populate(populateCourse)
      .sort({ createdAt: -1 });

    return res.json(enrollments);
  } catch (error) {
    return next(error);
  }
};

module.exports = { enroll, getMyCourses };
