const mongoose = require('mongoose');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

const normalizeLessons = (lessons) => {
  if (!Array.isArray(lessons)) return [];
  return lessons
    .filter(
      (lesson) =>
        lesson &&
        String(lesson.title || '').trim() &&
        String(lesson.content || '').trim()
    )
    .map((lesson) => ({
      title: String(lesson.title).trim(),
      content: String(lesson.content).trim(),
    }));
};

const findOwnedCourse = async (id, user) => {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error('Invalid course id');
    error.statusCode = 400;
    throw error;
  }

  const course = await Course.findById(id);

  if (!course) {
    const error = new Error('Course not found');
    error.statusCode = 404;
    throw error;
  }

  const isOwner = course.instructor.toString() === user._id.toString();

  if (!isOwner && user.role !== 'admin') {
    const error = new Error('You can only manage courses you created');
    error.statusCode = 403;
    throw error;
  }

  return course;
};

const getCourses = async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.category) filter.category = req.query.category;
    if (req.query.instructor) filter.instructor = req.query.instructor;

    const courses = await Course.find(filter)
      .populate('instructor', 'name email')
      .sort({ createdAt: -1 });

    return res.json(courses);
  } catch (error) {
    return next(error);
  }
};

const getCourseById = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid course id' });
    }

    const course = await Course.findById(req.params.id).populate('instructor', 'name email');

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    return res.json(course);
  } catch (error) {
    return next(error);
  }
};

const createCourse = async (req, res, next) => {
  try {
    const { title, description, category, price, lessons } = req.body;
    const errors = [];

    if (!title || !String(title).trim()) errors.push('Course title is required');
    if (!description || !String(description).trim()) errors.push('Course description is required');
    if (!category || !String(category).trim()) errors.push('Course category is required');

    const numericPrice = Number(price);
    if (price === undefined || price === null || price === '' || Number.isNaN(numericPrice) || numericPrice < 0) {
      errors.push('Price must be zero or a positive number');
    }

    if (errors.length) {
      return res.status(400).json({ message: errors[0], errors });
    }

    const course = await Course.create({
      title: String(title).trim(),
      description: String(description).trim(),
      category: String(category).trim(),
      price: numericPrice,
      lessons: normalizeLessons(lessons),
      instructor: req.user._id,
    });

    await course.populate('instructor', 'name email');

    return res.status(201).json(course);
  } catch (error) {
    return next(error);
  }
};

const updateCourse = async (req, res, next) => {
  try {
    const course = await findOwnedCourse(req.params.id, req.user);
    const { title, description, category, price, lessons } = req.body;

    if (title !== undefined) {
      if (!String(title).trim()) {
        return res.status(400).json({ message: 'Course title cannot be empty' });
      }
      course.title = String(title).trim();
    }

    if (description !== undefined) {
      if (!String(description).trim()) {
        return res.status(400).json({ message: 'Course description cannot be empty' });
      }
      course.description = String(description).trim();
    }

    if (category !== undefined) {
      if (!String(category).trim()) {
        return res.status(400).json({ message: 'Course category cannot be empty' });
      }
      course.category = String(category).trim();
    }

    if (price !== undefined) {
      const numericPrice = Number(price);
      if (Number.isNaN(numericPrice) || numericPrice < 0) {
        return res.status(400).json({ message: 'Price must be zero or a positive number' });
      }
      course.price = numericPrice;
    }

    if (lessons !== undefined) {
      course.lessons = normalizeLessons(lessons);
    }

    await course.save();
    await course.populate('instructor', 'name email');

    return res.json(course);
  } catch (error) {
    return next(error);
  }
};

const deleteCourse = async (req, res, next) => {
  try {
    const course = await findOwnedCourse(req.params.id, req.user);

    await Enrollment.deleteMany({ course: course._id });
    await course.deleteOne();

    return res.json({ message: 'Course deleted', id: course._id });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getCourses, getCourseById, createCourse, updateCourse, deleteCourse };
