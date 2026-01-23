#!/bin/bash

# Database Restore Script
# Restores the PostgreSQL database from a backup file

set -e

if [ -z "$1" ]; then
    echo "❌ Usage: $0 <backup_file.sql>"
    echo ""
    echo "Available backups:"
    ls -lh ./backups/*.sql 2>/dev/null || echo "No backups found"
    exit 1
fi

BACKUP_FILE="$1"

if [ ! -f "$BACKUP_FILE" ]; then
    echo "❌ Backup file not found: $BACKUP_FILE"
    exit 1
fi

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

echo "⚠️  WARNING: This will replace all data in the database!"
echo "📂 Backup file: $BACKUP_FILE"
echo ""
read -p "Are you sure you want to continue? (yes/no): " -r
echo ""

if [[ ! $REPLY =~ ^[Yy][Ee][Ss]$ ]]; then
    echo "❌ Restore cancelled"
    exit 0
fi

echo "🗄️  Starting database restore..."

# Create a backup of current database first
SAFETY_BACKUP="./backups/pre_restore_backup_$(date +"%Y%m%d_%H%M%S").sql"
echo "📦 Creating safety backup first: $SAFETY_BACKUP"
docker-compose -f $COMPOSE_FILE exec -T postgres pg_dump -U postgres listicle_db > $SAFETY_BACKUP

# Perform restore
echo "♻️  Restoring database..."
docker-compose -f $COMPOSE_FILE exec -T postgres psql -U postgres listicle_db < $BACKUP_FILE

if [ $? -eq 0 ]; then
    echo "✅ Database restore completed successfully!"
else
    echo "❌ Restore failed!"
    echo "Your database should still have its previous data."
    echo "Safety backup available at: $SAFETY_BACKUP"
    exit 1
fi
