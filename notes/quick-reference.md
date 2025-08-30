# Node.js & Express.js Quick Reference

## 🚀 Getting Started

### Basic Server Setup
```javascript
const express = require('express');
const app = express();
const port = 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.send('Hello World!');
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
```

### Package.json Scripts
```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "test": "jest",
    "lint": "eslint ."
  }
}
```

---

## 📚 Node.js Core Concepts

### Event Loop Phases
1. **Timers** - `setTimeout`, `setInterval`
2. **Pending callbacks** - I/O callbacks
3. **Idle, prepare** - Internal use
4. **Poll** - I/O events
5. **Check** - `setImmediate`
6. **Close callbacks** - Close events
7. **Microtasks** - `process.nextTick`, Promises

### Module Systems
```javascript
// CommonJS
module.exports = { function1, function2 };
const { function1 } = require('./module');

// ES6 Modules
export { function1, function2 };
import { function1 } from './module.js';
```

### File System Operations
```javascript
const fs = require('fs');

// Async (non-blocking)
fs.readFile('file.txt', 'utf8', (err, data) => {
  if (err) throw err;
  console.log(data);
});

// Sync (blocking)
const data = fs.readFileSync('file.txt', 'utf8');

// Promise-based
const fsPromises = require('fs').promises;
const data = await fsPromises.readFile('file.txt', 'utf8');
```

### Environment Variables
```javascript
// Access
const port = process.env.PORT || 3000;
const nodeEnv = process.env.NODE_ENV || 'development';

// Set
process.env.CUSTOM_VAR = 'value';

// Using dotenv
require('dotenv').config();
```

---

## 🛣️ Express.js Routing

### Basic Routes
```javascript
app.get('/users', (req, res) => {
  res.json({ message: 'Get all users' });
});

app.post('/users', (req, res) => {
  res.status(201).json({ message: 'User created' });
});

app.put('/users/:id', (req, res) => {
  res.json({ message: `Update user ${req.params.id}` });
});

app.delete('/users/:id', (req, res) => {
  res.json({ message: `Delete user ${req.params.id}` });
});
```

### Route Parameters
```javascript
app.get('/users/:id/posts/:postId', (req, res) => {
  const { id, postId } = req.params;
  res.json({ userId: id, postId: postId });
});
```

### Query Strings
```javascript
app.get('/search', (req, res) => {
  const { q, page = 1, limit = 10 } = req.query;
  res.json({ search: q, page, limit });
});
```

### Route Chaining
```javascript
app.route('/users')
  .get(getAllUsers)
  .post(createUser);

app.route('/users/:id')
  .get(getUser)
  .put(updateUser)
  .delete(deleteUser);
```

---

## 🔧 Middleware

### Built-in Middleware
```javascript
// Parse JSON bodies
app.use(express.json({ limit: '10mb' }));

// Parse URL-encoded bodies
app.use(express.urlencoded({ extended: true }));

// Serve static files
app.use('/static', express.static('public'));
```

### Custom Middleware
```javascript
// Application-level
app.use((req, res, next) => {
  req.requestTime = new Date().toISOString();
  next();
});

// Route-specific
app.use('/api', (req, res, next) => {
  console.log('API route accessed');
  next();
});

// Route-level
app.get('/users', authMiddleware, (req, res) => {
  res.json(users);
});
```

### Authentication Middleware
```javascript
const authenticateToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }
  
  try {
    const user = jwt.verify(token, process.env.JWT_SECRET);
    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ error: 'Invalid token' });
  }
};
```

---

## 🗄️ Database Operations

### PostgreSQL Connection
```javascript
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD
});

// Query
const result = await pool.query('SELECT * FROM users WHERE id = $1', [userId]);
```

### MongoDB Connection
```javascript
const { MongoClient } = require('mongodb');

const client = new MongoClient(process.env.MONGODB_URI);
await client.connect();
const db = client.db('mydb');

// Query
const users = await db.collection('users').find({}).toArray();
```

### Mongoose (MongoDB ODM)
```javascript
const mongoose = require('mongoose');

await mongoose.connect(process.env.MONGODB_URI);

const User = mongoose.model('User', {
  name: String,
  email: String,
  age: Number
});

const users = await User.find({});
```

---

## 🚨 Error Handling

### Try-Catch
```javascript
try {
  const result = await riskyOperation();
  res.json(result);
} catch (error) {
  console.error('Error:', error);
  res.status(500).json({ error: 'Operation failed' });
}
```

### Error Middleware
```javascript
app.use((err, req, res, next) => {
  console.error(err.stack);
  
  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';
  
  res.status(status).json({
    error: { message, status, timestamp: new Date().toISOString() }
  });
});
```

### Custom Error Classes
```javascript
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
  }
}

// Usage
throw new AppError('User not found', 404);
```

---

## 🔒 Security

### CORS
```javascript
const cors = require('cors');

app.use(cors({
  origin: ['http://localhost:3000', 'https://myapp.com'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE']
}));
```

### Helmet (Security Headers)
```javascript
const helmet = require('helmet');

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"]
    }
  }
}));
```

### Rate Limiting
```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

### Input Validation
```javascript
const { body, validationResult } = require('express-validator');

const validateUser = [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  }
];
```

---

## 📊 Response Handling

### HTTP Status Codes
```javascript
// Success
res.status(200).json(data);           // OK
res.status(201).json(data);           // Created
res.status(204).send();               // No Content

// Client Errors
res.status(400).json({ error: 'Bad Request' });           // Bad Request
res.status(401).json({ error: 'Unauthorized' });          // Unauthorized
res.status(403).json({ error: 'Forbidden' });             // Forbidden
res.status(404).json({ error: 'Not Found' });             // Not Found
res.status(422).json({ error: 'Validation Error' });      // Unprocessable Entity

// Server Errors
res.status(500).json({ error: 'Internal Server Error' }); // Internal Server Error
res.status(502).json({ error: 'Bad Gateway' });           // Bad Gateway
res.status(503).json({ error: 'Service Unavailable' });   // Service Unavailable
```

### Response Methods
```javascript
// Send data
res.json({ message: 'Success', data: result });
res.send('Plain text response');
res.sendFile('/path/to/file.html');

// Set headers
res.set('Content-Type', 'application/json');
res.set({
  'X-Custom-Header': 'value',
  'Cache-Control': 'no-cache'
});

// Redirect
res.redirect('/new-url');
res.redirect(301, '/permanent-redirect');

// Download
res.download('/path/to/file.pdf', 'filename.pdf');
```

---

## 🧪 Testing

### Jest Test Example
```javascript
const request = require('supertest');
const app = require('../app');

describe('User API', () => {
  it('should create a new user', async () => {
    const response = await request(app)
      .post('/api/users')
      .send({ name: 'John', email: 'john@example.com' })
      .expect(201);
    
    expect(response.body).toHaveProperty('id');
    expect(response.body.name).toBe('John');
  });
});
```

### Supertest Setup
```javascript
const request = require('supertest');
const app = require('../app');

// Test GET request
const response = await request(app)
  .get('/api/users')
  .expect(200);

// Test POST request
const response = await request(app)
  .post('/api/users')
  .send(userData)
  .expect(201);
```

---

## 🚀 Deployment

### Environment Variables
```bash
# Production
NODE_ENV=production
PORT=3000
DB_HOST=production-db.com
JWT_SECRET=super-secret-key

# Development
NODE_ENV=development
PORT=3000
DB_HOST=localhost
JWT_SECRET=dev-secret
```

### PM2 Configuration
```javascript
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'my-app',
    script: 'server.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'development'
    },
    env_production: {
      NODE_ENV: 'production'
    }
  }]
};
```

### Docker Example
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

---

## 📝 Best Practices

### Code Organization
```
project/
├── config/          # Configuration files
├── controllers/     # Route handlers
├── middleware/      # Custom middleware
├── models/          # Data models
├── routes/          # Route definitions
├── services/        # Business logic
├── utils/           # Utility functions
├── tests/           # Test files
├── logs/            # Log files
└── server.js        # Main server file
```

### Async/Await Pattern
```javascript
// Good
app.get('/users', async (req, res, next) => {
  try {
    const users = await User.find({});
    res.json(users);
  } catch (error) {
    next(error);
  }
});

// Better with wrapper
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

app.get('/users', asyncHandler(async (req, res) => {
  const users = await User.find({});
  res.json(users);
}));
```

### Error Handling Strategy
```javascript
// Centralized error handling
app.use((err, req, res, next) => {
  const status = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  
  if (process.env.NODE_ENV === 'development') {
    res.status(status).json({
      error: { message, status, stack: err.stack }
    });
  } else {
    res.status(status).json({
      error: { message, status }
    });
  }
});
```

---

## 🔍 Debugging

### Console Logging
```javascript
console.log('Debug info:', { user, action, timestamp });
console.error('Error occurred:', error);
console.warn('Warning:', warningMessage);
console.table(arrayOfObjects);
```

### Debug Module
```javascript
const debug = require('debug')('app:server');

debug('Server starting...');
debug('Database connected');
debug('Request received:', req.method, req.url);
```

### Morgan Logging
```javascript
const morgan = require('morgan');

// Combined format
app.use(morgan('combined'));

// Custom format
app.use(morgan(':method :url :status :response-time ms'));
```

---

## 📚 Common Patterns

### Repository Pattern
```javascript
class UserRepository {
  async findById(id) {
    return await User.findById(id);
  }
  
  async create(userData) {
    return await User.create(userData);
  }
  
  async update(id, updateData) {
    return await User.findByIdAndUpdate(id, updateData, { new: true });
  }
}
```

### Service Layer Pattern
```javascript
class UserService {
  constructor(userRepository) {
    this.userRepository = userRepository;
  }
  
  async createUser(userData) {
    // Business logic here
    const user = await this.userRepository.create(userData);
    return user;
  }
}
```

### Factory Pattern
```javascript
class DatabaseFactory {
  static createConnection(type) {
    switch (type) {
      case 'postgres':
        return new PostgresConnection();
      case 'mongodb':
        return new MongoConnection();
      default:
        throw new Error('Unknown database type');
    }
  }
}
```

---

## 🎯 Performance Tips

### Caching
```javascript
const NodeCache = require('node-cache');
const cache = new NodeCache({ stdTTL: 600 });

app.get('/users', (req, res) => {
  const cached = cache.get('users');
  if (cached) {
    return res.json(cached);
  }
  
  const users = getUsersFromDB();
  cache.set('users', users);
  res.json(users);
});
```

### Database Optimization
```javascript
// Use indexes
await User.createIndexes({ email: 1 });
await User.createIndexes({ created_at: -1 });

// Limit results
const users = await User.find({})
  .limit(10)
  .skip((page - 1) * 10)
  .select('name email') // Only select needed fields
  .lean(); // Convert to plain objects
```

### Compression
```javascript
const compression = require('compression');

app.use(compression({
  level: 6,
  threshold: 1024
}));
```

---

## 🚨 Common Issues & Solutions

### CORS Errors
```javascript
// Solution: Proper CORS configuration
app.use(cors({
  origin: true, // Allow all origins in development
  credentials: true
}));
```

### Body Parser Issues
```javascript
// Solution: Proper middleware order
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Then your routes
```

### Async Error Handling
```javascript
// Problem: Unhandled promise rejections
// Solution: Use asyncHandler wrapper
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
```

### Memory Leaks
```javascript
// Problem: Event listeners not removed
// Solution: Clean up in componentWillUnmount or similar
process.on('SIGTERM', () => {
  server.close(() => {
    // Clean up connections
    process.exit(0);
  });
});
```

---

## 📖 Additional Resources

### Official Documentation
- [Node.js Documentation](https://nodejs.org/docs/)
- [Express.js Documentation](https://expressjs.com/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [MongoDB Documentation](https://docs.mongodb.com/)

### Useful Packages
- **Validation**: `express-validator`, `joi`
- **Authentication**: `passport`, `jsonwebtoken`
- **Database**: `mongoose`, `sequelize`, `prisma`
- **Testing**: `jest`, `supertest`, `mocha`
- **Logging**: `winston`, `morgan`
- **Security**: `helmet`, `cors`, `express-rate-limit`

### Learning Path
1. **Node.js Fundamentals** - Event loop, modules, async programming
2. **Express.js Basics** - Routing, middleware, error handling
3. **Database Integration** - PostgreSQL, MongoDB connections
4. **Authentication & Security** - JWT, validation, CORS
5. **Testing & Deployment** - Unit tests, CI/CD, Docker
6. **Advanced Concepts** - Microservices, caching, monitoring

---

## 💡 Pro Tips

1. **Always use environment variables** for configuration
2. **Implement proper error handling** at every level
3. **Use middleware** for cross-cutting concerns
4. **Validate input** before processing
5. **Implement logging** for debugging and monitoring
6. **Use connection pooling** for database connections
7. **Implement rate limiting** to prevent abuse
8. **Use HTTPS** in production
9. **Implement health checks** for monitoring
10. **Write tests** for critical functionality
