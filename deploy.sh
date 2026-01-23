#!/bin/bash

# Listicle Platform - Deployment Script
# This script helps you deploy the application to a VPS

set -e

echo "🚀 Listicle Platform - Deployment Helper"
echo "========================================="
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    echo "   Visit: https://docs.docker.com/get-docker/"
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    echo "   Visit: https://docs.docker.com/compose/install/"
    exit 1
fi

echo "✅ Docker and Docker Compose are installed"
echo ""

# Check if .env files exist
if [ ! -f "backend/.env" ]; then
    echo "⚠️  backend/.env not found. Creating from example..."
    cp backend/.env.example backend/.env
    echo "📝 Please edit backend/.env with your production values:"
    echo "   - Change DB_PASSWORD to a strong password"
    echo "   - Generate a random JWT_SECRET"
    echo "   - Update CORS_ORIGIN with your frontend URL"
    echo ""
    read -p "Press Enter when you've updated backend/.env..."
fi

if [ ! -f "frontend/.env.local" ]; then
    echo "⚠️  frontend/.env.local not found. Creating from example..."
    cp frontend/.env.local.example frontend/.env.local
    echo "📝 Please edit frontend/.env.local with your backend API URL"
    echo ""
    read -p "Press Enter when you've updated frontend/.env.local..."
fi

echo ""
echo "📦 Building and starting services..."
echo ""

# Use production docker-compose file if it exists, otherwise use default
if [ -f "docker-compose.prod.yml" ]; then
    COMPOSE_FILE="docker-compose.prod.yml"
else
    COMPOSE_FILE="docker-compose.yml"
fi

# Pull latest changes (if in git repo)
if [ -d ".git" ]; then
    echo "📥 Pulling latest changes from git..."
    git pull || echo "⚠️  Could not pull latest changes. Continuing anyway..."
fi

# Build and start services
echo "🔨 Building Docker images..."
docker-compose -f $COMPOSE_FILE build

echo "🚀 Starting services..."
docker-compose -f $COMPOSE_FILE up -d

echo ""
echo "⏳ Waiting for services to be healthy..."
sleep 10

# Check service status
echo ""
echo "📊 Service Status:"
docker-compose -f $COMPOSE_FILE ps

echo ""
echo "✅ Deployment complete!"
echo ""
echo "🌐 Your application should be accessible at:"
echo "   Frontend: http://localhost:3000"
echo "   Backend API: http://localhost:5000"
echo "   PostgreSQL: localhost:5432"
echo ""
echo "📝 Useful commands:"
echo "   View logs:        docker-compose -f $COMPOSE_FILE logs -f"
echo "   Restart:          docker-compose -f $COMPOSE_FILE restart"
echo "   Stop:             docker-compose -f $COMPOSE_FILE down"
echo "   Database backup:  ./scripts/backup-db.sh"
echo ""
echo "🎉 Happy listing!"
