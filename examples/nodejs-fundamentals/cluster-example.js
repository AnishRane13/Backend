// Clustering Example
const cluster = require('cluster');
const http = require('http');
const numCPUs = require('os').cpus().length;

if (cluster.isMaster) {
  console.log(`Master ${process.pid} is running`);
  console.log(`Forking for ${numCPUs} CPUs`);
  
  // Fork workers
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }
  
  cluster.on('exit', (worker, code, signal) => {
    console.log(`Worker ${worker.process.pid} died`);
    console.log(`Code: ${code}, Signal: ${signal}`);
    
    // Replace the dead worker
    console.log('Starting a new worker...');
    cluster.fork();
  });
  
  // Monitor workers
  cluster.on('online', (worker) => {
    console.log(`Worker ${worker.process.pid} is online`);
  });
  
  cluster.on('listening', (worker, address) => {
    console.log(`Worker ${worker.process.pid} is listening on ${address.port}`);
  });
  
  // Graceful shutdown
  process.on('SIGTERM', () => {
    console.log('SIGTERM received, shutting down gracefully');
    
    for (const id in cluster.workers) {
      cluster.workers[id].kill();
    }
    
    process.exit(0);
  });
  
} else {
  // Workers can share any TCP connection
  const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    
    const response = `Hello from worker ${process.pid}!\n`;
    response += `Request URL: ${req.url}\n`;
    response += `Request method: ${req.method}\n`;
    response += `Worker ID: ${cluster.worker.id}\n`;
    response += `Timestamp: ${new Date().toISOString()}\n`;
    
    res.end(response);
  });
  
  server.listen(8000, () => {
    console.log(`Worker ${process.pid} started and listening on port 8000`);
  });
  
  // Handle server errors
  server.on('error', (error) => {
    console.error(`Worker ${process.pid} server error:`, error);
  });
  
  // Graceful shutdown for workers
  process.on('SIGTERM', () => {
    console.log(`Worker ${process.pid} received SIGTERM, shutting down`);
    server.close(() => {
      console.log(`Worker ${process.pid} server closed`);
      process.exit(0);
    });
  });
}
