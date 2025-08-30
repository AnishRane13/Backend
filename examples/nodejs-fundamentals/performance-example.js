// Performance and Optimization Examples
const { performance } = require('perf_hooks');
const fs = require('fs');
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');

console.log('=== Performance Examples ===');

// 1. Performance Measurement
console.log('\n1. Performance Measurement:');
const start = performance.now();

setTimeout(() => {
  const end = performance.now();
  console.log(`Operation took ${(end - start).toFixed(2)} milliseconds`);
  
  // 2. Performance Marks
  console.log('\n2. Performance Marks:');
  performance.mark('start-operation');
  
  setTimeout(() => {
    performance.mark('end-operation');
    performance.measure('operation-duration', 'start-operation', 'end-operation');
    
    const measure = performance.getEntriesByName('operation-duration')[0];
    console.log(`Operation duration: ${measure.duration.toFixed(2)}ms`);
    
    // 3. Memory Usage
    console.log('\n3. Memory Usage:');
    const usage = process.memoryUsage();
    console.log(`RSS: ${Math.round(usage.rss / 1024 / 1024)} MB`);
    console.log(`Heap Total: ${Math.round(usage.heapTotal / 1024 / 1024)} MB`);
    console.log(`Heap Used: ${Math.round(usage.heapUsed / 1024 / 1024)} MB`);
    
    // 4. Object Pooling Example
    console.log('\n4. Object Pooling:');
    class ObjectPool {
      constructor(createFn, resetFn, initialSize = 5) {
        this.pool = [];
        this.createFn = createFn;
        this.resetFn = resetFn;
        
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
    
    // Create object pool for user objects
    const userPool = new ObjectPool(
      () => ({ id: 0, name: '', email: '' }),
      (user) => { user.id = 0; user.name = ''; user.email = ''; }
    );
    
    // Use objects from pool
    const user1 = userPool.get();
    user1.id = 1;
    user1.name = 'John';
    user1.email = 'john@example.com';
    
    console.log('User from pool:', user1);
    userPool.release(user1);
    
    const user2 = userPool.get();
    console.log('Reused user object:', user2);
    
    // 5. Worker Thread Example
    if (isMainThread) {
      console.log('\n5. Worker Thread Example:');
      const worker = new Worker(__filename, {
        workerData: { numbers: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] }
      });
      
      worker.on('message', (result) => {
        console.log('Worker result:', result);
        
        // 6. Stream Performance
        console.log('\n6. Stream Performance:');
        const writeStream = fs.createWriteStream('test-output.txt');
        
        for (let i = 0; i < 1000; i++) {
          writeStream.write(`Line ${i}: This is a test line for performance testing\n`);
        }
        
        writeStream.end();
        writeStream.on('finish', () => {
          console.log('File written successfully');
          
          // Clean up
          fs.unlink('test-output.txt', (err) => {
            if (err) console.error('Error deleting file:', err);
            else console.log('Test file cleaned up');
            
            console.log('\nAll performance examples completed!');
            process.exit(0);
          });
        });
      });
      
      worker.on('error', (error) => {
        console.error('Worker error:', error);
      });
    } else {
      // Worker thread code
      const { numbers } = workerData;
      
      // Simulate CPU-intensive task
      const result = numbers.reduce((sum, num) => {
        let temp = 0;
        for (let i = 0; i < 100000; i++) {
          temp += Math.sqrt(num);
        }
        return sum + temp;
      }, 0);
      
      parentPort.postMessage({ 
        type: 'calculation', 
        result: result.toFixed(2),
        message: 'CPU-intensive calculation completed'
      });
    }
  }, 100);
}, 100);
