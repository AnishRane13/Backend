/**
 * Event Loop Example
 * Demonstrates how Node.js handles asynchronous operations
 */

console.log('🔄 Event Loop Example\n');

console.log('1. Start of program');

// Synchronous operation (blocking)
console.log('2. Synchronous operation');

// setTimeout - goes to Timer phase
setTimeout(() => {
  console.log('3. Timer callback (setTimeout 0ms)');
}, 0);

// setImmediate - goes to Check phase
setImmediate(() => {
  console.log('4. Immediate callback (setImmediate)');
});

// Promise - goes to Microtask queue
Promise.resolve().then(() => {
  console.log('5. Promise resolved (microtask)');
});

// process.nextTick - highest priority microtask
process.nextTick(() => {
  console.log('6. NextTick callback (highest priority microtask)');
});

// Another setTimeout with delay
setTimeout(() => {
  console.log('7. Timer callback (setTimeout 100ms)');
}, 100);

// Synchronous operation
console.log('8. End of program');

console.log('\n📝 Expected Output Order:');
console.log('1. Start of program');
console.log('2. Synchronous operation');
console.log('8. End of program');
console.log('6. NextTick callback (highest priority microtask)');
console.log('5. Promise resolved (microtask)');
console.log('3. Timer callback (setTimeout 0ms)');
console.log('4. Immediate callback (setImmediate)');
console.log('7. Timer callback (setTimeout 100ms)');

console.log('\n🔍 Event Loop Phases:');
console.log('1. Timers (setTimeout, setInterval)');
console.log('2. Pending callbacks (I/O callbacks)');
console.log('3. Idle, prepare (internal use)');
console.log('4. Poll (I/O events)');
console.log('5. Check (setImmediate)');
console.log('6. Close callbacks');
console.log('7. Microtasks (process.nextTick, Promises)');

console.log('\n💡 Key Points:');
console.log('• Microtasks run before next phase');
console.log('• process.nextTick has highest priority');
console.log('• Promises are microtasks');
console.log('• setImmediate runs in Check phase');
console.log('• setTimeout runs in Timers phase');
