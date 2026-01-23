#!/bin/bash

# Test Docker Build Script
# This script tests if the Docker images can be built successfully

set -e

echo "🧪 Testing Docker Builds"
echo "========================"
echo ""

echo "📦 Testing Backend Docker build..."
docker build -t listicle-backend-test ./backend

if [ $? -eq 0 ]; then
    echo "✅ Backend build successful!"
else
    echo "❌ Backend build failed!"
    exit 1
fi

echo ""
echo "📦 Testing Frontend Docker build..."
docker build -t listicle-frontend-test ./frontend

if [ $? -eq 0 ]; then
    echo "✅ Frontend build successful!"
else
    echo "❌ Frontend build failed!"
    exit 1
fi

echo ""
echo "✅ All Docker builds successful!"
echo ""
echo "🧹 Cleaning up test images..."
docker rmi listicle-backend-test listicle-frontend-test

echo "✅ Done! Your Docker setup is working correctly."
echo ""
echo "To deploy, run: docker-compose up -d"
