#!/usr/bin/env node

/**
 * Node.js Backend Server Runner
 * Real-Time Multi-Object Tracking System
 */

const fs = require('fs-extra');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Real-Time Multi-Object Tracking System');
console.log('🟢 Node.js Backend Server');
console.log('='.repeat(50));

// Check if we're in the right directory
if (!fs.existsSync('package.json')) {
    console.error('❌ Error: package.json not found in current directory');
    console.error('   Please run this script from the backend directory');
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
    if (fs.existsSync('env.example')) {
        console.log('📝 Creating .env file from template...');
        fs.copySync('env.example', '.env');
        console.log('✅ .env file created');
        console.log('⚠️  Please review and update .env file with your settings');
    } else {
        console.log('⚠️  No .env file found. Using default settings');
    }
}

// Create necessary directories
const directories = ['uploads', 'logs', 'temp'];
directories.forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
        console.log(`📁 Created directory: ${dir}`);
    }
});

// Start the server
console.log('\n🚀 Starting Node.js backend server...');
console.log('📍 Server will be available at: http://localhost:4000');
console.log('🔗 WebSocket endpoint: ws://localhost:4000');
console.log('📊 Health check: http://localhost:4000/api/health');
console.log('\n' + '='.repeat(50));
console.log('Press Ctrl+C to stop the server');
console.log('='.repeat(50) + '\n');

try {
    // Import and start the server
    require('./server.js');
} catch (error) {
    console.error('❌ Error starting server:', error.message);
    console.error('   Check the server logs for more details');
    process.exit(1);
}
