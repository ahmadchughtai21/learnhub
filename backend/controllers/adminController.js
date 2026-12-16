const mongoose = require('mongoose');
const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

const getUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    return res.json(users);
  } catch (error) {
    return next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Invalid user id' });
    }

    if (id === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot delete your own account' });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const ownedCourses = await Course.find({ instructor: user._id }).select('_id');
    const courseIds = ownedCourses.map((course) => course._id);

    await Enrollment.deleteMany({
      $or: [{ student: user._id }, { course: { $in: courseIds } }],
    });
    await Course.deleteMany({ instructor: user._id });
    await user.deleteOne();

    return res.json({ message: 'User deleted', id: user._id });
  } catch (error) {
    return next(error);
  }
};

const getAnalytics = async (req, res, next) => {
  try {
    const [totalUsers, totalCourses, totalEnrollments, roleCounts, topCourses, progressSummary, revenueSummary] =
      await Promise.all([
        User.countDocuments(),
        Course.countDocuments(),
        Enrollment.countDocuments(),
        User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
        Enrollment.aggregate([
          { $group: { _id: '$course', enrollments: { $sum: 1 }, averageProgress: { $avg: '$progress' } } },
          { $sort: { enrollments: -1 } },
          { $limit: 5 },
          { $lookup: { from: 'courses', localField: '_id', foreignField: '_id', as: 'course' } },
          { $unwind: '$course' },
          {
            $project: {
              _id: 0,
              courseId: '$_id',
              title: '$course.title',
              category: '$course.category',
              price: '$course.price',
              enrollments: 1,
              averageProgress: { $round: ['$averageProgress', 0] },
            },
          },
        ]),
        Enrollment.aggregate([{ $group: { _id: null, averageProgress: { $avg: '$progress' } } }]),
        Enrollment.aggregate([
          { $lookup: { from: 'courses', localField: 'course', foreignField: '_id', as: 'course' } },
          { $unwind: '$course' },
          { $group: { _id: null, total: { $sum: '$course.price' } } },
        ]),
      ]);

    const roles = roleCounts.reduce(
      (accumulator, entry) => ({ ...accumulator, [entry._id]: entry.count }),
      { admin: 0, instructor: 0, student: 0 }
    );

    return res.json({
      totals: {
        users: totalUsers,
        courses: totalCourses,
        enrollments: totalEnrollments,
        revenue: revenueSummary[0] ? revenueSummary[0].total : 0,
        averageProgress: Math.round(progressSummary[0] ? progressSummary[0].averageProgress : 0),
      },
      roles,
      topCourses,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getUsers, deleteUser, getAnalytics };
