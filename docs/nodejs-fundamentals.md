# Node.js Fundamentals

## Table of Contents
1. [Event Loop and Non-blocking I/O](#event-loop-and-non-blocking-io)
2. [Modules (CommonJS vs ES6)](#modules-commonjs-vs-es6)
3. [File System Operations](#file-system-operations)
4. [Path Module](#path-module)
5. [Environment Variables](#environment-variables)
6. [NPM and package.json](#npm-and-packagejson)
7. [Async/Await and Promises](#asyncawait-and-promises)
8. [Error Handling](#error-handling)
9. [Streams and Buffers](#streams-and-buffers)
10. [Process and Child Processes](#process-and-child-processes)
11. [Global Objects](#global-objects)
12. [Timers and Scheduling](#timers-and-scheduling)
13. [Debugging and Profiling](#debugging-and-profiling)
14. [Performance and Optimization](#performance-and-optimization)
15. [Security Best Practices](#security-best-practices)
16. [Memory Management](#memory-management)
17. [Cluster and Worker Threads](#cluster-and-worker-threads)

---

## Event Loop and Non-blocking I/O

### What is the Event Loop?

The Event Loop is Node.js's mechanism for handling asynchronous operations. It allows Node.js to perform non-blocking I/O operations despite JavaScript being single-threaded.

### How it Works

```javascript
// Example of Event Loop in action
console.log('1. Start');

setTimeout(() => {
  console.log('2. Timer callback');
}, 0);

Promise.resolve().then(() => {
  console.log('3. Promise resolved');
});

console.log('4. End');

// Output:
// 1. Start
// 4. End
// 3. Promise resolved
// 2. Timer callback
```

### Event Loop Phases

1. **Timers**: Executes callbacks scheduled by `setTimeout()` and `setInterval()`
2. **Pending callbacks**: Executes I/O callbacks deferred to the next loop iteration
3. **Idle, prepare**: Used internally by Node.js
4. **Poll**: Retrieves new I/O events and executes I/O related callbacks
5. **Check**: Executes `setImmediate()` callbacks
6. **Close callbacks**: Executes close event callbacks

### Non-blocking I/O Example

```javascript
const fs = require('fs');

// Blocking (synchronous) - blocks the event loop
console.log('Reading file synchronously...');
const data = fs.readFileSync('file.txt', 'utf8');
console.log('File read:', data);

// Non-blocking (asynchronous) - doesn't block the event loop
console.log('Reading file asynchronously...');
fs.readFile('file.txt', 'utf8', (err, data) => {
  if (err) {
    console.error('Error:', err);
    return;
  }
  console.log('File read:', data);
});

console.log('This runs while file is being read');
```

---

## Modules (CommonJS vs ES6)

### CommonJS (Node.js Default)

```javascript
// math.js
const add = (a, b) => a + b;
const subtract = (a, b) => a - b;

module.exports = {
  add,
  subtract
};

// Or export individually
module.exports.add = add;
module.exports.subtract = subtract;

// main.js
const math = require('./math.js');
console.log(math.add(5, 3)); // 8

// Or destructure
const { add, subtract } = require('./math.js');
console.log(add(5, 3)); // 8
```

### ES6 Modules

```javascript
// math.js
export const add = (a, b) => a + b;
export const subtract = (a, b) => a - b;

// Default export
const multiply = (a, b) => a * b;
export default multiply;

// main.js
import { add, subtract } from './math.js';
import multiply from './math.js';

console.log(add(5, 3)); // 8
console.log(multiply(4, 2)); // 8
```

### Using ES6 Modules in Node.js

Add to `package.json`:
```json
{
  "type": "module"
}
```

Or use `.mjs` extension:
```javascript
// math.mjs
export const add = (a, b) => a + b;

// main.mjs
import { add } from './math.mjs';
```

---

## File System Operations

### Basic File Operations

```javascript
const fs = require('fs');
const fsPromises = require('fs').promises;

// Synchronous operations (blocking)
try {
  const data = fs.readFileSync('file.txt', 'utf8');
  console.log('File content:', data);
} catch (err) {
  console.error('Error reading file:', err);
}

// Asynchronous operations (non-blocking)
fs.readFile('file.txt', 'utf8', (err, data) => {
  if (err) {
    console.error('Error:', err);
    return;
  }
  console.log('File content:', data);
});

// Promise-based operations
async function readFileAsync() {
  try {
    const data = await fsPromises.readFile('file.txt', 'utf8');
    console.log('File content:', data);
  } catch (err) {
    console.error('Error:', err);
  }
}

readFileAsync();
```

### Writing Files

```javascript
// Write file synchronously
fs.writeFileSync('output.txt', 'Hello World!');

// Write file asynchronously
fs.writeFile('output.txt', 'Hello World!', (err) => {
  if (err) {
    console.error('Error writing file:', err);
    return;
  }
  console.log('File written successfully');
});

// Append to file
fs.appendFile('output.txt', '\nNew line', (err) => {
  if (err) console.error('Error:', err);
});
```

### Directory Operations

```javascript
// Create directory
fs.mkdir('new-folder', (err) => {
  if (err) console.error('Error:', err);
  else console.log('Directory created');
});

// Read directory
fs.readdir('.', (err, files) => {
  if (err) console.error('Error:', err);
  else console.log('Files:', files);
});

// Check if file/directory exists
if (fs.existsSync('file.txt')) {
  console.log('File exists');
}
```

---

## Path Module

### Path Operations

```javascript
const path = require('path');

// Join paths (cross-platform)
const fullPath = path.join(__dirname, 'files', 'document.txt');
console.log(fullPath);

// Resolve absolute path
const absolutePath = path.resolve('files', 'document.txt');
console.log(absolutePath);

// Get file extension
const ext = path.extname('file.txt'); // '.txt'

// Get filename without extension
const basename = path.basename('file.txt', '.txt'); // 'file'

// Get directory name
const dirname = path.dirname('/path/to/file.txt'); // '/path/to'

// Parse path
const pathInfo = path.parse('/path/to/file.txt');
console.log(pathInfo);
// {
//   root: '/',
//   dir: '/path/to',
//   base: 'file.txt',
//   ext: '.txt',
//   name: 'file'
// }
```

---

## Environment Variables

### Using process.env

```javascript
// Access environment variables
const port = process.env.PORT || 3000;
const nodeEnv = process.env.NODE_ENV || 'development';
const apiKey = process.env.API_KEY;

console.log(`Server running on port ${port}`);
console.log(`Environment: ${nodeEnv}`);

// Set environment variables
process.env.CUSTOM_VAR = 'custom value';
```

### Using dotenv Package

```javascript
// .env file
PORT=3000
NODE_ENV=development
API_KEY=your-secret-key
DATABASE_URL=postgresql://user:pass@localhost/db

// app.js
require('dotenv').config();

const port = process.env.PORT;
const apiKey = process.env.API_KEY;
```

---

## NPM and package.json

### Package.json Structure

```json
{
  "name": "my-project",
  "version": "1.0.0",
  "description": "Project description",
  "main": "index.js",
  "scripts": {
    "start": "node index.js",
    "dev": "nodemon index.js",
    "test": "jest",
    "build": "webpack"
  },
  "dependencies": {
    "express": "^4.18.2",
    "mongoose": "^8.0.3"
  },
  "devDependencies": {
    "nodemon": "^3.0.2",
    "jest": "^29.7.0"
  },
  "engines": {
    "node": ">=18.0.0"
  }
}
```

### NPM Commands

```bash
# Install dependencies
npm install

# Install specific package
npm install express

# Install dev dependency
npm install --save-dev nodemon

# Install globally
npm install -g nodemon

# Update packages
npm update

# Run scripts
npm start
npm run dev
npm test
```

---

## Async/Await and Promises

### Promises

```javascript
// Creating a Promise
const myPromise = new Promise((resolve, reject) => {
  const success = Math.random() > 0.5;
  
  if (success) {
    resolve('Success!');
  } else {
    reject('Failed!');
  }
});

// Using Promise
myPromise
  .then(result => {
    console.log('Result:', result);
  })
  .catch(error => {
    console.error('Error:', error);
  });

// Promise.all - wait for all promises
const promises = [
  Promise.resolve(1),
  Promise.resolve(2),
  Promise.resolve(3)
];

Promise.all(promises)
  .then(results => {
    console.log('All results:', results); // [1, 2, 3]
  });

// Promise.race - wait for first promise
Promise.race([
  new Promise(resolve => setTimeout(() => resolve('Fast'), 100)),
  new Promise(resolve => setTimeout(() => resolve('Slow'), 1000))
]).then(result => {
  console.log('Winner:', result); // 'Fast'
});
```

### Async/Await

```javascript
// Async function
async function fetchUserData(userId) {
  try {
    const response = await fetch(`/api/users/${userId}`);
    const user = await response.json();
    return user;
  } catch (error) {
    console.error('Error fetching user:', error);
    throw error;
  }
}

// Using async/await
async function main() {
  try {
    const user = await fetchUserData(123);
    console.log('User:', user);
  } catch (error) {
    console.error('Main error:', error);
  }
}

// Parallel execution
async function fetchMultipleUsers(userIds) {
  const promises = userIds.map(id => fetchUserData(id));
  const users = await Promise.all(promises);
  return users;
}
```

---

## Error Handling

### Try-Catch

```javascript
// Basic try-catch
try {
  const result = riskyOperation();
  console.log('Result:', result);
} catch (error) {
  console.error('Error occurred:', error.message);
}

// Async try-catch
async function handleAsyncOperation() {
  try {
    const result = await asyncOperation();
    return result;
  } catch (error) {
    console.error('Async error:', error);
    throw error; // Re-throw if needed
  }
}
```

### Error-First Callbacks

```javascript
// Traditional Node.js error-first callback pattern
fs.readFile('file.txt', 'utf8', (err, data) => {
  if (err) {
    console.error('Error reading file:', err);
    return;
  }
  
  try {
    const parsed = JSON.parse(data);
    console.log('Parsed data:', parsed);
  } catch (parseError) {
    console.error('Error parsing JSON:', parseError);
  }
});

// Converting to Promise
const util = require('util');
const readFilePromise = util.promisify(fs.readFile);

async function readAndParseFile() {
  try {
    const data = await readFilePromise('file.txt', 'utf8');
    const parsed = JSON.parse(data);
    return parsed;
  } catch (error) {
    console.error('Error:', error);
    throw error;
  }
}
```

### Custom Error Classes

```javascript
class ValidationError extends Error {
  constructor(message, field) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
  }
}

class DatabaseError extends Error {
  constructor(message, code) {
    super(message);
    this.name = 'DatabaseError';
    this.code = code;
  }
}

// Using custom errors
function validateUser(user) {
  if (!user.name) {
    throw new ValidationError('Name is required', 'name');
  }
  if (!user.email) {
    throw new ValidationError('Email is required', 'email');
  }
}

try {
  validateUser({});
} catch (error) {
  if (error instanceof ValidationError) {
    console.error(`Validation error in field '${error.field}':`, error.message);
  }
}
```

---

## Streams and Buffers

### Buffers

```javascript
// Creating buffers
const buffer1 = Buffer.from('Hello World');
const buffer2 = Buffer.alloc(10);
const buffer3 = Buffer.allocUnsafe(10);

// Buffer operations
console.log(buffer1.toString()); // 'Hello World'
console.log(buffer1.length); // 11
console.log(buffer1[0]); // 72 (ASCII for 'H')

// Converting between types
const str = 'Hello';
const buf = Buffer.from(str);
const arr = Array.from(buf);
console.log(arr); // [72, 101, 108, 108, 111]
```

### Streams

```javascript
const fs = require('fs');

// Readable stream
const readStream = fs.createReadStream('large-file.txt', 'utf8');

readStream.on('data', (chunk) => {
  console.log('Chunk received:', chunk.length, 'bytes');
});

readStream.on('end', () => {
  console.log('File read complete');
});

readStream.on('error', (error) => {
  console.error('Stream error:', error);
});

// Writable stream
const writeStream = fs.createWriteStream('output.txt');

writeStream.write('Hello World\n');
writeStream.write('Another line\n');
writeStream.end();

// Piping streams
fs.createReadStream('input.txt')
  .pipe(fs.createWriteStream('output.txt'));

// Transform stream
const { Transform } = require('stream');

const upperCaseTransform = new Transform({
  transform(chunk, encoding, callback) {
    const upperChunk = chunk.toString().toUpperCase();
    callback(null, upperChunk);
  }
});

fs.createReadStream('input.txt')
  .pipe(upperCaseTransform)
  .pipe(fs.createWriteStream('output.txt'));
```

### Stream Events

```javascript
const stream = fs.createReadStream('file.txt');

stream.on('open', () => {
  console.log('Stream opened');
});

stream.on('data', (chunk) => {
  console.log('Data chunk:', chunk);
});

stream.on('end', () => {
  console.log('Stream ended');
});

stream.on('close', () => {
  console.log('Stream closed');
});

stream.on('error', (error) => {
  console.error('Stream error:', error);
});
```

---

## Process and Child Processes

### Process Object

The `process` object is a global object that provides information about, and control over, the current Node.js process.

```javascript
// Process information
console.log('Process ID:', process.pid);
console.log('Node.js version:', process.version);
console.log('Platform:', process.platform);
console.log('Architecture:', process.arch);
console.log('Current working directory:', process.cwd());

// Process events
process.on('exit', (code) => {
  console.log(`Process exiting with code: ${code}`);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('Process terminated');
    process.exit(0);
  });
});
```

### Child Processes

Node.js can spawn child processes to run other programs or scripts.

```javascript
const { spawn, exec, execFile, fork } = require('child_process');

// Spawn - for long-running processes with streaming output
const child = spawn('ls', ['-la'], { stdio: 'inherit' });

child.on('close', (code) => {
  console.log(`Child process exited with code ${code}`);
});

// Exec - for simple commands with callback
exec('ls -la', (error, stdout, stderr) => {
  if (error) {
    console.error(`Error: ${error}`);
    return;
  }
  console.log(`Output: ${stdout}`);
});

// ExecFile - for executable files
execFile('node', ['--version'], (error, stdout, stderr) => {
  if (error) {
    console.error(`Error: ${error}`);
    return;
  }
  console.log(`Node version: ${stdout}`);
});

// Fork - for Node.js scripts (creates new V8 instance)
const forked = fork('./child-script.js');

forked.send({ message: 'Hello from parent' });

forked.on('message', (msg) => {
  console.log('Message from child:', msg);
});
```

### Child Process Communication

```javascript
// parent.js
const { fork } = require('child_process');
const child = fork('./child.js');

child.send({ type: 'calculation', data: [1, 2, 3, 4, 5] });

child.on('message', (result) => {
  console.log('Result from child:', result);
});

// child.js
process.on('message', (message) => {
  if (message.type === 'calculation') {
    const sum = message.data.reduce((a, b) => a + b, 0);
    process.send({ type: 'result', data: sum });
  }
});
```

---

## Global Objects

### Built-in Globals

```javascript
// __dirname and __filename (CommonJS only)
console.log('Directory name:', __dirname);
console.log('File name:', __filename);

// global object
global.customVariable = 'I am global';
console.log(global.customVariable);

// Buffer (global in Node.js)
const buf = Buffer.from('Hello World');
console.log(buf.toString());

// process (already covered)
console.log(process.pid);

// console methods
console.log('Regular log');
console.info('Info message');
console.warn('Warning message');
console.error('Error message');
console.time('timer');
console.timeEnd('timer');

// console.table for tabular data
const users = [
  { name: 'John', age: 30, city: 'NYC' },
  { name: 'Jane', age: 25, city: 'LA' }
];
console.table(users);
```

### Custom Global Variables

```javascript
// Define global variables
global.APP_NAME = 'My Node.js App';
global.APP_VERSION = '1.0.0';

// Access from anywhere
console.log(global.APP_NAME);

// Global functions
global.utilityFunction = function() {
  return 'I am a global utility function';
};

// Use the global function
console.log(utilityFunction());
```

---

## Timers and Scheduling

### setTimeout and setInterval

```javascript
// setTimeout - execute once after delay
const timeoutId = setTimeout(() => {
  console.log('This runs after 2 seconds');
}, 2000);

// Clear timeout
clearTimeout(timeoutId);

// setInterval - execute repeatedly
const intervalId = setInterval(() => {
  console.log('This runs every 1 second');
}, 1000);

// Clear interval
clearInterval(intervalId);

// setImmediate - execute in next tick
setImmediate(() => {
  console.log('This runs in the next tick');
});

// process.nextTick - execute before next tick
process.nextTick(() => {
  console.log('This runs before the next tick');
});
```

### Timer Priority

```javascript
console.log('1. Start');

setTimeout(() => {
  console.log('2. setTimeout 0ms');
}, 0);

setImmediate(() => {
  console.log('3. setImmediate');
});

process.nextTick(() => {
  console.log('4. process.nextTick');
});

Promise.resolve().then(() => {
  console.log('5. Promise resolved');
});

console.log('6. End');

// Output order:
// 1. Start
// 6. End
// 4. process.nextTick
// 5. Promise resolved
// 2. setTimeout 0ms (or 3. setImmediate - order may vary)
```

---

## Debugging and Profiling

### Built-in Debugger

```javascript
// Add debugger statement in your code
function complexFunction() {
  let x = 1;
  debugger; // Execution will pause here when running with --inspect
  x = x + 1;
  return x;
}

// Run with: node --inspect app.js
// Or: node --inspect-brk app.js (break on first line)
```

### Console Debugging

```javascript
// Enhanced logging
const user = { name: 'John', age: 30, city: 'NYC' };

console.log('User:', user);
console.dir(user, { depth: null, colors: true });
console.trace('Stack trace');

// Conditional logging
console.assert(user.age >= 18, 'User must be 18 or older');

// Grouped logging
console.group('User Details');
console.log('Name:', user.name);
console.log('Age:', user.age);
console.groupEnd();
```

### Performance Measurement

```javascript
const { performance } = require('perf_hooks');

// High-resolution time measurement
const start = performance.now();

// Simulate some work
setTimeout(() => {
  const end = performance.now();
  console.log(`Operation took ${end - start} milliseconds`);
}, 1000);

// Performance marks
performance.mark('start-operation');
setTimeout(() => {
  performance.mark('end-operation');
  performance.measure('operation-duration', 'start-operation', 'end-operation');
  
  const measure = performance.getEntriesByName('operation-duration')[0];
  console.log(`Operation duration: ${measure.duration}ms`);
}, 1000);
```

---

## Performance and Optimization

### Memory Leaks Prevention

```javascript
// Common memory leak patterns to avoid

// 1. Event listeners not removed
const EventEmitter = require('events');
const emitter = new EventEmitter();

function addListener() {
  const handler = () => console.log('Event fired');
  emitter.on('event', handler);
  
  // Remember to remove when done
  // emitter.removeListener('event', handler);
}

// 2. Closures holding references
function createClosure() {
  const largeData = new Array(1000000).fill('data');
  
  return function() {
    console.log(largeData.length); // Holds reference to largeData
  };
}

// 3. Timers not cleared
const timer = setInterval(() => {
  console.log('Timer running');
}, 1000);

// Clear when done
// clearInterval(timer);
```

### Performance Optimization

```javascript
// 1. Use streams for large files
const fs = require('fs');

// Instead of reading entire file
// const data = fs.readFileSync('large-file.txt', 'utf8');

// Use streams
fs.createReadStream('large-file.txt')
  .pipe(fs.createWriteStream('output.txt'));

// 2. Use worker threads for CPU-intensive tasks
const { Worker, isMainThread, parentPort } = require('worker_threads');

if (isMainThread) {
  const worker = new Worker(__filename);
  worker.postMessage({ data: [1, 2, 3, 4, 5] });
  worker.on('message', (result) => {
    console.log('Result:', result);
  });
} else {
  parentPort.on('message', (data) => {
    const result = data.data.reduce((a, b) => a + b, 0);
    parentPort.postMessage(result);
  });
}

// 3. Use clustering for multiple CPU cores
const cluster = require('cluster');
const numCPUs = require('os').cpus().length;

if (cluster.isMaster) {
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }
} else {
  // Worker process
  require('./server.js');
}
```

---

## Security Best Practices

### Input Validation

```javascript
const validator = require('validator');

// Validate and sanitize input
function validateUserInput(input) {
  // Check if input exists
  if (!input) {
    throw new Error('Input is required');
  }
  
  // Sanitize strings
  const sanitized = validator.escape(input);
  
  // Validate email
  if (!validator.isEmail(input.email)) {
    throw new Error('Invalid email format');
  }
  
  // Validate URL
  if (!validator.isURL(input.website)) {
    throw new Error('Invalid URL format');
  }
  
  return sanitized;
}
```

### Environment Security

```javascript
// Never expose sensitive data
// BAD:
console.log('Database password:', process.env.DB_PASSWORD);

// GOOD:
if (process.env.NODE_ENV === 'development') {
  console.log('Running in development mode');
}

// Use environment variables for configuration
const config = {
  port: process.env.PORT || 3000,
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    name: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD
  }
};

// Validate required environment variables
const requiredEnvVars = ['DB_NAME', 'DB_USER', 'DB_PASSWORD'];
requiredEnvVars.forEach(varName => {
  if (!process.env[varName]) {
    throw new Error(`Missing required environment variable: ${varName}`);
  }
});
```

### File Path Security

```javascript
const path = require('path');

// Prevent directory traversal attacks
function safeFilePath(userInput) {
  // Resolve to absolute path
  const resolvedPath = path.resolve(userInput);
  
  // Check if path is within allowed directory
  const allowedDir = path.resolve('./uploads');
  
  if (!resolvedPath.startsWith(allowedDir)) {
    throw new Error('Access denied: Path outside allowed directory');
  }
  
  return resolvedPath;
}

// Usage
try {
  const safePath = safeFilePath('./../secret-file.txt');
  console.log('Safe path:', safePath);
} catch (error) {
  console.error('Path validation failed:', error.message);
}
```

---

## Memory Management

### Garbage Collection

```javascript
// Monitor memory usage
function logMemoryUsage() {
  const usage = process.memoryUsage();
  
  console.log('Memory Usage:');
  console.log(`  RSS: ${Math.round(usage.rss / 1024 / 1024)} MB`);
  console.log(`  Heap Total: ${Math.round(usage.heapTotal / 1024 / 1024)} MB`);
  console.log(`  Heap Used: ${Math.round(usage.heapUsed / 1024 / 1024)} MB`);
  console.log(`  External: ${Math.round(usage.external / 1024 / 1024)} MB`);
}

// Force garbage collection (development only)
if (process.env.NODE_ENV === 'development') {
  if (global.gc) {
    global.gc();
    logMemoryUsage();
  }
}

// Run with: node --expose-gc app.js
```

### Memory Optimization

```javascript
// 1. Use object pooling for frequently created objects
class ObjectPool {
  constructor(createFn, resetFn, initialSize = 10) {
    this.pool = [];
    this.createFn = createFn;
    this.resetFn = resetFn;
    
    // Pre-populate pool
    for (let i = 0; i < initialSize; i++) {
      this.pool.push(createFn());
    }
  }
  
  get() {
    return this.pool.pop() || this.createFn();
  }
  
  release(obj) {
    this.resetFn(obj);
    this.pool.push(obj);
  }
}

// 2. Avoid creating functions in loops
// BAD:
for (let i = 0; i < 1000; i++) {
  setTimeout(() => console.log(i), 1000);
}

// GOOD:
function createLogger(i) {
  return () => console.log(i);
}

for (let i = 0; i < 1000; i++) {
  setTimeout(createLogger(i), 1000);
}
```

---

## Cluster and Worker Threads

### Clustering

```javascript
const cluster = require('cluster');
const http = require('http');
const numCPUs = require('os').cpus().length;

if (cluster.isMaster) {
  console.log(`Master ${process.pid} is running`);
  
  // Fork workers
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }
  
  cluster.on('exit', (worker, code, signal) => {
    console.log(`Worker ${worker.process.pid} died`);
    // Replace the dead worker
    cluster.fork();
  });
} else {
  // Workers can share any TCP connection
  http.createServer((req, res) => {
    res.writeHead(200);
    res.end(`Hello from worker ${process.pid}\n`);
  }).listen(8000);
  
  console.log(`Worker ${process.pid} started`);
}
```

### Worker Threads

```javascript
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');

if (isMainThread) {
  // Main thread
  const worker = new Worker(__filename, {
    workerData: { numbers: [1, 2, 3, 4, 5] }
  });
  
  worker.on('message', (result) => {
    console.log('Result from worker:', result);
  });
  
  worker.on('error', (error) => {
    console.error('Worker error:', error);
  });
  
  worker.on('exit', (code) => {
    if (code !== 0) {
      console.error(`Worker stopped with exit code ${code}`);
    }
  });
} else {
  // Worker thread
  const { numbers } = workerData;
  
  // CPU-intensive task
  const result = numbers.reduce((sum, num) => {
    // Simulate heavy computation
    let temp = 0;
    for (let i = 0; i < 1000000; i++) {
      temp += Math.sqrt(num);
    }
    return sum + temp;
  }, 0);
  
  parentPort.postMessage(result);
}
```

---

## Summary

This comprehensive guide covers the fundamental concepts of Node.js:

- **Event Loop**: Understanding how Node.js handles asynchronous operations
- **Modules**: Both CommonJS and ES6 module systems
- **File System**: Reading, writing, and managing files
- **Path Module**: Cross-platform path operations
- **Environment Variables**: Configuration management
- **NPM**: Package management and scripts
- **Async/Await**: Modern asynchronous programming
- **Error Handling**: Comprehensive error management strategies
- **Streams & Buffers**: Efficient data handling
- **Process Management**: Understanding and controlling Node.js processes
- **Global Objects**: Built-in globals and custom global variables
- **Timers**: Scheduling and timing operations
- **Debugging**: Tools and techniques for debugging Node.js applications
- **Performance**: Optimization strategies and memory management
- **Security**: Best practices for secure Node.js applications
- **Clustering**: Multi-core processing and load distribution
- **Worker Threads**: CPU-intensive task handling

These concepts form the complete foundation for building robust, scalable, and secure Node.js applications. Understanding these fundamentals is crucial for working with frameworks like Express.js and building production-ready applications.
