#!/bin/bash

# Database Backup Script
# Backs up the PostgreSQL database to a timestamped file

set -e

BACKUP_DIR="./backups"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="$BACKUP_DIR/listicle_backup_$TIMESTAMP.sql"

# Create backup directory if it doesn't exist
mkdir -p $BACKUP_DIR

echo "🗄️  Starting database backup..."
echo "📅 Timestamp: $TIMESTAMP"

# Determine which compose file to use
if [ -f "docker-compose.prod.yml" ]; then
    COMPOSE_FILE="docker-compose.prod.yml"
else
    COMPOSE_FILE="docker-compose.yml"
fi

# Check if postgres container is running
if ! docker-compose -f $COMPOSE_FILE ps postgres | grep -q "Up"; then
    echo "❌ PostgreSQL container is not running"
    exit 1
fi

# Perform backup
docker-compose -f $COMPOSE_FILE exec -T postgres pg_dump -U postgres listicle_db > $BACKUP_FILE

if [ $? -eq 0 ]; then
    BACKUP_SIZE=$(du -h $BACKUP_FILE | cut -f1)
    echo "✅ Backup completed successfully!"
    echo "📦 File: $BACKUP_FILE"
    echo "📊 Size: $BACKUP_SIZE"

    # Keep only last 7 backups
    echo "🧹 Cleaning up old backups (keeping last 7)..."
    ls -t $BACKUP_DIR/listicle_backup_*.sql | tail -n +8 | xargs -r rm

    echo "✅ Backup process complete!"
else
    echo "❌ Backup failed!"
    exit 1
fi
