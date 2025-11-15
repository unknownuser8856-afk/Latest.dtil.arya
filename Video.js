const mongoose = require('mongoose');

const VideoSchema = new mongoose.Schema({
  title: String,
  description: String,
  fileKey: String,
  fileUrl: String,
  duration: String,
  size: Number,
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  uploadedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Video', VideoSchema);
