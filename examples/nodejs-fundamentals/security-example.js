// Security Best Practices Examples
const crypto = require('crypto');
const path = require('path');

console.log('=== Security Examples ===');

// 1. Input Validation and Sanitization
console.log('\n1. Input Validation:');

function validateUserInput(input) {
  const errors = [];
  
  // Check if input exists
  if (!input) {
    errors.push('Input is required');
    return { isValid: false, errors };
  }
  
  // Validate email format (basic regex)
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (input.email && !emailRegex.test(input.email)) {
    errors.push('Invalid email format');
  }
  
  // Validate age
  if (input.age && (isNaN(input.age) || input.age < 0 || input.age > 150)) {
    errors.push('Invalid age value');
  }
  
  // Validate username (alphanumeric only)
  if (input.username && !/^[a-zA-Z0-9_]+$/.test(input.username)) {
    errors.push('Username can only contain letters, numbers, and underscores');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    sanitized: {
      email: input.email ? input.email.toLowerCase().trim() : '',
      username: input.username ? input.username.trim() : '',
      age: input.age ? parseInt(input.age) : null
    }
  };
}

// Test validation
const testInputs = [
  { email: 'user@example.com', username: 'user123', age: 25 },
  { email: 'invalid-email', username: 'user@123', age: 200 },
  { email: '', username: '', age: -5 }
];

testInputs.forEach((input, index) => {
  console.log(`\nTest ${index + 1}:`, input);
  const result = validateUserInput(input);
  console.log('Validation result:', result);
});

// 2. File Path Security
console.log('\n2. File Path Security:');

function safeFilePath(userInput, allowedDir = './uploads') {
  try {
    // Resolve to absolute path
    const resolvedPath = path.resolve(userInput);
    const allowedPath = path.resolve(allowedDir);
    
    // Check if path is within allowed directory
    if (!resolvedPath.startsWith(allowedPath)) {
      throw new Error(`Access denied: Path outside allowed directory`);
    }
    
    // Check for directory traversal attempts
    if (userInput.includes('..') || userInput.includes('~')) {
      throw new Error('Directory traversal not allowed');
    }
    
    return resolvedPath;
  } catch (error) {
    throw new Error(`Path validation failed: ${error.message}`);
  }
}

// Test path security
const testPaths = [
  './uploads/file.txt',
  './uploads/../secret.txt',
  '~/home/user/file.txt',
  './uploads/subfolder/document.pdf'
];

testPaths.forEach((testPath, index) => {
  console.log(`\nPath test ${index + 1}: ${testPath}`);
  try {
    const safePath = safeFilePath(testPath);
    console.log('✅ Safe path:', safePath);
  } catch (error) {
    console.log('❌ Path rejected:', error.message);
  }
});

// 3. Cryptographic Operations
console.log('\n3. Cryptographic Operations:');

// Generate secure random string
function generateSecureToken(length = 32) {
  return crypto.randomBytes(length).toString('hex');
}

// Hash password with salt
function hashPassword(password, salt = null) {
  if (!salt) {
    salt = crypto.randomBytes(16).toString('hex');
  }
  
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512');
  return {
    hash: hash.toString('hex'),
    salt: salt
  };
}

// Verify password
function verifyPassword(password, hash, salt) {
  const testHash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512');
  return crypto.timingSafeEqual(
    Buffer.from(hash, 'hex'),
    testHash
  );
}

// Test cryptographic functions
const testPassword = 'mySecurePassword123';
console.log('\nPassword:', testPassword);

const hashed = hashPassword(testPassword);
console.log('Hashed password:', hashed);

const isValid = verifyPassword(testPassword, hashed.hash, hashed.salt);
console.log('Password verification:', isValid ? '✅ Valid' : '❌ Invalid');

const isInvalid = verifyPassword('wrongPassword', hashed.hash, hashed.salt);
console.log('Wrong password verification:', isInvalid ? '✅ Valid' : '❌ Invalid');

// Generate secure token
const secureToken = generateSecureToken();
console.log('\nSecure token:', secureToken);

// 4. Environment Variable Security
console.log('\n4. Environment Variable Security:');

// Validate required environment variables
const requiredEnvVars = ['NODE_ENV', 'PORT'];
const missingVars = [];

requiredEnvVars.forEach(varName => {
  if (!process.env[varName]) {
    missingVars.push(varName);
  }
});

if (missingVars.length > 0) {
  console.log('❌ Missing required environment variables:', missingVars);
  console.log('Please set these variables before running the application');
} else {
  console.log('✅ All required environment variables are set');
}

// Safe environment variable access
const config = {
  port: parseInt(process.env.PORT) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  debug: process.env.NODE_ENV === 'development'
};

console.log('Configuration:', config);

// 5. Rate Limiting Simulation
console.log('\n5. Rate Limiting Simulation:');

class RateLimiter {
  constructor(maxRequests, windowMs) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
    this.requests = new Map();
  }
  
  isAllowed(identifier) {
    const now = Date.now();
    const windowStart = now - this.windowMs;
    
    // Clean old requests
    if (this.requests.has(identifier)) {
      this.requests.set(identifier, 
        this.requests.get(identifier).filter(timestamp => timestamp > windowStart)
      );
    }
    
    const currentRequests = this.requests.get(identifier) || [];
    
    if (currentRequests.length >= this.maxRequests) {
      return false;
    }
    
    currentRequests.push(now);
    this.requests.set(identifier, currentRequests);
    return true;
  }
}

// Test rate limiting
const rateLimiter = new RateLimiter(3, 5000); // 3 requests per 5 seconds
const testIP = '192.168.1.1';

console.log('\nTesting rate limiting for IP:', testIP);
for (let i = 1; i <= 5; i++) {
  const allowed = rateLimiter.isAllowed(testIP);
  console.log(`Request ${i}: ${allowed ? '✅ Allowed' : '❌ Blocked'}`);
  
  if (i === 3) {
    console.log('Waiting 6 seconds for rate limit to reset...');
    setTimeout(() => {
      const allowed = rateLimiter.isAllowed(testIP);
      console.log(`Request after wait: ${allowed ? '✅ Allowed' : '❌ Blocked'}`);
    }, 6000);
  }
}

console.log('\n=== Security Examples Completed ===');
console.log('\nKey Security Principles Demonstrated:');
console.log('• Input validation and sanitization');
console.log('• File path security and directory traversal prevention');
console.log('• Cryptographic operations with secure random generation');
console.log('• Environment variable security');
console.log('• Rate limiting for API protection');
console.log('• Secure password hashing and verification');
