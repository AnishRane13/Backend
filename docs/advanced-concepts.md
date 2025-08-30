# Advanced Node.js and Express.js Concepts

## Table of Contents
1. [Security Best Practices](#security-best-practices)
2. [Testing Strategies](#testing-strategies)
3. [Performance Optimization](#performance-optimization)
4. [Deployment and DevOps](#deployment-and-devops)
5. [Monitoring and Logging](#monitoring-and-logging)
6. [API Design Patterns](#api-design-patterns)
7. [Microservices Architecture](#microservices-architecture)
8. [Real-time Applications](#real-time-applications)

---

## Security Best Practices

### Input Validation and Sanitization

```javascript
const { body, validationResult } = require('express-validator');
const xss = require('xss-clean');
const helmet = require('helmet');

// Input validation middleware
const validateUserInput = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .trim()
    .escape()
    .withMessage('Must be a valid email'),
  
  body('password')
    .isLength({ min: 8 })
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Password must contain at least 8 characters, one uppercase, one lowercase, one number and one special character'),
  
  body('name')
    .trim()
    .escape()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        errors: errors.array() 
      });
    }
    next();
  }
];

// Security middleware
app.use(helmet());
app.use(xss());
app.use(express.json({ limit: '10kb' })); // Limit payload size
```

### Authentication and Authorization

```javascript
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const rateLimit = require('express-rate-limit');

// Rate limiting
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 requests per windowMs
  message: 'Too many login attempts, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

// JWT Authentication
const generateToken = (userId) => {
  return jwt.sign(
    { userId, iat: Date.now() },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );
};

const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ error: 'Invalid token' });
  }
};

// Role-based authorization
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'User not authenticated' });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    
    next();
  };
};

// Usage
app.post('/login', loginLimiter, async (req, res) => {
  const { email, password } = req.body;
  
  try {
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const token = generateToken(user.id);
    res.json({ token, user: { id: user.id, email: user.email, role: user.role } });
  } catch (error) {
    res.status(500).json({ error: 'Login failed' });
  }
});

app.get('/admin', verifyToken, authorize('admin'), (req, res) => {
  res.json({ message: 'Admin access granted' });
});
```

### CORS and Security Headers

```javascript
const cors = require('cors');

// CORS configuration
const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = [
      'http://localhost:3000',
      'https://myapp.com',
      'https://admin.myapp.com'
    ];
    
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['X-Total-Count'],
  maxAge: 86400 // 24 hours
};

app.use(cors(corsOptions));

// Security headers
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));
```

---

## Testing Strategies

### Unit Testing with Jest

```javascript
// userService.test.js
const UserService = require('../services/userService');
const User = require('../models/user');

// Mock the User model
jest.mock('../models/user');

describe('UserService', () => {
  let userService;
  
  beforeEach(() => {
    userService = new UserService();
    jest.clearAllMocks();
  });
  
  describe('createUser', () => {
    it('should create a user successfully', async () => {
      const userData = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123'
      };
      
      const expectedUser = { id: 1, ...userData };
      User.create.mockResolvedValue(expectedUser);
      
      const result = await userService.createUser(userData);
      
      expect(User.create).toHaveBeenCalledWith(userData);
      expect(result).toEqual(expectedUser);
    });
    
    it('should throw error for invalid email', async () => {
      const userData = {
        name: 'John Doe',
        email: 'invalid-email',
        password: 'password123'
      };
      
      await expect(userService.createUser(userData))
        .rejects
        .toThrow('Invalid email format');
    });
  });
  
  describe('getUserById', () => {
    it('should return user when found', async () => {
      const userId = 1;
      const expectedUser = { id: userId, name: 'John Doe' };
      User.findById.mockResolvedValue(expectedUser);
      
      const result = await userService.getUserById(userId);
      
      expect(User.findById).toHaveBeenCalledWith(userId);
      expect(result).toEqual(expectedUser);
    });
    
    it('should return null when user not found', async () => {
      const userId = 999;
      User.findById.mockResolvedValue(null);
      
      const result = await userService.getUserById(userId);
      
      expect(result).toBeNull();
    });
  });
});
```

### Integration Testing with Supertest

```javascript
// userRoutes.test.js
const request = require('supertest');
const app = require('../app');
const { setupTestDB, teardownTestDB } = require('./testUtils');

describe('User Routes', () => {
  beforeAll(async () => {
    await setupTestDB();
  });
  
  afterAll(async () => {
    await teardownTestDB();
  });
  
  beforeEach(async () => {
    // Clear test data before each test
    await User.deleteMany({});
  });
  
  describe('POST /api/users', () => {
    it('should create a new user', async () => {
      const userData = {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'Password123!'
      };
      
      const response = await request(app)
        .post('/api/users')
        .send(userData)
        .expect(201);
      
      expect(response.body).toHaveProperty('id');
      expect(response.body.name).toBe(userData.name);
      expect(response.body.email).toBe(userData.email);
      expect(response.body).not.toHaveProperty('password');
    });
    
    it('should return 400 for invalid data', async () => {
      const invalidData = {
        name: '',
        email: 'invalid-email'
      };
      
      const response = await request(app)
        .post('/api/users')
        .send(invalidData)
        .expect(400);
      
      expect(response.body).toHaveProperty('errors');
    });
  });
  
  describe('GET /api/users/:id', () => {
    it('should return user when found', async () => {
      const user = await User.create({
        name: 'John Doe',
        email: 'john@example.com'
      });
      
      const response = await request(app)
        .get(`/api/users/${user.id}`)
        .expect(200);
      
      expect(response.body.id).toBe(user.id);
      expect(response.body.name).toBe(user.name);
    });
    
    it('should return 404 when user not found', async () => {
      const response = await request(app)
        .get('/api/users/999')
        .expect(404);
      
      expect(response.body).toHaveProperty('error');
    });
  });
});
```

### Test Utilities and Setup

```javascript
// testUtils.js
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

const setupTestDB = async () => {
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  
  await mongoose.connect(mongoUri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });
};

const teardownTestDB = async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
};

const createTestUser = async (userData = {}) => {
  const defaultUser = {
    name: 'Test User',
    email: 'test@example.com',
    password: 'Password123!',
    ...userData
  };
  
  return await User.create(defaultUser);
};

const generateTestToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET || 'test-secret');
};

module.exports = {
  setupTestDB,
  teardownTestDB,
  createTestUser,
  generateTestToken
};
```

---

## Performance Optimization

### Caching Strategies

```javascript
const Redis = require('ioredis');
const NodeCache = require('node-cache');

// Redis cache
const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  password: process.env.REDIS_PASSWORD,
  retryDelayOnFailover: 100,
  maxRetriesPerRequest: 3
});

// In-memory cache
const memoryCache = new NodeCache({ 
  stdTTL: 600, // 10 minutes
  checkperiod: 120 // Check for expired keys every 2 minutes
});

// Cache middleware
const cacheMiddleware = (duration = 300) => {
  return async (req, res, next) => {
    const key = `cache:${req.originalUrl}`;
    
    try {
      // Try Redis first
      const cached = await redis.get(key);
      if (cached) {
        return res.json(JSON.parse(cached));
      }
      
      // Try memory cache
      const memoryCached = memoryCache.get(key);
      if (memoryCached) {
        return res.json(memoryCached);
      }
      
      // Store original send method
      const originalSend = res.json;
      
      // Override send method to cache response
      res.json = function(data) {
        // Cache in both Redis and memory
        redis.setex(key, duration, JSON.stringify(data));
        memoryCache.set(key, data, duration);
        
        // Call original send method
        originalSend.call(this, data);
      };
      
      next();
    } catch (error) {
      // If Redis fails, continue without caching
      next();
    }
  };
};

// Database query caching
const cacheQuery = async (key, queryFn, ttl = 300) => {
  try {
    const cached = await redis.get(key);
    if (cached) {
      return JSON.parse(cached);
    }
    
    const result = await queryFn();
    await redis.setex(key, ttl, JSON.stringify(result));
    return result;
  } catch (error) {
    // If caching fails, return query result
    return await queryFn();
  }
};

// Usage
app.get('/users', cacheMiddleware(600), async (req, res) => {
  const users = await cacheQuery(
    'users:all',
    () => User.find({}).lean(),
    600
  );
  res.json(users);
});
```

### Database Query Optimization

```javascript
// PostgreSQL query optimization
const getUsersWithPosts = async (page = 1, limit = 10) => {
  const offset = (page - 1) * limit;
  
  const query = `
    SELECT 
      u.id,
      u.name,
      u.email,
      COUNT(p.id) as post_count,
      MAX(p.created_at) as last_post_date
    FROM users u
    LEFT JOIN posts p ON u.id = p.user_id
    GROUP BY u.id, u.name, u.email
    ORDER BY u.created_at DESC
    LIMIT $1 OFFSET $2
  `;
  
  const result = await postgresManager.query(query, [limit, offset]);
  return result.rows;
};

// MongoDB query optimization
const getUsersWithPostsMongo = async (page = 1, limit = 10) => {
  const skip = (page - 1) * limit;
  
  const pipeline = [
    {
      $lookup: {
        from: 'posts',
        localField: '_id',
        foreignField: 'user_id',
        as: 'posts'
      }
    },
    {
      $addFields: {
        post_count: { $size: '$posts' },
        last_post_date: { $max: '$posts.created_at' }
      }
    },
    {
      $project: {
        posts: 0,
        password: 0,
        __v: 0
      }
    },
    {
      $sort: { created_at: -1 }
    },
    {
      $skip: skip
    },
    {
      $limit: limit
    }
  ];
  
  return await User.aggregate(pipeline);
};

// Index optimization
const createIndexes = async () => {
  // PostgreSQL indexes
  await postgresManager.query(`
    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);
    CREATE INDEX IF NOT EXISTS idx_posts_user_id ON posts(user_id);
    CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at);
  `);
  
  // MongoDB indexes
  await User.createIndexes({ email: 1 });
  await User.createIndexes({ created_at: -1 });
  await Post.createIndexes({ user_id: 1 });
  await Post.createIndexes({ created_at: -1 });
};
```

### Compression and Response Optimization

```javascript
const compression = require('compression');
const responseTime = require('response-time');

// Compression middleware
app.use(compression({
  level: 6, // Compression level (0-9)
  threshold: 1024, // Only compress responses larger than 1KB
  filter: (req, res) => {
    if (req.headers['x-no-compression']) {
      return false;
    }
    return compression.filter(req, res);
  }
}));

// Response time middleware
app.use(responseTime((req, res, time) => {
  console.log(`${req.method} ${req.url} - ${time}ms`);
}));

// Response optimization
app.get('/api/users', async (req, res) => {
  const { page = 1, limit = 10, fields } = req.query;
  
  try {
    // Parse fields to select only needed columns
    const selectFields = fields ? fields.split(',').join(' ') : '';
    
    const users = await User.find({})
      .select(selectFields)
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .lean() // Convert to plain JavaScript objects (faster)
      .exec();
    
    // Set cache headers
    res.set({
      'Cache-Control': 'public, max-age=300', // Cache for 5 minutes
      'ETag': `"${users.length}-${Date.now()}"`,
      'Last-Modified': new Date().toUTCString()
    });
    
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});
```

---

## Deployment and DevOps

### Environment Configuration

```javascript
// config/index.js
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, `../.env.${process.env.NODE_ENV}`) });

const config = {
  app: {
    port: process.env.PORT || 3000,
    env: process.env.NODE_ENV || 'development',
    host: process.env.HOST || 'localhost'
  },
  database: {
    postgres: {
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      ssl: process.env.NODE_ENV === 'production'
    },
    mongodb: {
      uri: process.env.MONGODB_URI
    }
  },
  redis: {
    host: process.env.REDIS_HOST,
    port: process.env.REDIS_PORT,
    password: process.env.REDIS_PASSWORD
  },
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '24h'
  },
  cors: {
    origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
    credentials: true
  }
};

module.exports = config;
```

### Docker Configuration

```dockerfile
# Dockerfile
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy application code
COPY . .

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nodejs -u 1001
USER nodejs

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/health || exit 1

# Start application
CMD ["npm", "start"]
```

```yaml
# docker-compose.yml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DB_HOST=postgres
      - MONGODB_URI=mongodb://mongo:27017/mydb
      - REDIS_HOST=redis
    depends_on:
      - postgres
      - mongo
      - redis
    restart: unless-stopped
    networks:
      - app-network

  postgres:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=mydb
      - POSTGRES_USER=myuser
      - POSTGRES_PASSWORD=mypassword
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - app-network

  mongo:
    image: mongo:6
    environment:
      - MONGO_INITDB_DATABASE=mydb
    volumes:
      - mongo_data:/data/db
    networks:
      - app-network

  redis:
    image: redis:7-alpine
    command: redis-server --appendonly yes
    volumes:
      - redis_data:/data
    networks:
      - app-network

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - app
    networks:
      - app-network

volumes:
  postgres_data:
  mongo_data:
  redis_data:

networks:
  app-network:
    driver: bridge
```

### PM2 Process Management

```javascript
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'my-app',
    script: 'server.js',
    instances: 'max', // Use all available CPU cores
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'development',
      PORT: 3000
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    // Process management
    max_memory_restart: '1G',
    min_uptime: '10s',
    max_restarts: 10,
    
    // Logging
    log_file: './logs/combined.log',
    out_file: './logs/out.log',
    error_file: './logs/error.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    
    // Monitoring
    pmx: true,
    
    // Graceful shutdown
    kill_timeout: 5000,
    listen_timeout: 3000,
    
    // Health check
    health_check_grace_period: 3000,
    health_check_fatal_exceptions: true
  }]
};
```

---

## Monitoring and Logging

### Structured Logging

```javascript
const winston = require('winston');
const { format } = winston;

// Custom log format
const logFormat = format.combine(
  format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  format.errors({ stack: true }),
  format.json(),
  format.printf(({ timestamp, level, message, stack, ...meta }) => {
    let log = `${timestamp} [${level.toUpperCase()}]: ${message}`;
    
    if (Object.keys(meta).length > 0) {
      log += ` ${JSON.stringify(meta)}`;
    }
    
    if (stack) {
      log += `\n${stack}`;
    }
    
    return log;
  })
);

// Create logger
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: logFormat,
  transports: [
    // Console transport
    new winston.transports.Console({
      format: format.combine(
        format.colorize(),
        logFormat
      )
    }),
    
    // File transports
    new winston.transports.File({
      filename: 'logs/error.log',
      level: 'error',
      maxsize: 5242880, // 5MB
      maxFiles: 5
    }),
    
    new winston.transports.File({
      filename: 'logs/combined.log',
      maxsize: 5242880, // 5MB
      maxFiles: 5
    })
  ],
  
  // Handle uncaught exceptions
  exceptionHandlers: [
    new winston.transports.File({ filename: 'logs/exceptions.log' })
  ],
  
  // Handle unhandled rejections
  rejectionHandlers: [
    new winston.transports.File({ filename: 'logs/rejections.log' })
  ]
});

// Logging middleware
const requestLogger = (req, res, next) => {
  const start = Date.now();
  
  res.on('finish', () => {
    const duration = Date.now() - start;
    
    logger.info('HTTP Request', {
      method: req.method,
      url: req.originalUrl,
      statusCode: res.statusCode,
      duration: `${duration}ms`,
      userAgent: req.get('User-Agent'),
      ip: req.ip,
      userId: req.user?.id
    });
  });
  
  next();
};

module.exports = { logger, requestLogger };
```

### Application Monitoring

```javascript
const prometheus = require('prom-client');
const responseTime = require('response-time');

// Prometheus metrics
const collectDefaultMetrics = prometheus.collectDefaultMetrics;
collectDefaultMetrics({ timeout: 5000 });

// Custom metrics
const httpRequestDurationMicroseconds = new prometheus.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.1, 0.5, 1, 2, 5]
});

const httpRequestsTotal = new prometheus.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code']
});

// Metrics middleware
const metricsMiddleware = responseTime((req, res, time) => {
  const duration = time / 1000; // Convert to seconds
  const route = req.route?.path || req.path;
  
  httpRequestDurationMicroseconds
    .labels(req.method, route, res.statusCode)
    .observe(duration);
    
  httpRequestsTotal
    .labels(req.method, route, res.statusCode)
    .inc();
});

// Metrics endpoint
app.get('/metrics', async (req, res) => {
  try {
    res.set('Content-Type', prometheus.register.contentType);
    res.end(await prometheus.register.metrics());
  } catch (error) {
    res.status(500).end(error);
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  const health = {
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    environment: process.env.NODE_ENV
  };
  
  res.json(health);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully');
  
  // Stop accepting new requests
  server.close(() => {
    logger.info('HTTP server closed');
    
    // Close database connections
    if (postgresManager) {
      await postgresManager.disconnect();
    }
    if (mongoManager) {
      await mongoManager.disconnect();
    }
    
    // Close Redis connection
    if (redis) {
      await redis.quit();
    }
    
    process.exit(0);
  });
});
```

---

## API Design Patterns

### Repository Pattern

```javascript
// repositories/userRepository.js
class UserRepository {
  constructor(db) {
    this.db = db;
  }
  
  async create(userData) {
    const query = `
      INSERT INTO users (name, email, password, created_at)
      VALUES ($1, $2, $3, NOW())
      RETURNING *
    `;
    
    const values = [userData.name, userData.email, userData.password];
    const result = await this.db.query(query, values);
    return result.rows[0];
  }
  
  async findById(id) {
    const query = 'SELECT * FROM users WHERE id = $1';
    const result = await this.db.query(query, [id]);
    return result.rows[0];
  }
  
  async findByEmail(email) {
    const query = 'SELECT * FROM users WHERE email = $1';
    const result = await this.db.query(query, [email]);
    return result.rows[0];
  }
  
  async update(id, updateData) {
    const fields = [];
    const values = [];
    let paramCount = 1;
    
    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined) {
        fields.push(`${key} = $${paramCount}`);
        values.push(updateData[key]);
        paramCount++;
      }
    });
    
    if (fields.length === 0) {
      throw new Error('No fields to update');
    }
    
    values.push(id);
    const query = `
      UPDATE users 
      SET ${fields.join(', ')}, updated_at = NOW()
      WHERE id = $${paramCount}
      RETURNING *
    `;
    
    const result = await this.db.query(query, values);
    return result.rows[0];
  }
  
  async delete(id) {
    const query = 'DELETE FROM users WHERE id = $1 RETURNING *';
    const result = await this.db.query(query, [id]);
    return result.rows[0];
  }
  
  async findAll(options = {}) {
    const { page = 1, limit = 10, sortBy = 'created_at', sortOrder = 'DESC' } = options;
    const offset = (page - 1) * limit;
    
    const query = `
      SELECT * FROM users 
      ORDER BY ${sortBy} ${sortOrder}
      LIMIT $1 OFFSET $2
    `;
    
    const result = await this.db.query(query, [limit, offset]);
    return result.rows;
  }
}

module.exports = UserRepository;
```

### Service Layer Pattern

```javascript
// services/userService.js
const UserRepository = require('../repositories/userRepository');
const bcrypt = require('bcryptjs');
const { ValidationError } = require('../utils/errors');

class UserService {
  constructor(userRepository) {
    this.userRepository = userRepository;
  }
  
  async createUser(userData) {
    // Validate input
    this.validateUserData(userData);
    
    // Check if user already exists
    const existingUser = await this.userRepository.findByEmail(userData.email);
    if (existingUser) {
      throw new ValidationError('User with this email already exists');
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(userData.password, 12);
    
    // Create user
    const user = await this.userRepository.create({
      ...userData,
      password: hashedPassword
    });
    
    // Remove password from response
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
  
  async getUserById(id) {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new ValidationError('User not found');
    }
    
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
  
  async updateUser(id, updateData) {
    // Validate update data
    if (updateData.email) {
      const existingUser = await this.userRepository.findByEmail(updateData.email);
      if (existingUser && existingUser.id !== parseInt(id)) {
        throw new ValidationError('Email already in use');
      }
    }
    
    // Hash password if provided
    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 12);
    }
    
    const user = await this.userRepository.update(id, updateData);
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
  
  async deleteUser(id) {
    const user = await this.userRepository.delete(id);
    if (!user) {
      throw new ValidationError('User not found');
    }
    
    return { message: 'User deleted successfully' };
  }
  
  async getUsers(options) {
    const users = await this.userRepository.findAll(options);
    return users.map(user => {
      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });
  }
  
  validateUserData(userData) {
    if (!userData.name || userData.name.trim().length < 2) {
      throw new ValidationError('Name must be at least 2 characters long');
    }
    
    if (!userData.email || !this.isValidEmail(userData.email)) {
      throw new ValidationError('Valid email is required');
    }
    
    if (!userData.password || userData.password.length < 8) {
      throw new ValidationError('Password must be at least 8 characters long');
    }
  }
  
  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}

module.exports = UserService;
```

---

## Summary

This advanced concepts guide covers:

- **Security**: Input validation, authentication, authorization, and security headers
- **Testing**: Unit testing, integration testing, and test utilities
- **Performance**: Caching, query optimization, and compression
- **Deployment**: Environment configuration, Docker, and process management
- **Monitoring**: Logging, metrics, and health checks
- **Architecture**: Repository pattern, service layer, and API design

Key principles:
- Always validate and sanitize input data
- Implement comprehensive testing strategies
- Use caching and optimization for performance
- Monitor application health and metrics
- Follow design patterns for maintainable code
- Secure your application with proper authentication and authorization
