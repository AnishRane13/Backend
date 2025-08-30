// Process Management Examples
const { spawn, exec, fork } = require('child_process');
const os = require('os');

console.log('=== Process Information ===');
console.log('Process ID:', process.pid);
console.log('Node.js version:', process.version);
console.log('Platform:', process.platform);
console.log('Architecture:', process.arch);
console.log('Current working directory:', process.cwd());
console.log('CPU cores:', os.cpus().length);

// Process events
process.on('exit', (code) => {
  console.log(`\nProcess exiting with code: ${code}`);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nSIGINT received, shutting down gracefully');
  process.exit(0);
});

console.log('\n=== Child Process Examples ===');

// Example 1: Spawn process
console.log('\n1. Spawning ls command:');
const lsProcess = spawn('ls', ['-la'], { stdio: 'inherit' });

lsProcess.on('close', (code) => {
  console.log(`ls process exited with code ${code}`);
  
  // Example 2: Exec command
  console.log('\n2. Executing pwd command:');
  exec('pwd', (error, stdout, stderr) => {
    if (error) {
      console.error(`Error: ${error}`);
      return;
    }
    console.log(`Current directory: ${stdout}`);
    
    // Example 3: Fork process
    console.log('\n3. Forking child process:');
    const child = fork('./child-process.js');
    
    child.send({ message: 'Hello from parent', data: [1, 2, 3, 4, 5] });
    
    child.on('message', (msg) => {
      console.log('Message from child:', msg);
      
      // Exit after all examples
      setTimeout(() => {
        console.log('\nAll examples completed. Exiting...');
        process.exit(0);
      }, 1000);
    });
  });
});
