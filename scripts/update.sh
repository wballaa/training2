#!/bin/bash

# Update Script
# Pulls latest changes and updates the running application

set -e

echo "🔄 Listicle Platform - Update Script"
echo "====================================="
echo ""

# Check if we're in a git repo
if [ ! -d ".git" ]; then
    echo "❌ Not a git repository"
    exit 1
fi

# Determine which compose file to use
if [ -f "docker-compose.prod.yml" ]; then
    COMPOSE_FILE="docker-compose.prod.yml"
else
    COMPOSE_FILE="docker-compose.yml"
fi

# Create backup before updating
echo "📦 Creating database backup before update..."
./scripts/backup-db.sh

echo ""
echo "📥 Pulling latest changes from git..."
git pull

if [ $? -ne 0 ]; then
    echo "❌ Git pull failed"
    exit 1
fi

echo ""
echo "🔨 Rebuilding Docker images..."
docker-compose -f $COMPOSE_FILE build

echo ""
echo "🔄 Restarting services..."
docker-compose -f $COMPOSE_FILE up -d

echo ""
echo "⏳ Waiting for services to be healthy..."
sleep 10

# Check service status
echo ""
echo "📊 Service Status:"
docker-compose -f $COMPOSE_FILE ps

echo ""
echo "✅ Update complete!"
echo ""
echo "📝 View logs: docker-compose -f $COMPOSE_FILE logs -f"
