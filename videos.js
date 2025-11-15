const express = require('express');
const router = express.Router();
const multer = require('multer');
const multerS3 = require('multer-s3');
const AWS = require('aws-sdk');
const auth = require('../middleware/auth');
const Video = require('../models/Video');
const Transaction = require('../models/Transaction');

AWS.config.update({
  region: process.env.S3_REGION || 'us-east-1',
  accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
  secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || ''
});
const s3 = new AWS.S3();

// fallback local storage if S3 not configured
let upload;
if (process.env.S3_BUCKET) {
  upload = multer({
    storage: multerS3({
      s3,
      bucket: process.env.S3_BUCKET,
      acl: 'private',
      metadata: (req, file, cb) => cb(null, { fieldName: file.fieldname }),
      key: (req, file, cb) => {
        const key = `videos/${Date.now()}_${file.originalname.replace(/\s+/g,'_')}`;
        cb(null, key);
      }
    }),
    limits: { fileSize: 200 * 1024 * 1024 }
  });
} else {
  const storage = multer.diskStorage({
    destination: function (req, file, cb) { cb(null, 'uploads/'); },
    filename: function (req, file, cb) { cb(null, Date.now() + '_' + file.originalname.replace(/\s+/g,'_')); }
  });
  upload = multer({ storage });
}

router.post('/upload', auth, upload.single('video'), async (req, res) => {
  try {
    const { title, description } = req.body;
    const file = req.file;
    const video = new Video({
      title,
      description,
      fileKey: file.key || file.filename,
      fileUrl: '',
      size: file.size,
      uploadedBy: req.user._id
    });
    await video.save();

    req.user.credits += 10;
    await req.user.save();

    await Transaction.create({ user: req.user._id, type: 'Video Upload', amount: 10, description: `Uploaded ${title}` });

    res.json({ video, credits: req.user.credits });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Upload failed', error: err.message });
  }
});

router.get('/:id/play', auth, async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) return res.status(404).json({ message: 'Not found' });

    if (process.env.S3_BUCKET) {
      const params = { Bucket: process.env.S3_BUCKET, Key: video.fileKey, Expires: 60 * 10 };
      const url = s3.getSignedUrl('getObject', params);
      res.json({ url });
    } else {
      // serve local file
      const url = `/uploads/${video.fileKey}`;
      res.json({ url });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
