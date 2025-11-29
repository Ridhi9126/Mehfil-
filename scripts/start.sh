#!/bin/bash

set -e

echo "🚀 Starting Mehfil Application..."

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m'

print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if required tools are installed
check_dependency() {
    if ! command -v $1 &> /dev/null; then
        print_error "$1 is not installed. Please install it first."
        exit 1
    fi
}

print_status "Checking dependencies..."
check_dependency node
check_dependency npm
check_dependency g++

# Build C++ backend
print_status "Building C++ backend..."
cd cpp-backend
if make; then
    print_success "C++ backend built successfully!"
else
    print_error "Failed to build C++ backend"
    exit 1
fi
cd ..

# Start backend in background
print_status "Starting Node.js backend..."
cd node-backend
npm install > /dev/null 2>&1
node server.js &
BACKEND_PID=$!
cd ..

# Wait for backend to start
print_status "Waiting for backend to start..."
sleep 5

# Check if backend is running
if curl -s http://localhost:3001/api/health > /dev/null; then
    print_success "Backend is running on http://localhost:3001"
else
    print_error "Backend failed to start"
    kill $BACKEND_PID 2>/dev/null || true
    exit 1
fi

# Start frontend
print_status "Starting React frontend..."
cd frontend
npm install > /dev/null 2>&1
print_success "Frontend dependencies installed!"

echo ""
echo "🎉 Mehfil Application is starting!"
echo ""
echo "📱 Frontend: http://localhost:3000"
echo "🔧 Backend:  http://localhost:3001"
echo ""
echo "Press Ctrl+C to stop all services"

# Start frontend (this will block)
npm run dev

# Cleanup on exit
cleanup() {
    print_status "Shutting down services..."
    kill $BACKEND_PID 2>/dev/null || true
    exit 0
}

trap cleanup INT TERM