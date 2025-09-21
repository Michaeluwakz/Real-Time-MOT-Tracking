#!/bin/bash

# Real-Time Multi-Object Tracking System Startup Script
# This script starts all components of the MOT system

echo "🚀 Real-Time Multi-Object Tracking System"
echo "🎯 Starting all system components..."
echo "=" | head -c 50; echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to check if a command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Function to check if a port is in use
port_in_use() {
    lsof -i :$1 >/dev/null 2>&1
}

# Function to wait for a service to be ready
wait_for_service() {
    local url=$1
    local name=$2
    local max_attempts=30
    local attempt=1
    
    echo -e "${YELLOW}⏳ Waiting for $name to be ready...${NC}"
    
    while [ $attempt -le $max_attempts ]; do
        if curl -s "$url" >/dev/null 2>&1; then
            echo -e "${GREEN}✅ $name is ready!${NC}"
            return 0
        fi
        
        echo -e "${YELLOW}   Attempt $attempt/$max_attempts - $name not ready yet${NC}"
        sleep 2
        ((attempt++))
    done
    
    echo -e "${RED}❌ $name failed to start within expected time${NC}"
    return 1
}

# Check prerequisites
echo -e "${BLUE}🔍 Checking prerequisites...${NC}"

# Check Python
if ! command_exists python3; then
    echo -e "${RED}❌ Python 3 is not installed${NC}"
    echo "   Please install Python 3.8 or higher"
    exit 1
fi
echo -e "${GREEN}✅ Python 3 found${NC}"

# Check Node.js
if ! command_exists node; then
    echo -e "${RED}❌ Node.js is not installed${NC}"
    echo "   Please install Node.js 16 or higher"
    exit 1
fi
echo -e "${GREEN}✅ Node.js found${NC}"

# Check npm
if ! command_exists npm; then
    echo -e "${RED}❌ npm is not installed${NC}"
    echo "   Please install npm"
    exit 1
fi
echo -e "${GREEN}✅ npm found${NC}"

# Check if ports are available
echo -e "${BLUE}🔍 Checking port availability...${NC}"

if port_in_use 3000; then
    echo -e "${YELLOW}⚠️  Port 3000 is in use (React frontend)${NC}"
    echo "   You may need to stop the existing service"
fi

if port_in_use 4000; then
    echo -e "${YELLOW}⚠️  Port 4000 is in use (Node.js backend)${NC}"
    echo "   You may need to stop the existing service"
fi

if port_in_use 5000; then
    echo -e "${YELLOW}⚠️  Port 5000 is in use (Python backend)${NC}"
    echo "   You may need to stop the existing service"
fi

echo -e "${GREEN}✅ Port check complete${NC}"

# Start Python backend
echo -e "${BLUE}🐍 Starting Python backend...${NC}"
cd backend
if [ ! -f "requirements.txt" ]; then
    echo -e "${RED}❌ requirements.txt not found in backend directory${NC}"
    exit 1
fi

# Install Python dependencies if needed
if [ ! -d "venv" ]; then
    echo -e "${YELLOW}📦 Creating Python virtual environment...${NC}"
    python3 -m venv venv
fi

echo -e "${YELLOW}📦 Installing Python dependencies...${NC}"
source venv/bin/activate
pip install -r requirements.txt >/dev/null 2>&1

# Start Python server in background
echo -e "${YELLOW}🚀 Starting Python server...${NC}"
python run_python_server.py &
PYTHON_PID=$!
echo "Python server PID: $PYTHON_PID"

# Wait for Python backend to be ready
if wait_for_service "http://localhost:5000/api/health" "Python Backend"; then
    echo -e "${GREEN}✅ Python backend started successfully${NC}"
else
    echo -e "${RED}❌ Failed to start Python backend${NC}"
    kill $PYTHON_PID 2>/dev/null
    exit 1
fi

# Start Node.js backend
echo -e "${BLUE}🟢 Starting Node.js backend...${NC}"
if [ ! -f "package.json" ]; then
    echo -e "${RED}❌ package.json not found in backend directory${NC}"
    exit 1
fi

# Install Node.js dependencies if needed
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}📦 Installing Node.js dependencies...${NC}"
    npm install >/dev/null 2>&1
fi

# Start Node.js server in background
echo -e "${YELLOW}🚀 Starting Node.js server...${NC}"
node run_node_server.js &
NODE_PID=$!
echo "Node.js server PID: $NODE_PID"

# Wait for Node.js backend to be ready
if wait_for_service "http://localhost:4000/api/health" "Node.js Backend"; then
    echo -e "${GREEN}✅ Node.js backend started successfully${NC}"
else
    echo -e "${RED}❌ Failed to start Node.js backend${NC}"
    kill $PYTHON_PID $NODE_PID 2>/dev/null
    exit 1
fi

# Start React frontend
echo -e "${BLUE}⚛️  Starting React frontend...${NC}"
cd ../frontend
if [ ! -f "package.json" ]; then
    echo -e "${RED}❌ package.json not found in frontend directory${NC}"
    exit 1
fi

# Install React dependencies if needed
if [ ! -d "node_modules" ]; then
    echo -e "${YELLOW}📦 Installing React dependencies...${NC}"
    npm install >/dev/null 2>&1
fi

# Start React server in background
echo -e "${YELLOW}🚀 Starting React development server...${NC}"
npm start &
REACT_PID=$!
echo "React server PID: $REACT_PID"

# Wait for React frontend to be ready
if wait_for_service "http://localhost:3000" "React Frontend"; then
    echo -e "${GREEN}✅ React frontend started successfully${NC}"
else
    echo -e "${RED}❌ Failed to start React frontend${NC}"
    kill $PYTHON_PID $NODE_PID $REACT_PID 2>/dev/null
    exit 1
fi

# System is ready
echo ""
echo -e "${GREEN}🎉 MOT System is now running!${NC}"
echo "=" | head -c 50; echo ""
echo -e "${BLUE}📍 Access Points:${NC}"
echo -e "   🌐 Frontend:     http://localhost:3000"
echo -e "   🔗 Node.js API:  http://localhost:4000"
echo -e "   🐍 Python API:   http://localhost:5000"
echo ""
echo -e "${BLUE}📊 Health Checks:${NC}"
echo -e "   🔗 Frontend:     http://localhost:3000"
echo -e "   🔗 Node.js API:  http://localhost:4000/api/health"
echo -e "   🔗 Python API:   http://localhost:5000/api/health"
echo ""
echo -e "${YELLOW}⚠️  To stop the system, press Ctrl+C${NC}"
echo "=" | head -c 50; echo ""

# Function to cleanup on exit
cleanup() {
    echo ""
    echo -e "${YELLOW}🛑 Stopping MOT System...${NC}"
    kill $PYTHON_PID $NODE_PID $REACT_PID 2>/dev/null
    echo -e "${GREEN}✅ All services stopped${NC}"
    exit 0
}

# Set up signal handlers
trap cleanup SIGINT SIGTERM

# Wait for user interrupt
wait
