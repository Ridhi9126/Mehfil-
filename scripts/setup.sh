#!/bin/bash

set -e

echo "🚀 Setting up Mehfil Application..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Function to print colored output
print_status() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARN]${NC} $1"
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
check_dependency g++
check_dependency node
check_dependency npm

# Build C++ backend
print_status "Building C++ backend..."
cd cpp-backend

if [ ! -d "build" ]; then
    mkdir build
fi

if make; then
    print_status "C++ backend built successfully!"
else
    print_error "Failed to build C++ backend"
    exit 1
fi

cd ..

# Install Node.js backend dependencies
print_status "Installing Node.js backend dependencies..."
cd node-backend

if npm install; then
    print_status "Node.js backend dependencies installed successfully!"
else
    print_error "Failed to install Node.js backend dependencies"
    exit 1
fi

cd ..

# Install frontend dependencies
print_status "Installing frontend dependencies..."
cd frontend

if npm install; then
    print_status "Frontend dependencies installed successfully!"
else
    print_error "Failed to install frontend dependencies"
    exit 1
fi

cd ..

print_status "Setup complete! 🎉"
echo ""
echo "To run the application:"
echo "1. Start Node.js backend: cd node-backend && npm start"
echo "2. Start frontend: cd frontend && npm run dev"
echo "3. Open http://localhost:3000 in your browser"
echo ""
echo "For development:"
echo "- Backend dev: cd node-backend && npm run dev"
echo "- Frontend dev: cd frontend && npm run dev"