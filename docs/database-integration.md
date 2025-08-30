# Database Integration with PostgreSQL and MongoDB

## Table of Contents
1. [PostgreSQL Integration](#postgresql-integration)
2. [MongoDB Integration](#mongodb-integration)
3. [Connection Management](#connection-management)
4. [Basic CRUD Operations](#basic-crud-operations)
5. [Advanced Queries](#advanced-queries)
6. [Transactions](#transactions)
7. [Connection Pooling](#connection-pooling)
8. [Environment Configuration](#environment-configuration)

---

## PostgreSQL Integration

### Installation and Setup

```bash
npm install pg
npm install pg-pool  # For connection pooling
```

### Basic Connection

```javascript
const { Client } = require('pg');

// Simple connection
const client = new Client({
  host: 'localhost',
  port: 5432,
  database: 'mydb',
  user: 'myuser',
  password: 'mypassword'
});

client.connect()
  .then(() => console.log('Connected to PostgreSQL'))
  .catch(err => console.error('Connection error:', err));
```

### Connection with Environment Variables

```javascript
const { Client } = require('pg');
require('dotenv').config();

const client = new Client({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

client.connect()
  .then(() => console.log('Connected to PostgreSQL'))
  .catch(err => console.error('Connection error:', err));
```

### Connection Pool

```javascript
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  max: 20, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
  connectionTimeoutMillis: 2000, // Return an error after 2 seconds if connection could not be established
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Handle pool errors
pool.on('error', (err, client) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

module.exports = pool;
```

---

## MongoDB Integration

### Installation and Setup

```bash
npm install mongodb
npm install mongoose  # ODM for MongoDB
```

### Basic Connection (Native Driver)

```javascript
const { MongoClient } = require('mongodb');

const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017';
const client = new MongoClient(uri);

async function connectToMongo() {
  try {
    await client.connect();
    console.log('Connected to MongoDB');
    
    const db = client.db('mydb');
    return db;
  } catch (error) {
    console.error('MongoDB connection error:', error);
    throw error;
  }
}

module.exports = { client, connectToMongo };
```

### Mongoose Connection

```javascript
const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });
    
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

module.exports = connectDB;
```

---

## Connection Management

### PostgreSQL Connection Manager

```javascript
class PostgresManager {
  constructor() {
    this.pool = null;
    this.isConnected = false;
  }

  async connect() {
    try {
      this.pool = new Pool({
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        database: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        max: 20,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 2000
      });

      // Test connection
      const client = await this.pool.connect();
      client.release();
      
      this.isConnected = true;
      console.log('PostgreSQL connected successfully');
    } catch (error) {
      console.error('PostgreSQL connection failed:', error);
      throw error;
    }
  }

  async disconnect() {
    if (this.pool) {
      await this.pool.end();
      this.isConnected = false;
      console.log('PostgreSQL disconnected');
    }
  }

  async query(text, params) {
    if (!this.isConnected) {
      throw new Error('Database not connected');
    }
    
    try {
      const start = Date.now();
      const result = await this.pool.query(text, params);
      const duration = Date.now() - start;
      
      console.log('Executed query', { text, duration, rows: result.rowCount });
      return result;
    } catch (error) {
      console.error('Query error:', error);
      throw error;
    }
  }
}

const postgresManager = new PostgresManager();
module.exports = postgresManager;
```

### MongoDB Connection Manager

```javascript
class MongoManager {
  constructor() {
    this.client = null;
    this.db = null;
    this.isConnected = false;
  }

  async connect() {
    try {
      this.client = new MongoClient(process.env.MONGODB_URI, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      });

      await this.client.connect();
      this.db = this.client.db(process.env.DB_NAME);
      this.isConnected = true;
      
      console.log('MongoDB connected successfully');
    } catch (error) {
      console.error('MongoDB connection failed:', error);
      throw error;
    }
  }

  async disconnect() {
    if (this.client) {
      await this.client.close();
      this.isConnected = false;
      console.log('MongoDB disconnected');
    }
  }

  getCollection(collectionName) {
    if (!this.isConnected) {
      throw new Error('Database not connected');
    }
    return this.db.collection(collectionName);
  }
}

const mongoManager = new MongoManager();
module.exports = mongoManager;
```

---

## Basic CRUD Operations

### PostgreSQL CRUD Operations

```javascript
// Create (INSERT)
async function createUser(userData) {
  const query = `
    INSERT INTO users (name, email, age, created_at)
    VALUES ($1, $2, $3, NOW())
    RETURNING *
  `;
  
  const values = [userData.name, userData.email, userData.age];
  const result = await postgresManager.query(query, values);
  return result.rows[0];
}

// Read (SELECT)
async function getAllUsers() {
  const query = 'SELECT * FROM users ORDER BY created_at DESC';
  const result = await postgresManager.query(query);
  return result.rows;
}

async function getUserById(id) {
  const query = 'SELECT * FROM users WHERE id = $1';
  const result = await postgresManager.query(query, [id]);
  return result.rows[0];
}

async function searchUsers(searchTerm) {
  const query = `
    SELECT * FROM users 
    WHERE name ILIKE $1 OR email ILIKE $1
    ORDER BY name
  `;
  const result = await postgresManager.query(query, [`%${searchTerm}%`]);
  return result.rows;
}

// Update (UPDATE)
async function updateUser(id, updateData) {
  const fields = [];
  const values = [];
  let paramCount = 1;

  // Build dynamic update query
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

  const result = await postgresManager.query(query, values);
  return result.rows[0];
}

// Delete (DELETE)
async function deleteUser(id) {
  const query = 'DELETE FROM users WHERE id = $1 RETURNING *';
  const result = await postgresManager.query(query, [id]);
  return result.rows[0];
}

// Bulk operations
async function createManyUsers(usersData) {
  const client = await postgresManager.pool.connect();
  
  try {
    await client.query('BEGIN');
    
    const createdUsers = [];
    for (const userData of usersData) {
      const query = `
        INSERT INTO users (name, email, age, created_at)
        VALUES ($1, $2, $3, NOW())
        RETURNING *
      `;
      const values = [userData.name, userData.email, userData.age];
      const result = await client.query(query, values);
      createdUsers.push(result.rows[0]);
    }
    
    await client.query('COMMIT');
    return createdUsers;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
```

### MongoDB CRUD Operations

```javascript
// Create (INSERT)
async function createUser(userData) {
  const collection = mongoManager.getCollection('users');
  
  const user = {
    ...userData,
    created_at: new Date(),
    updated_at: new Date()
  };
  
  const result = await collection.insertOne(user);
  return { ...user, _id: result.insertedId };
}

async function createManyUsers(usersData) {
  const collection = mongoManager.getCollection('users');
  
  const users = usersData.map(userData => ({
    ...userData,
    created_at: new Date(),
    updated_at: new Date()
  }));
  
  const result = await collection.insertMany(users);
  return result.insertedIds;
}

// Read (FIND)
async function getAllUsers() {
  const collection = mongoManager.getCollection('users');
  return await collection.find({}).sort({ created_at: -1 }).toArray();
}

async function getUserById(id) {
  const collection = mongoManager.getCollection('users');
  return await collection.findOne({ _id: new ObjectId(id) });
}

async function searchUsers(searchTerm) {
  const collection = mongoManager.getCollection('users');
  
  const query = {
    $or: [
      { name: { $regex: searchTerm, $options: 'i' } },
      { email: { $regex: searchTerm, $options: 'i' } }
    ]
  };
  
  return await collection.find(query).sort({ name: 1 }).toArray();
}

async function getUsersWithPagination(page = 1, limit = 10) {
  const collection = mongoManager.getCollection('users');
  
  const skip = (page - 1) * limit;
  const users = await collection.find({})
    .sort({ created_at: -1 })
    .skip(skip)
    .limit(limit)
    .toArray();
    
  const total = await collection.countDocuments({});
  
  return {
    users,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  };
}

// Update (UPDATE)
async function updateUser(id, updateData) {
  const collection = mongoManager.getCollection('users');
  
  const updateDoc = {
    $set: {
      ...updateData,
      updated_at: new Date()
    }
  };
  
  const result = await collection.findOneAndUpdate(
    { _id: new ObjectId(id) },
    updateDoc,
    { returnDocument: 'after' }
  );
  
  return result.value;
}

async function updateManyUsers(filter, updateData) {
  const collection = mongoManager.getCollection('users');
  
  const updateDoc = {
    $set: {
      ...updateData,
      updated_at: new Date()
    }
  };
  
  const result = await collection.updateMany(filter, updateDoc);
  return result;
}

// Delete (DELETE)
async function deleteUser(id) {
  const collection = mongoManager.getCollection('users');
  
  const result = await collection.findOneAndDelete({ _id: new ObjectId(id) });
  return result.value;
}

async function deleteManyUsers(filter) {
  const collection = mongoManager.getCollection('users');
  
  const result = await collection.deleteMany(filter);
  return result;
}
```

---

## Advanced Queries

### PostgreSQL Advanced Queries

```javascript
// Complex JOIN queries
async function getUsersWithPosts() {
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
    ORDER BY post_count DESC
  `;
  
  const result = await postgresManager.query(query);
  return result.rows;
}

// Aggregation queries
async function getUserStats() {
  const query = `
    SELECT 
      COUNT(*) as total_users,
      AVG(age) as average_age,
      MIN(created_at) as oldest_user,
      MAX(created_at) as newest_user,
      COUNT(CASE WHEN age >= 18 THEN 1 END) as adult_users
    FROM users
  `;
  
  const result = await postgresManager.query(query);
  return result.rows[0];
}

// Full-text search
async function searchUsersFullText(searchTerm) {
  const query = `
    SELECT 
      id,
      name,
      email,
      ts_rank(to_tsvector('english', name || ' ' || email), plainto_tsquery('english', $1)) as rank
    FROM users
    WHERE to_tsvector('english', name || ' ' || email) @@ plainto_tsquery('english', $1)
    ORDER BY rank DESC
  `;
  
  const result = await postgresManager.query(query, [searchTerm]);
  return result.rows;
}

// Window functions
async function getUsersWithRanking() {
  const query = `
    SELECT 
      id,
      name,
      email,
      age,
      ROW_NUMBER() OVER (ORDER BY age DESC) as age_rank,
      ROW_NUMBER() OVER (ORDER BY created_at ASC) as join_rank
    FROM users
    ORDER BY age DESC
  `;
  
  const result = await postgresManager.query(query);
  return result.rows;
}
```

### MongoDB Advanced Queries

```javascript
// Aggregation pipeline
async function getUserStats() {
  const collection = mongoManager.getCollection('users');
  
  const pipeline = [
    {
      $group: {
        _id: null,
        total_users: { $sum: 1 },
        average_age: { $avg: '$age' },
        oldest_user: { $min: '$created_at' },
        newest_user: { $max: '$created_at' },
        adult_users: {
          $sum: { $cond: [{ $gte: ['$age', 18] }, 1, 0] }
        }
      }
    }
  ];
  
  const result = await collection.aggregate(pipeline).toArray();
  return result[0];
}

// Complex aggregation with lookups
async function getUsersWithPosts() {
  const collection = mongoManager.getCollection('users');
  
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
        posts: 0 // Exclude posts array from result
      }
    },
    {
      $sort: { post_count: -1 }
    }
  ];
  
  return await collection.aggregate(pipeline).toArray();
}

// Text search
async function searchUsersText(searchTerm) {
  const collection = mongoManager.getCollection('users');
  
  // Create text index first (run once)
  // await collection.createIndex({ name: 'text', email: 'text' });
  
  const result = await collection.find(
    { $text: { $search: searchTerm } },
    { score: { $meta: 'textScore' } }
  ).sort({ score: { $meta: 'textScore' } }).toArray();
  
  return result;
}

// Geospatial queries
async function findUsersNearLocation(longitude, latitude, maxDistance = 10000) {
  const collection = mongoManager.getCollection('users');
  
  // Create geospatial index first (run once)
  // await collection.createIndex({ location: '2dsphere' });
  
  const query = {
    location: {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: [longitude, latitude]
        },
        $maxDistance: maxDistance
      }
    }
  };
  
  return await collection.find(query).toArray();
}
```

---

## Transactions

### PostgreSQL Transactions

```javascript
async function transferMoney(fromUserId, toUserId, amount) {
  const client = await postgresManager.pool.connect();
  
  try {
    await client.query('BEGIN');
    
    // Deduct from sender
    const deductQuery = `
      UPDATE accounts 
      SET balance = balance - $1, updated_at = NOW()
      WHERE user_id = $2 AND balance >= $1
      RETURNING balance
    `;
    
    const deductResult = await client.query(deductQuery, [amount, fromUserId]);
    
    if (deductResult.rowCount === 0) {
      throw new Error('Insufficient funds or user not found');
    }
    
    // Add to receiver
    const addQuery = `
      UPDATE accounts 
      SET balance = balance + $1, updated_at = NOW()
      WHERE user_id = $2
      RETURNING balance
    `;
    
    const addResult = await client.query(addQuery, [amount, toUserId]);
    
    if (addResult.rowCount === 0) {
      throw new Error('Receiver account not found');
    }
    
    // Log transaction
    const logQuery = `
      INSERT INTO transactions (from_user_id, to_user_id, amount, created_at)
      VALUES ($1, $2, $3, NOW())
    `;
    
    await client.query(logQuery, [fromUserId, toUserId, amount]);
    
    await client.query('COMMIT');
    
    return {
      success: true,
      fromBalance: deductResult.rows[0].balance,
      toBalance: addResult.rows[0].balance
    };
    
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
```

### MongoDB Transactions

```javascript
async function transferMoney(fromUserId, toUserId, amount) {
  const session = mongoManager.client.startSession();
  
  try {
    await session.withTransaction(async () => {
      const collection = mongoManager.getCollection('accounts');
      
      // Deduct from sender
      const fromResult = await collection.findOneAndUpdate(
        { user_id: fromUserId, balance: { $gte: amount } },
        { $inc: { balance: -amount }, $set: { updated_at: new Date() } },
        { session, returnDocument: 'after' }
      );
      
      if (!fromResult.value) {
        throw new Error('Insufficient funds or user not found');
      }
      
      // Add to receiver
      const toResult = await collection.findOneAndUpdate(
        { user_id: toUserId },
        { $inc: { balance: amount }, $set: { updated_at: new Date() } },
        { session, returnDocument: 'after' }
      );
      
      if (!toResult.value) {
        throw new Error('Receiver account not found');
      }
      
      // Log transaction
      const transactionsCollection = mongoManager.getCollection('transactions');
      await transactionsCollection.insertOne({
        from_user_id: fromUserId,
        to_user_id: toUserId,
        amount,
        created_at: new Date()
      }, { session });
    });
    
    return { success: true };
    
  } catch (error) {
    throw error;
  } finally {
    await session.endSession();
  }
}
```

---

## Connection Pooling

### PostgreSQL Connection Pooling

```javascript
const { Pool } = require('pg');

class PostgresPool {
  constructor() {
    this.pool = null;
  }

  createPool() {
    this.pool = new Pool({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      max: 20,                    // Maximum number of clients
      min: 4,                     // Minimum number of clients
      idleTimeoutMillis: 30000,   // Close idle clients after 30 seconds
      connectionTimeoutMillis: 2000, // Return error after 2 seconds
      acquireTimeoutMillis: 10000,   // Return error after 10 seconds
      reapIntervalMillis: 1000,      // Check for dead connections every second
      createTimeoutMillis: 3000,     // Return error after 3 seconds
      destroyTimeoutMillis: 5000,    // Return error after 5 seconds
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
    });

    // Pool events
    this.pool.on('connect', (client) => {
      console.log('Client connected to pool');
    });

    this.pool.on('acquire', (client) => {
      console.log('Client acquired from pool');
    });

    this.pool.on('error', (err, client) => {
      console.error('Unexpected error on idle client', err);
    });

    this.pool.on('remove', (client) => {
      console.log('Client removed from pool');
    });

    return this.pool;
  }

  async query(text, params) {
    const client = await this.pool.connect();
    
    try {
      const start = Date.now();
      const result = await client.query(text, params);
      const duration = Date.now() - start;
      
      console.log('Executed query', { text, duration, rows: result.rowCount });
      return result;
    } finally {
      client.release();
    }
  }

  async getClient() {
    return await this.pool.connect();
  }

  async end() {
    if (this.pool) {
      await this.pool.end();
    }
  }
}
```

### MongoDB Connection Pooling

```javascript
const { MongoClient } = require('mongodb');

class MongoPool {
  constructor() {
    this.client = null;
  }

  async connect() {
    this.client = new MongoClient(process.env.MONGODB_URI, {
      maxPoolSize: 10,              // Maximum number of connections
      minPoolSize: 5,               // Minimum number of connections
      maxIdleTimeMS: 30000,         // Close connections after 30 seconds of inactivity
      connectTimeoutMS: 10000,      // Give up initial connection after 10 seconds
      socketTimeoutMS: 45000,       // Close sockets after 45 seconds of inactivity
      serverSelectionTimeoutMS: 5000, // Give up server selection after 5 seconds
      heartbeatFrequencyMS: 10000,  // Send heartbeat every 10 seconds
      retryWrites: true,            // Retry write operations
      retryReads: true,             // Retry read operations
      w: 'majority',                // Write concern
      readPreference: 'primary'     // Read preference
    });

    await this.client.connect();
    console.log('MongoDB pool connected');
    
    return this.client;
  }

  getDb(dbName) {
    if (!this.client) {
      throw new Error('MongoDB not connected');
    }
    return this.client.db(dbName);
  }

  async close() {
    if (this.client) {
      await this.client.close();
      console.log('MongoDB pool closed');
    }
  }
}
```

---

## Environment Configuration

### Environment Variables (.env)

```bash
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=mydb
DB_USER=myuser
DB_PASSWORD=mypassword

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/mydb
MONGODB_USER=myuser
MONGODB_PASSWORD=mypassword

# Connection Pool Settings
DB_MAX_CONNECTIONS=20
DB_MIN_CONNECTIONS=4
DB_IDLE_TIMEOUT=30000
DB_CONNECTION_TIMEOUT=2000

# SSL Configuration
DB_SSL_ENABLED=false
DB_SSL_REJECT_UNAUTHORIZED=false

# Environment
NODE_ENV=development
```

### Configuration Management

```javascript
const config = {
  database: {
    postgres: {
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT) || 5432,
      database: process.env.DB_NAME || 'mydb',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || '',
      ssl: process.env.DB_SSL_ENABLED === 'true' ? {
        rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED === 'true'
      } : false,
      pool: {
        max: parseInt(process.env.DB_MAX_CONNECTIONS) || 20,
        min: parseInt(process.env.DB_MIN_CONNECTIONS) || 4,
        idleTimeoutMillis: parseInt(process.env.DB_IDLE_TIMEOUT) || 30000,
        connectionTimeoutMillis: parseInt(process.env.DB_CONNECTION_TIMEOUT) || 2000
      }
    },
    mongodb: {
      uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/mydb',
      options: {
        maxPoolSize: parseInt(process.env.DB_MAX_CONNECTIONS) || 10,
        minPoolSize: parseInt(process.env.DB_MIN_CONNECTIONS) || 5,
        maxIdleTimeMS: parseInt(process.env.DB_IDLE_TIMEOUT) || 30000,
        connectTimeoutMS: parseInt(process.env.DB_CONNECTION_TIMEOUT) || 10000
      }
    }
  },
  environment: process.env.NODE_ENV || 'development'
};

module.exports = config;
```

---

## Summary

This comprehensive guide covers database integration with both PostgreSQL and MongoDB:

- **Connection Management**: Proper connection setup and pooling
- **CRUD Operations**: Complete Create, Read, Update, Delete operations
- **Advanced Queries**: Complex queries, aggregations, and joins
- **Transactions**: Data consistency and integrity
- **Connection Pooling**: Performance optimization
- **Environment Configuration**: Secure and flexible configuration

Key considerations:
- Always use connection pooling for production applications
- Implement proper error handling and connection cleanup
- Use transactions for operations that modify multiple records
- Secure database credentials with environment variables
- Monitor connection pool performance and adjust settings accordingly
