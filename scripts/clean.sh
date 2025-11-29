#!/bin/bash

set -e

echo "🧹 Cleaning Mehfil Project..."

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

print_status() {
    echo -e "${YELLOW}[CLEAN]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[DONE]${NC} $1"
}

# Clean C++ backend
print_status "Cleaning C++ backend..."
cd cpp-backend
make clean
cd ..
print_success "C++ backend cleaned"

# Clean Node.js backend
print_status "Cleaning Node.js backend..."
cd node-backend
rm -rf node_modules
rm -rf coverage
rm -f package-lock.json
cd ..
print_success "Node.js backend cleaned"

# Clean frontend
print_status "Cleaning frontend..."
cd frontend
rm -rf node_modules
rm -rf dist
rm -f package-lock.json
cd ..
print_success "Frontend cleaned"

# Clean test artifacts
print_status "Cleaning test artifacts..."
rm -f test-report.md
rm -rf logs
print_success "Test artifacts cleaned"

# Clean data files (optional - be careful!)
read -p "❓ Remove data files? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    print_status "Cleaning data files..."
    rm -rf data
    rm -f *.db
    rm -f *.log
    print_success "Data files cleaned"
else
    print_status "Skipping data file cleanup"
fi

print_success "🎉 Project cleanup complete!"
echo ""
echo "To rebuild:"
echo "  ./scripts/setup.sh"
echo ""
echo "To run tests:"
echo "  ./scripts/test.sh"