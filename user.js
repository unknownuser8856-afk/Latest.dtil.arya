
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Transaction = require('../models/Transaction');

router.get('/transactions', auth, async (req, res) => {
    const list = await Transaction.find({ user: req.user._id }).sort({ timestamp: -1 });
    res.json(list);
});

module.exports = router;
