// Child Process Example
console.log(`Child process started with PID: ${process.pid}`);

// Listen for messages from parent
process.on('message', (message) => {
  console.log('Child received message:', message);
  
  if (message.type === 'calculation') {
    // Perform some calculation
    const result = message.data.reduce((sum, num) => sum + num, 0);
    process.send({ type: 'result', data: result, message: 'Calculation completed' });
  } else if (message.message) {
    // Echo back the message
    process.send({ 
      type: 'echo', 
      data: `Echo: ${message.message}`,
      timestamp: new Date().toISOString()
    });
  }
});

// Send ready message
process.send({ type: 'ready', data: 'Child process is ready' });

// Handle process termination
process.on('exit', (code) => {
  console.log(`Child process exiting with code: ${code}`);
});
