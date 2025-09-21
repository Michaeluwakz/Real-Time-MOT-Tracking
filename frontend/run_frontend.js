#!/usr/bin/env node

/**
 * React Frontend Server Runner
 * Real-Time Multi-Object Tracking System
 */

const fs = require('fs-extra');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Real-Time Multi-Object Tracking System');
console.log('⚛️  React Frontend Server');
console.log('='.repeat(50));

// Check if we're in the right directory
if (!fs.existsSync('package.json')) {
    console.error('❌ Error: package.json not found in current directory');
    console.error('   Please run this script from the frontend directory');
    process.exit(1);
}

// Check Node.js version
const nodeVersion = process.version;
const majorVersion = parseInt(nodeVersion.split('.')[0].substring(1));

if (majorVersion < 16) {
    console.error('❌ Error: Node.js version 16 or higher is required');
    console.error(`   Current version: ${nodeVersion}`);
    console.error('   Please upgrade Node.js');
    process.exit(1);
}

console.log(`✅ Node.js version: ${nodeVersion}`);

// Check if dependencies are installed
if (!fs.existsSync('node_modules')) {
    console.log('📦 Installing dependencies...');
    try {
        execSync('npm install', { stdio: 'inherit' });
        console.log('✅ Dependencies installed successfully');
    } catch (error) {
        console.error('❌ Error installing dependencies:', error.message);
        process.exit(1);
    }
} else {
    console.log('✅ Dependencies are already installed');
}

// Check if .env file exists
if (!fs.existsSync('.env')) {
    console.log('📝 Creating .env file...');
    const envContent = `# React App Configuration
REACT_APP_SERVER_URL=http://localhost:4000
REACT_APP_WEBSOCKET_URL=http://localhost:4000
REACT_APP_API_URL=http://localhost:4000/api

# Development settings
GENERATE_SOURCEMAP=false
REACT_APP_ENV=development
`;
    
    fs.writeFileSync('.env', envContent);
    console.log('✅ .env file created');
}

// Create necessary directories
const directories = ['public/images', 'src/assets'];
directories.forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
        console.log(`📁 Created directory: ${dir}`);
    }
});

// Start the development server
console.log('\n🚀 Starting React development server...');
console.log('📍 Frontend will be available at: http://localhost:3000');
console.log('🔗 Backend API: http://localhost:4000');
console.log('🐍 Python API: http://localhost:5000');
console.log('\n' + '='.repeat(50));
console.log('Press Ctrl+C to stop the server');
console.log('='.repeat(50) + '\n');

try {
    // Start the React development server
    execSync('npm start', { stdio: 'inherit' });
} catch (error) {
    if (error.status === 1) {
        console.log('\n🛑 Development server stopped');
    } else {
        console.error('❌ Error starting development server:', error.message);
        console.error('   Check the server logs for more details');
        process.exit(1);
    }
}
