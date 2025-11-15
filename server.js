require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/auth');
const videosRoutes = require('./routes/videos');
const coursesRoutes = require('./routes/courses');
const enrollRoutes = require('./routes/enroll');
const userRoutes = require('./routes/user');

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_ORIGIN || '*',
  credentials: true
}));
app.use(express.json());

// Serve frontend static files if present
const frontendPath = path.join(__dirname, '..', 'frontend');
app.use(express.static(frontendPath));

app.use('/api/auth', authRoutes);
app.use('/api/videos', videosRoutes);
app.use('/api/courses', coursesRoutes);
app.use('/api/enroll', enrollRoutes);
app.use('/api/user', userRoutes);

// Fallback to index.html for SPA routing
app.get('*', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

const PORT = process.env.PORT || 4000;

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/skillshare', { })
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log('Server running on', PORT));
  })
  .catch(err => {
    console.error('MongoDB error:', err);
    process.exit(1);
  });
