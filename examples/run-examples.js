#!/usr/bin/env node

/**
 * Node.js and Express.js Examples Runner
 * This script demonstrates various concepts with practical examples
 */

const fs = require('fs');
const path = require('path');

console.log('🚀 Node.js and Express.js Examples Runner\n');

// Example categories
const examples = {
  'nodejs-fundamentals': [
    'event-loop',
    'modules',
    'file-system',
    'async-await',
    'streams',
    'process-example',
    'performance-example',
    'cluster-example',
    'security-example',
    'debugging-example'
  ],
  'express-basics': [
    'basic-server',
    'routing',
    'middleware',
    'error-handling'
  ],
  'database': [
    'postgres-connection',
    'mongodb-connection',
    'crud-operations'
  ]
};

// Display available examples
console.log('Available Examples:');
Object.entries(examples).forEach(([category, items]) => {
  console.log(`\n📁 ${category}:`);
  items.forEach(item => {
    console.log(`   • ${item}`);
  });
});

console.log('\nTo run a specific example:');
console.log('  npm run examples -- <category>/<example>');
console.log('\nExamples:');
console.log('  npm run examples -- nodejs-fundamentals/event-loop');
console.log('  npm run examples -- express-basics/basic-server');
console.log('  npm run examples -- database/postgres-connection');

// Check if specific example is requested
const args = process.argv.slice(2);
if (args.length > 0) {
  const examplePath = args[0];
  runExample(examplePath);
}

function runExample(examplePath) {
  const [category, example] = examplePath.split('/');
  
  if (!examples[category] || !examples[category].includes(example)) {
    console.error(`❌ Example '${examplePath}' not found`);
    process.exit(1);
  }
  
  const exampleFile = path.join(__dirname, category, `${example}.js`);
  
  if (!fs.existsSync(exampleFile)) {
    console.error(`❌ Example file '${exampleFile}' not found`);
    process.exit(1);
  }
  
  console.log(`\n▶️  Running example: ${category}/${example}`);
  console.log('─'.repeat(50));
  
  try {
    require(exampleFile);
  } catch (error) {
    console.error(`❌ Error running example: ${error.message}`);
    process.exit(1);
  }
}

// If no specific example, show interactive menu
if (args.length === 0) {
  console.log('\n💡 Run with --help for more options');
}
