const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Course = require('../models/Course');

router.post('/', auth, async (req, res) => {
  const { title, description, category, price, videoIds = [] } = req.body;
  try {
    const course = new Course({
      title, description, category, price,
      instructor: req.user._id,
      videos: videoIds
    });
    await course.save();
    res.json(course);
  } catch (err) {
    console.error(err); res.status(500).json({ message: 'Server error' });
  }
});

router.get('/', async (req, res) => {
  const { q, category, priceMin, priceMax } = req.query;
  const filter = {};
  if (q) filter.title = new RegExp(q, 'i');
  if (category) filter.category = category;
  if (priceMin || priceMax) filter.price = {};
  if (priceMin) filter.price.$gte = Number(priceMin);
  if (priceMax) filter.price.$lte = Number(priceMax);

  const courses = await Course.find(filter).populate('instructor', 'name initials').populate('videos');
  res.json(courses);
});

router.get('/:id', async (req, res) => {
  const course = await Course.findById(req.params.id).populate('instructor', 'name initials').populate('videos');
  if (!course) return res.status(404).json({ message: 'Not found' });
  res.json(course);
});

module.exports = router;
