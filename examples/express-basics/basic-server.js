/**
 * Basic Express.js Server Example
 * Demonstrates server setup, middleware, and basic routing
 */

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

// Create Express app
const app = express();
const PORT = process.env.PORT || 3000;

console.log('🚀 Starting Basic Express.js Server\n');

// Middleware
console.log('📦 Setting up middleware...');

// CORS middleware
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));

// Logging middleware
app.use(morgan('combined'));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Static files middleware
app.use('/static', express.static('public'));

// Custom middleware
app.use((req, res, next) => {
  console.log(`📝 ${new Date().toISOString()} - ${req.method} ${req.url}`);
  req.requestTime = new Date().toISOString();
  next();
});

// Routes
console.log('🛣️  Setting up routes...');

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Express.js Basic Server!',
    timestamp: req.requestTime,
    endpoints: [
      'GET / - This message',
      'GET /api/users - Get all users',
      'GET /api/users/:id - Get user by ID',
      'POST /api/users - Create new user',
      'PUT /api/users/:id - Update user',
      'DELETE /api/users/:id - Delete user',
      'GET /api/health - Health check'
    ]
  });
});

// Health check route
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: req.requestTime,
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Users routes
app.get('/api/users', (req, res) => {
  // Simulate database query
  const users = [
    { id: 1, name: 'John Doe', email: 'john@example.com' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com' },
    { id: 3, name: 'Bob Johnson', email: 'bob@example.com' }
  ];
  
  res.json({
    success: true,
    count: users.length,
    data: users,
    timestamp: req.requestTime
  });
});

app.get('/api/users/:id', (req, res) => {
  const { id } = req.params;
  
  // Simulate database query
  const user = { id: parseInt(id), name: 'John Doe', email: 'john@example.com' };
  
  if (!user) {
    return res.status(404).json({
      success: false,
      error: 'User not found'
    });
  }
  
  res.json({
    success: true,
    data: user,
    timestamp: req.requestTime
  });
});

app.post('/api/users', (req, res) => {
  const { name, email } = req.body;
  
  // Validation
  if (!name || !email) {
    return res.status(400).json({
      success: false,
      error: 'Name and email are required'
    });
  }
  
  // Simulate creating user
  const newUser = {
    id: Date.now(),
    name,
    email,
    created_at: req.requestTime
  };
  
  res.status(201).json({
    success: true,
    message: 'User created successfully',
    data: newUser,
    timestamp: req.requestTime
  });
});

app.put('/api/users/:id', (req, res) => {
  const { id } = req.params;
  const { name, email } = req.body;
  
  // Validation
  if (!name && !email) {
    return res.status(400).json({
      success: false,
      error: 'At least one field (name or email) is required'
    });
  }
  
  // Simulate updating user
  const updatedUser = {
    id: parseInt(id),
    name: name || 'John Doe',
    email: email || 'john@example.com',
    updated_at: req.requestTime
  };
  
  res.json({
    success: true,
    message: 'User updated successfully',
    data: updatedUser,
    timestamp: req.requestTime
  });
});

app.delete('/api/users/:id', (req, res) => {
  const { id } = req.params;
  
  // Simulate deleting user
  res.json({
    success: true,
    message: `User ${id} deleted successfully`,
    timestamp: req.requestTime
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
    timestamp: req.requestTime
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('❌ Error:', err);
  
  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal server error',
    timestamp: req.requestTime,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
  console.log(`🌐 Open http://localhost:${PORT} in your browser`);
  console.log(`📚 API documentation available at http://localhost:${PORT}/api/health`);
  
  console.log('\n🔧 Available Commands:');
  console.log('• GET / - View available endpoints');
  console.log('• GET /api/health - Check server health');
  console.log('• GET /api/users - Get all users');
  console.log('• POST /api/users - Create user (send JSON with name and email)');
  console.log('• PUT /api/users/:id - Update user');
  console.log('• DELETE /api/users/:id - Delete user');
  
  console.log('\n💡 Test with curl:');
  console.log(`curl http://localhost:${PORT}/api/users`);
  console.log(`curl -X POST http://localhost:${PORT}/api/users -H "Content-Type: application/json" -d '{"name":"Test User","email":"test@example.com"}'`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('🛑 SIGINT received, shutting down gracefully');
  process.exit(0);
});
