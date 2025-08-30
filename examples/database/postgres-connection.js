/**
 * PostgreSQL Connection Example
 * Demonstrates connection setup, basic CRUD operations, and connection pooling
 */

const { Pool } = require('pg');
require('dotenv').config();

console.log('🐘 PostgreSQL Connection Example\n');

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'postgres',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
  max: 20, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000, // Close idle clients after 30 seconds
  connectionTimeoutMillis: 2000, // Return an error after 2 seconds
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
};

console.log('📋 Database Configuration:');
console.log(`  Host: ${dbConfig.host}`);
console.log(`  Port: ${dbConfig.port}`);
console.log(`  Database: ${dbConfig.database}`);
console.log(`  User: ${dbConfig.user}`);
console.log(`  SSL: ${dbConfig.ssl ? 'Enabled' : 'Disabled'}`);

// Create connection pool
const pool = new Pool(dbConfig);

// Handle pool errors
pool.on('error', (err, client) => {
  console.error('❌ Unexpected error on idle client', err);
  process.exit(-1);
});

// Test connection function
async function testConnection() {
  try {
    console.log('\n🔌 Testing database connection...');
    
    const client = await pool.connect();
    console.log('✅ Connected to PostgreSQL successfully');
    
    // Test basic query
    const result = await client.query('SELECT NOW() as current_time, version() as version');
    console.log('📊 Database Info:');
    console.log(`  Current Time: ${result.rows[0].current_time}`);
    console.log(`  Version: ${result.rows[0].version.split(' ')[0]}`);
    
    client.release();
    return true;
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
    return false;
  }
}

// Create tables function
async function createTables() {
  try {
    console.log('\n🏗️  Creating tables...');
    
    const client = await pool.connect();
    
    // Create users table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        age INTEGER CHECK (age >= 0),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Users table created/verified');
    
    // Create posts table
    await client.query(`
      CREATE TABLE IF NOT EXISTS posts (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        title VARCHAR(200) NOT NULL,
        content TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    console.log('✅ Posts table created/verified');
    
    client.release();
    return true;
  } catch (error) {
    console.error('❌ Table creation failed:', error.message);
    return false;
  }
}

// CRUD Operations
async function demonstrateCRUD() {
  try {
    console.log('\n🔄 Demonstrating CRUD operations...');
    
    const client = await pool.connect();
    
    // CREATE - Insert users
    console.log('\n📝 Creating users...');
    const user1 = await client.query(`
      INSERT INTO users (name, email, age) 
      VALUES ($1, $2, $3) 
      RETURNING *
    `, ['John Doe', 'john@example.com', 30]);
    
    const user2 = await client.query(`
      INSERT INTO users (name, email, age) 
      VALUES ($1, $2, $3) 
      RETURNING *
    `, ['Jane Smith', 'jane@example.com', 25]);
    
    console.log('✅ Users created:', user1.rows[0].name, 'and', user2.rows[0].name);
    
    // READ - Query users
    console.log('\n📖 Reading users...');
    const allUsers = await client.query('SELECT * FROM users ORDER BY created_at');
    console.log(`✅ Found ${allUsers.rows.length} users:`);
    allUsers.rows.forEach(user => {
      console.log(`  - ${user.name} (${user.email}) - Age: ${user.age}`);
    });
    
    // UPDATE - Update user
    console.log('\n✏️  Updating user...');
    const updatedUser = await client.query(`
      UPDATE users 
      SET age = $1, updated_at = CURRENT_TIMESTAMP 
      WHERE email = $2 
      RETURNING *
    `, [31, 'john@example.com']);
    
    console.log('✅ User updated:', updatedUser.rows[0].name, 'Age:', updatedUser.rows[0].age);
    
    // DELETE - Delete user
    console.log('\n🗑️  Deleting user...');
    const deletedUser = await client.query(`
      DELETE FROM users 
      WHERE email = $1 
      RETURNING *
    `, ['jane@example.com']);
    
    console.log('✅ User deleted:', deletedUser.rows[0].name);
    
    // Final count
    const finalCount = await client.query('SELECT COUNT(*) FROM users');
    console.log(`📊 Final user count: ${finalCount.rows[0].count}`);
    
    client.release();
    return true;
  } catch (error) {
    console.error('❌ CRUD operations failed:', error.message);
    return false;
  }
}

// Advanced queries
async function demonstrateAdvancedQueries() {
  try {
    console.log('\n🚀 Demonstrating advanced queries...');
    
    const client = await pool.connect();
    
    // Insert sample data
    await client.query(`
      INSERT INTO users (name, email, age) VALUES 
      ('Alice Johnson', 'alice@example.com', 28),
      ('Bob Wilson', 'bob@example.com', 35),
      ('Carol Brown', 'carol@example.com', 42)
    `);
    
    // Insert posts
    await client.query(`
      INSERT INTO posts (user_id, title, content) VALUES 
      (1, 'First Post', 'This is my first post content'),
      (1, 'Second Post', 'This is my second post content'),
      (2, 'Hello World', 'Hello world post content'),
      (3, 'Tech Blog', 'Technology blog post content')
    `);
    
    // Complex JOIN query
    console.log('\n🔗 Complex JOIN query...');
    const usersWithPosts = await client.query(`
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
    `);
    
    console.log('✅ Users with post counts:');
    usersWithPosts.rows.forEach(user => {
      console.log(`  - ${user.name}: ${user.post_count} posts (Last: ${user.last_post_date || 'None'})`);
    });
    
    // Aggregation query
    console.log('\n📊 Aggregation query...');
    const stats = await client.query(`
      SELECT 
        COUNT(*) as total_users,
        AVG(age) as average_age,
        MIN(created_at) as oldest_user,
        MAX(created_at) as newest_user,
        COUNT(CASE WHEN age >= 30 THEN 1 END) as users_over_30
      FROM users
    `);
    
    const stat = stats.rows[0];
    console.log('✅ User statistics:');
    console.log(`  - Total users: ${stat.total_users}`);
    console.log(`  - Average age: ${Math.round(stat.average_age)}`);
    console.log(`  - Users over 30: ${stat.users_over_30}`);
    
    client.release();
    return true;
  } catch (error) {
    console.error('❌ Advanced queries failed:', error.message);
    return false;
  }
}

// Cleanup function
async function cleanup() {
  try {
    console.log('\n🧹 Cleaning up...');
    
    const client = await pool.connect();
    
    // Drop tables
    await client.query('DROP TABLE IF EXISTS posts CASCADE');
    await client.query('DROP TABLE IF EXISTS users CASCADE');
    
    console.log('✅ Tables dropped');
    
    client.release();
    return true;
  } catch (error) {
    console.error('❌ Cleanup failed:', error.message);
    return false;
  }
}

// Main execution function
async function main() {
  try {
    // Test connection
    const connected = await testConnection();
    if (!connected) {
      console.log('❌ Cannot proceed without database connection');
      return;
    }
    
    // Create tables
    await createTables();
    
    // Demonstrate CRUD operations
    await demonstrateCRUD();
    
    // Demonstrate advanced queries
    await demonstrateAdvancedQueries();
    
    // Cleanup (optional)
    if (process.argv.includes('--cleanup')) {
      await cleanup();
    }
    
    console.log('\n🎉 PostgreSQL example completed successfully!');
    
  } catch (error) {
    console.error('❌ Main execution failed:', error.message);
  } finally {
    // Close pool
    await pool.end();
    console.log('\n🔌 Database connection pool closed');
  }
}

// Run if this file is executed directly
if (require.main === module) {
  main().catch(console.error);
}

module.exports = {
  pool,
  testConnection,
  createTables,
  demonstrateCRUD,
  demonstrateAdvancedQueries,
  cleanup
};
