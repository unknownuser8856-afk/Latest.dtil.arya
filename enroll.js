const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const Transaction = require('../models/Transaction');

router.post('/:courseId', auth, async (req, res) => {
  const course = await Course.findById(req.params.courseId);
  if (!course) return res.status(404).json({ message: 'Course not found' });
  if (req.user.credits < course.price) return res.status(400).json({ message: 'Insufficient credits' });

  req.user.credits -= course.price;
  await req.user.save();

  const exists = await Enrollment.findOne({ user: req.user._id, course: course._id });
  if (!exists) await Enrollment.create({ user: req.user._id, course: course._id });

  await Transaction.create({
    user: req.user._id, type: 'Course Enrollment', amount: -course.price, description: `Enrolled in ${course.title}`
  });

  res.json({ message: 'Enrolled', credits: req.user.credits });
});

module.exports = router;
