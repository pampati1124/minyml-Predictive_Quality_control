#!/bin/bash

# IntelliInspect Deployment Script
# This script deploys the complete IntelliInspect application

set -e

echo "🚀 Starting IntelliInspect Deployment..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Docker is running
check_docker() {
    print_status "Checking Docker status..."
    if ! docker info > /dev/null 2>&1; then
        print_error "Docker is not running. Please start Docker Desktop and try again."
        exit 1
    fi
    print_success "Docker is running"
}

# Check if ports are available
check_ports() {
    print_status "Checking port availability..."
    
    local ports=("80" "5000" "8000")
    local available=true
    
    for port in "${ports[@]}"; do
        if lsof -Pi :$port -sTCP:LISTEN -t >/dev/null 2>&1; then
            print_warning "Port $port is already in use"
            available=false
        fi
    done
    
    if [ "$available" = false ]; then
        print_error "Some ports are not available. Please free up the required ports and try again."
        exit 1
    fi
    
    print_success "All required ports are available"
}

# Build and start services
deploy_services() {
    print_status "Building and starting services..."
    
    # Stop existing services
    docker compose down --remove-orphans 2>/dev/null || true
    
    # Build and start services
    if docker compose -f docker-compose.prod.yml up --build -d; then
        print_success "Services started successfully"
    else
        print_error "Failed to start services"
        exit 1
    fi
}

# Wait for services to be ready
wait_for_services() {
    print_status "Waiting for services to be ready..."
    
    local max_attempts=30
    local attempt=1
    
    while [ $attempt -le $max_attempts ]; do
        print_status "Attempt $attempt/$max_attempts - Checking service health..."
        
        # Check backend health
        if curl -s http://localhost:5000/api/health > /dev/null 2>&1; then
            print_success "Backend is ready"
        else
            print_status "Backend not ready yet..."
            sleep 5
            ((attempt++))
            continue
        fi
        
        # Check ML service health
        if curl -s http://localhost:8000/health > /dev/null 2>&1; then
            print_success "ML Service is ready"
        else
            print_status "ML Service not ready yet..."
            sleep 5
            ((attempt++))
            continue
        fi
        
        # Check frontend
        if curl -s http://localhost > /dev/null 2>&1; then
            print_success "Frontend is ready"
            break
        else
            print_status "Frontend not ready yet..."
            sleep 5
            ((attempt++))
            continue
        fi
    done
    
    if [ $attempt -gt $max_attempts ]; then
        print_error "Services failed to start within the expected time"
        exit 1
    fi
}

# Show deployment status
show_status() {
    print_status "Checking deployment status..."
    
    echo ""
    echo "📊 Service Status:"
    docker compose -f docker-compose.prod.yml ps
    
    echo ""
    echo "🌐 Application URLs:"
    echo "   Frontend: http://localhost"
    echo "   Backend API: http://localhost:5000"
    echo "   ML Service: http://localhost:8000"
    
    echo ""
    echo "📋 API Endpoints:"
    echo "   Health Check: http://localhost:5000/api/health"
    echo "   Upload Dataset: http://localhost:5000/api/upload-dataset"
    echo "   Train Model: http://localhost:5000/api/train-model"
    echo "   Start Simulation: http://localhost:5000/api/start-simulation"
    
    echo ""
    print_success "Deployment completed successfully!"
    echo ""
    echo "🎯 Next Steps:"
    echo "   1. Open http://localhost in your browser"
    echo "   2. Upload a CSV dataset"
    echo "   3. Follow the 4-step workflow"
    echo "   4. Train your ML model and run simulations"
}

# Main deployment flow
main() {
    echo "=========================================="
    echo "    IntelliInspect Deployment Script"
    echo "=========================================="
    echo ""
    
    check_docker
    check_ports
    deploy_services
    wait_for_services
    show_status
}

# Run main function
main "$@"
