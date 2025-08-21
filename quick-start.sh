#!/bin/bash

echo "🚀 IntelliInspect Quick Start Script"
echo "====================================="
echo ""

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running!"
    echo "Please start Docker Desktop and try again."
    echo ""
    echo "To install Docker Desktop:"
    echo "1. Visit: https://www.docker.com/products/docker-desktop/"
    echo "2. Download and install Docker Desktop for Mac"
    echo "3. Start Docker Desktop"
    echo "4. Run this script again"
    exit 1
fi

echo "✅ Docker is running"
echo ""

# Check if ports are available
echo "🔍 Checking port availability..."
if lsof -Pi :4200 -sTCP:LISTEN -t >/dev/null ; then
    echo "❌ Port 4200 is already in use"
    exit 1
fi

if lsof -Pi :5000 -sTCP:LISTEN -t >/dev/null ; then
    echo "❌ Port 5000 is already in use"
    exit 1
fi

if lsof -Pi :8000 -sTCP:LISTEN -t >/dev/null ; then
    echo "❌ Port 8000 is already in use"
    exit 1
fi

echo "✅ All required ports are available"
echo ""

# Build and start the application
echo "🏗️ Building and starting IntelliInspect..."
echo "This may take a few minutes on first run..."
echo ""

docker-compose up --build

echo ""
echo "🎉 Application started successfully!"
echo ""
echo "📱 Access your application at:"
echo "   Frontend: http://localhost:4200"
echo "   Backend API: http://localhost:5000"
echo "   ML Service: http://localhost:8000"
echo "   API Docs: http://localhost:5000/swagger"
echo ""
echo "🛑 To stop the application, press Ctrl+C or run:"
echo "   docker-compose down"
