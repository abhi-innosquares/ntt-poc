#!/bin/bash

# claude Web UI - Quick Start Script for Same-Location Setup
# This script initializes the Claude Code CLI and starts the web UI

set -e

echo ""
echo "╔════════════════════════════════════════════════════════════╗"
echo "║        Claude Web UI - Same Location Setup                 ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Get current directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# Function to print colored output
print_status() {
  echo -e "${GREEN}✓${NC} $1"
}

print_info() {
  echo -e "${BLUE}ℹ${NC} $1"
}

print_warn() {
  echo -e "${YELLOW}⚠${NC} $1"
}

print_error() {
  echo -e "${RED}✗${NC} $1"
}

# Check prerequisites
echo "Checking prerequisites..."
echo ""

if ! command -v node &> /dev/null; then
    print_error "Node.js not found"
    echo "Please install Node.js 16+ from https://nodejs.org"
    exit 1
fi
print_status "Node.js $(node --version)"

if ! command -v npm &> /dev/null; then
    print_error "npm not found"
    exit 1
fi
print_status "npm $(npm --version)"

if ! command -v claude &> /dev/null; then
    print_error "Claude Code CLI not found in PATH"
    echo ""
    echo "Please ensure Claude Code CLI is installed and accessible."
    echo "Try: which claude"
    exit 1
fi
print_status "Claude Code CLI found"

# Check for required files
echo ""
echo "Checking files..."
echo ""

if [ ! -f "run_full_flow.md" ]; then
    print_warn "run_full_flow.md not found in ./"
    print_info "Make sure run_full_flow.md is in the current directory"
    echo ""
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
else
    print_status "Found run_full_flow.md"
fi

# Setup backend
echo ""
echo "Setting up Backend..."
echo ""

cd backend

if [ ! -d "node_modules" ]; then
    print_info "Installing backend dependencies..."
    npm install > /dev/null 2>&1
fi
print_status "Backend dependencies ready"

if [ ! -f ".env" ]; then
    print_info "Creating .env configuration..."
    cp .env.example .env
    print_warn "Edit backend/.env if needed (paths, ports)"
else
    print_status ".env already exists"
fi

cd ..

# Setup frontend
echo ""
echo "Setting up Frontend..."
echo ""

cd frontend

if [ ! -d "node_modules" ]; then
    print_info "Installing frontend dependencies..."
    npm install > /dev/null 2>&1
fi
print_status "Frontend dependencies ready"

cd ..

# Test Claude
echo ""
echo "Testing Claude Code CLI..."
echo ""

if echo "test" | claude --version > /dev/null 2>&1; then
    print_status "Claude Code CLI is responding"
else
    print_warn "Claude Code CLI test inconclusive"
    print_info "It will be initialized when the server starts"
fi

# Summary
echo ""
echo "╔════════════════════════════════════════════════════════════╗"
echo "║                    Setup Complete! ✓                       ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""
echo "Next steps:"
echo ""
echo "${BLUE}Terminal 1 - Start Backend:${NC}"
echo "  cd backend && npm start"
echo ""
echo "${BLUE}Terminal 2 - Start Frontend:${NC}"
echo "  cd frontend && npm run dev"
echo ""
echo "${BLUE}Then open browser:${NC}"
echo "  http://localhost:3000"
echo ""
echo "������ For detailed setup guide, see SETUP_SAME_LOCATION.md"
echo ""

