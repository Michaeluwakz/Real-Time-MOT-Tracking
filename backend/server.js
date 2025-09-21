const express = require('express');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
const multer = require('multer');
const sharp = require('sharp');
const axios = require('axios');
const cron = require('node-cron');
const fs = require('fs-extra');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Configuration
const PORT = process.env.PORT || 4000;
const PYTHON_API_URL = process.env.PYTHON_API_URL || 'http://localhost:5001';

// Global variables
let isProcessing = false;
let currentFrame = null;
let trackingData = {
  objects: [],
  counts: {},
  paths: {},
  statistics: {
    totalFrames: 0,
    averageFPS: 0,
    startTime: null
  }
};

// File upload configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, 'uploads');
    fs.ensureDirSync(uploadDir);
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

const upload = multer({ storage });

// Routes
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    system: 'Real-Time MOT System',
    version: '1.0.0',
    uptime: process.uptime()
  });
});

app.get('/api/tracking-data', (req, res) => {
  res.json(trackingData);
});

app.post('/api/start-tracking', async (req, res) => {
  try {
    if (isProcessing) {
      return res.json({ 
        status: 'already_running', 
        message: 'Tracking is already active' 
      });
    }

    const { video_source = 0, config = {} } = req.body;
    
    // Start Python processing service
    const response = await axios.post(`${PYTHON_API_URL}/api/start-tracking`, {
      video_source,
      config
    });

    isProcessing = true;
    trackingData.statistics.startTime = new Date();
    
    res.json({ 
      status: 'started', 
      message: 'Tracking started successfully',
      data: response.data 
    });
  } catch (error) {
    console.error('Error starting tracking:', error.message);
    res.status(500).json({ 
      status: 'error', 
      message: 'Failed to start tracking',
      error: error.message 
    });
  }
});

app.post('/api/stop-tracking', async (req, res) => {
  try {
    const response = await axios.post(`${PYTHON_API_URL}/api/stop-tracking`);
    
    isProcessing = false;
    trackingData.statistics.startTime = null;
    
    res.json({ 
      status: 'stopped', 
      message: 'Tracking stopped successfully',
      data: response.data 
    });
  } catch (error) {
    console.error('Error stopping tracking:', error.message);
    res.status(500).json({ 
      status: 'error', 
      message: 'Failed to stop tracking',
      error: error.message 
    });
  }
});

app.post('/api/reset-data', async (req, res) => {
  try {
    const response = await axios.post(`${PYTHON_API_URL}/api/reset-data`);
    
    trackingData = {
      objects: [],
      counts: {},
      paths: {},
      statistics: {
        totalFrames: 0,
        averageFPS: 0,
        startTime: null
      }
    };
    
    res.json({ 
      status: 'reset', 
      message: 'Tracking data reset successfully',
      data: response.data 
    });
  } catch (error) {
    console.error('Error resetting data:', error.message);
    res.status(500).json({ 
      status: 'error', 
      message: 'Failed to reset data',
      error: error.message 
    });
  }
});

app.post('/api/upload-video', upload.single('video'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ 
        status: 'error', 
        message: 'No video file uploaded' 
      });
    }

    const filePath = req.file.path;
    const fileInfo = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
      path: filePath,
      uploadedAt: new Date().toISOString()
    };

    res.json({ 
      status: 'success', 
      message: 'Video uploaded successfully',
      file: fileInfo 
    });
  } catch (error) {
    console.error('Error uploading video:', error.message);
    res.status(500).json({ 
      status: 'error', 
      message: 'Failed to upload video',
      error: error.message 
    });
  }
});

app.get('/api/analytics', (req, res) => {
  const analytics = {
    totalObjects: Object.values(trackingData.counts).reduce((sum, count) => sum + count, 0),
    objectTypes: trackingData.counts,
    activeTracks: trackingData.objects.length,
    averageConfidence: trackingData.objects.length > 0 
      ? trackingData.objects.reduce((sum, obj) => sum + obj.confidence, 0) / trackingData.objects.length 
      : 0,
    processingTime: trackingData.statistics.startTime 
      ? Date.now() - new Date(trackingData.statistics.startTime).getTime() 
      : 0,
    frameRate: trackingData.statistics.averageFPS
  };

  res.json(analytics);
});

// WebSocket connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.emit('connected', { 
    message: 'Connected to MOT system',
    clientId: socket.id,
    timestamp: new Date().toISOString()
  });

  // Handle frame updates from Python service
  socket.on('frame_update', (data) => {
    trackingData.objects = data.tracking_data.objects || [];
    trackingData.counts = data.tracking_data.counts || {};
    trackingData.paths = data.tracking_data.paths || {};
    trackingData.statistics.totalFrames++;
    
    // Calculate FPS
    if (trackingData.statistics.startTime) {
      const elapsed = (Date.now() - new Date(trackingData.statistics.startTime).getTime()) / 1000;
      trackingData.statistics.averageFPS = trackingData.statistics.totalFrames / elapsed;
    }
    
    // Broadcast to all connected clients
    io.emit('tracking_update', {
      frame: data.frame,
      trackingData: trackingData,
      timestamp: data.timestamp
    });
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Cron job for periodic cleanup
cron.schedule('0 */6 * * *', () => {
  console.log('Running periodic cleanup...');
  
  // Clean up old uploaded files (older than 24 hours)
  const uploadsDir = path.join(__dirname, 'uploads');
  if (fs.existsSync(uploadsDir)) {
    const files = fs.readdirSync(uploadsDir);
    const now = Date.now();
    
    files.forEach(file => {
      const filePath = path.join(uploadsDir, file);
      const stats = fs.statSync(filePath);
      
      if (now - stats.mtime.getTime() > 24 * 60 * 60 * 1000) {
        fs.unlinkSync(filePath);
        console.log(`Deleted old file: ${file}`);
      }
    });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Error:', error);
  res.status(500).json({
    status: 'error',
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

// Start server
server.listen(PORT, () => {
  console.log(`🚀 MOT System Backend running on port ${PORT}`);
  console.log(`📊 Dashboard: http://localhost:${PORT}`);
  console.log(`🔗 Python API: ${PYTHON_API_URL}`);
});

module.exports = app;
