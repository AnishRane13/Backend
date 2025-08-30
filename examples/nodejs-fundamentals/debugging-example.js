// Debugging and Profiling Examples
const { performance } = require('perf_hooks');
const fs = require('fs');

console.log('=== Debugging and Profiling Examples ===');

// 1. Console Debugging Methods
console.log('\n1. Console Debugging Methods:');

const user = {
  id: 1,
  name: 'John Doe',
  email: 'john@example.com',
  profile: {
    age: 30,
    city: 'New York',
    preferences: {
      theme: 'dark',
      notifications: true
    }
  }
};

// Basic logging
console.log('User object:', user);

// Formatted logging
console.log('User %s with ID %d lives in %s', user.name, user.id, user.profile.city);

// Table format
console.table([
  { name: user.name, age: user.profile.age, city: user.profile.city },
  { name: 'Jane Smith', age: 25, city: 'Los Angeles' }
]);

// Grouped logging
console.group('User Details');
console.log('Name:', user.name);
console.log('Email:', user.email);
console.group('Profile');
console.log('Age:', user.profile.age);
console.log('City:', user.profile.city);
console.groupEnd();
console.groupEnd();

// Conditional logging
console.assert(user.profile.age >= 18, 'User must be 18 or older');

// Stack trace
console.trace('This is where the trace was called from');

// 2. Performance Measurement
console.log('\n2. Performance Measurement:');

// High-resolution timing
const startTime = performance.now();

// Simulate some work
setTimeout(() => {
  const endTime = performance.now();
  const duration = endTime - startTime;
  
  console.log(`Operation took ${duration.toFixed(2)} milliseconds`);
  
  // Performance marks
  performance.mark('start-complex-operation');
  
  setTimeout(() => {
    performance.mark('end-complex-operation');
    performance.measure('complex-operation', 'start-complex-operation', 'end-complex-operation');
    
    const measure = performance.getEntriesByName('complex-operation')[0];
    console.log(`Complex operation duration: ${measure.duration.toFixed(2)}ms`);
    
    // 3. Memory Usage Monitoring
    console.log('\n3. Memory Usage Monitoring:');
    
    const usage = process.memoryUsage();
    console.log('Memory Usage:');
    console.log(`  RSS: ${Math.round(usage.rss / 1024 / 1024)} MB`);
    console.log(`  Heap Total: ${Math.round(usage.heapTotal / 1024 / 1024)} MB`);
    console.log(`  Heap Used: ${Math.round(usage.heapUsed / 1024 / 1024)} MB`);
    console.log(`  External: ${Math.round(usage.external / 1024 / 1024)} MB`);
    
    // 4. Error Handling and Debugging
    console.log('\n4. Error Handling and Debugging:');
    
    // Custom error class
    class ValidationError extends Error {
      constructor(message, field, value) {
        super(message);
        this.name = 'ValidationError';
        this.field = field;
        this.value = value;
        this.timestamp = new Date().toISOString();
      }
    }
    
    // Function that might throw errors
    function validateUser(userData) {
      const errors = [];
      
      if (!userData.name || userData.name.trim().length < 2) {
        errors.push(new ValidationError('Name must be at least 2 characters', 'name', userData.name));
      }
      
      if (!userData.email || !userData.email.includes('@')) {
        errors.push(new ValidationError('Valid email is required', 'email', userData.email));
      }
      
      if (userData.age && (userData.age < 0 || userData.age > 150)) {
        errors.push(new ValidationError('Age must be between 0 and 150', 'age', userData.age));
      }
      
      if (errors.length > 0) {
        throw new AggregateError(errors, 'Multiple validation errors occurred');
      }
      
      return true;
    }
    
    // Test validation with error handling
    const testUsers = [
      { name: 'John', email: 'john@example.com', age: 30 },
      { name: 'A', email: 'invalid-email', age: -5 },
      { name: '', email: '', age: 200 }
    ];
    
    testUsers.forEach((userData, index) => {
      console.log(`\nTesting user ${index + 1}:`, userData);
      
      try {
        validateUser(userData);
        console.log('✅ Validation passed');
      } catch (error) {
        if (error instanceof AggregateError) {
          console.log('❌ Validation failed with multiple errors:');
          error.errors.forEach((err, i) => {
            console.log(`  ${i + 1}. ${err.field}: ${err.message} (value: ${err.value})`);
          });
        } else {
          console.log('❌ Validation failed:', error.message);
        }
      }
    });
    
    // 5. Debug Mode and Environment Detection
    console.log('\n5. Debug Mode and Environment Detection:');
    
    const isDebug = process.env.NODE_ENV === 'development' || process.env.DEBUG;
    const debugLevel = process.env.DEBUG_LEVEL || 'info';
    
    console.log('Environment:', process.env.NODE_ENV || 'not set');
    console.log('Debug mode:', isDebug ? 'enabled' : 'disabled');
    console.log('Debug level:', debugLevel);
    
    // Debug logging function
    function debugLog(level, message, data = null) {
      if (!isDebug) return;
      
      const timestamp = new Date().toISOString();
      const logMessage = `[${timestamp}] [${level.toUpperCase()}] ${message}`;
      
      switch (level) {
        case 'error':
          console.error(logMessage, data);
          break;
        case 'warn':
          console.warn(logMessage, data);
          break;
        case 'info':
          console.info(logMessage, data);
          break;
        case 'debug':
          console.log(logMessage, data);
          break;
        default:
          console.log(logMessage, data);
      }
    }
    
    // Test debug logging
    debugLog('info', 'Application started');
    debugLog('debug', 'User data processed', user);
    debugLog('warn', 'Deprecated function called');
    debugLog('error', 'Database connection failed', { code: 'ECONNREFUSED' });
    
    // 6. Performance Profiling
    console.log('\n6. Performance Profiling:');
    
    // Function to profile
    function expensiveOperation(iterations) {
      let result = 0;
      for (let i = 0; i < iterations; i++) {
        result += Math.sqrt(i) * Math.sin(i);
      }
      return result;
    }
    
    // Profile different iteration counts
    const testIterations = [1000, 10000, 100000];
    
    testIterations.forEach(iterations => {
      const start = performance.now();
      const result = expensiveOperation(iterations);
      const end = performance.now();
      const duration = end - start;
      
      console.log(`Operation with ${iterations.toLocaleString()} iterations:`);
      console.log(`  Duration: ${duration.toFixed(2)}ms`);
      console.log(`  Result: ${result.toFixed(6)}`);
      console.log(`  Performance: ${(iterations / duration).toFixed(0)} ops/ms`);
    });
    
    // 7. File System Debugging
    console.log('\n7. File System Debugging:');
    
    // Create a test file for debugging
    const testData = {
      timestamp: new Date().toISOString(),
      user: user,
      performance: {
        memory: process.memoryUsage(),
        uptime: process.uptime()
      }
    };
    
    fs.writeFileSync('debug-output.json', JSON.stringify(testData, null, 2));
    console.log('✅ Debug output written to debug-output.json');
    
    // Read and display the file
    const debugOutput = JSON.parse(fs.readFileSync('debug-output.json', 'utf8'));
    console.log('Debug output file contents:');
    console.dir(debugOutput, { depth: null, colors: true });
    
    // Clean up
    fs.unlinkSync('debug-output.json');
    console.log('✅ Debug file cleaned up');
    
    console.log('\n=== Debugging Examples Completed ===');
    console.log('\nDebugging Techniques Demonstrated:');
    console.log('• Console methods (log, table, group, assert, trace)');
    console.log('• Performance measurement with high-resolution timing');
    console.log('• Memory usage monitoring');
    console.log('• Custom error classes and error handling');
    console.log('• Environment-based debug logging');
    console.log('• Performance profiling and optimization');
    console.log('• File system debugging and cleanup');
    
    process.exit(0);
  }, 100);
}, 100);
