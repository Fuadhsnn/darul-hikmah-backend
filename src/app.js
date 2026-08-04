const express    = require('express');
const cors       = require('cors');
const path       = require('path');
require('dotenv').config();

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',') : '*',
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

const uploadDir = process.env.VERCEL ? '/tmp/uploads' : path.join(__dirname, 'uploads');
app.use('/uploads', express.static(uploadDir));

app.get('/', (req, res) => {
  res.json({
    name:    'Majelis Taklim Darul Hikmah API',
    version: '1.0.0',
    status:  'running',
    docs:    {
      auth:      '/api/auth',
      teachers:  '/api/teachers',
      schedules: '/api/schedules',
      activities:'/api/activities',
      galleries: '/api/galleries',
      images:    '/uploads/{filename}'
    }
  });
});

const authRoutes      = require('./routes/auth');
const teacherRoutes   = require('./routes/teachers');
const scheduleRoutes  = require('./routes/schedules');
const activityRoutes  = require('./routes/activities');
const galleryRoutes   = require('./routes/galleries');

app.use('/api/auth',       authRoutes);
app.use('/api/teachers',   teacherRoutes);
app.use('/api/schedules',  scheduleRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/galleries',  galleryRoutes);

app.use((err, req, res, next) => {
  console.error(err.stack);
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ success: false, message: 'File terlalu besar. Maksimal 5MB.' });
  }
  res.status(500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint tidak ditemukan.'
  });
});

module.exports = app;
