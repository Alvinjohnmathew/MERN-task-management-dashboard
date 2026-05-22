const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const { errorHandler } = require('./middleware/errorMiddleware');

// Load environment variables
dotenv.config();

// Connect to MongoDB (with built-in resilience)
connectDB();

const app = express();

// Security / Request Parsing Middleware
app.use(cors({
  origin: '*', // Allow all origins in development, update for production security
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// DB Connection status probe endpoint for frontend alert system
app.get('/api/db-status', (req, res) => {
  res.json({
    success: true,
    connected: !!global.isMongoConnected,
    mode: global.isMongoConnected ? 'MongoDB Production' : 'JSON File Database (resilient development fallback)'
  });
});

// Mounting Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// Base route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'MERN Task Management Dashboard API is operational',
    database: global.isMongoConnected ? 'Connected (MongoDB)' : 'Connected (JSON Fallback DB Mode)'
  });
});

// Error handling middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Express server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
