/**
 * Basic Express.js Server Project
 * A complete server implementation with proper structure and best practices
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

// Import routes
const userRoutes = require('./routes/userRoutes');
const postRoutes = require('./routes/postRoutes');
const authRoutes = require('./routes/authRoutes');

// Import middleware
const { errorHandler, notFound } = require('./middleware/errorMiddleware');
const { authenticateToken } = require('./middleware/authMiddleware');

// Import database connection
const { connectDB } = require('./config/database');

// Create Express app
const app = express();
const PORT = process.env.PORT || 3000;

console.log('🚀 Starting Basic Express.js Server Project\n');

// Security middleware
console.log('🔒 Setting up security middleware...');
app.use(helmet());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// CORS
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// Logging
app.use(morgan('combined'));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files
app.use('/static', express.static('public'));

// Request logging middleware
app.use((req, res, next) => {
  req.requestTime = new Date().toISOString();
  console.log(`📝 ${req.requestTime} - ${req.method} ${req.originalUrl}`);
  next();
});

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: req.requestTime,
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    version: process.env.npm_package_version || '1.0.0'
  });
});

// API routes
console.log('🛣️  Setting up API routes...');
app.use('/api/auth', authRoutes);
app.use('/api/users', authenticateToken, userRoutes);
app.use('/api/posts', authenticateToken, postRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Basic Express.js Server Project!',
    version: process.env.npm_package_version || '1.0.0',
    timestamp: req.requestTime,
    documentation: {
      health: 'GET /health - Server health check',
      auth: 'POST /api/auth/login - User login',
      users: 'GET /api/users - Get all users (requires auth)',
      posts: 'GET /api/posts - Get all posts (requires auth)'
    }
  });
});

// 404 handler
app.use(notFound);

// Error handler
app.use(errorHandler);

// Start server
async function startServer() {
  try {
    // Connect to database
    if (process.env.NODE_ENV !== 'test') {
      await connectDB();
    }
    
    const server = app.listen(PORT, () => {
      console.log(`✅ Server running on port ${PORT}`);
      console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔗 Health check: http://localhost:${PORT}/health`);
      console.log(`📚 API base: http://localhost:${PORT}/api`);
      
      console.log('\n🔧 Available Endpoints:');
      console.log('• GET / - API documentation');
      console.log('• GET /health - Server health check');
      console.log('• POST /api/auth/login - User authentication');
      console.log('• GET /api/users - Get users (authenticated)');
      console.log('• GET /api/posts - Get posts (authenticated)');
      
      console.log('\n💡 Test with curl:');
      console.log(`curl http://localhost:${PORT}/health`);
      console.log(`curl -X POST http://localhost:${PORT}/api/auth/login -H "Content-Type: application/json" -d '{"email":"test@example.com","password":"password123"}'`);
    });
    
    // Graceful shutdown
    const gracefulShutdown = async (signal) => {
      console.log(`\n🛑 ${signal} received, shutting down gracefully`);
      
      server.close(async () => {
        console.log('✅ HTTP server closed');
        
        // Close database connections here if needed
        console.log('✅ Graceful shutdown completed');
        process.exit(0);
      });
      
      // Force exit after 10 seconds
      setTimeout(() => {
        console.error('❌ Could not close connections in time, forcefully shutting down');
        process.exit(1);
      }, 10000);
    };
    
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
    
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Start server if this file is run directly
if (require.main === module) {
  startServer();
}

module.exports = app;
