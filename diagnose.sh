#!/bin/bash

echo "🔍 Listicle Platform - Diagnostic Check"
echo "========================================"
echo ""

echo "1. Checking Docker Containers:"
docker-compose ps
echo ""

echo "2. Testing Backend Health:"
curl -s http://localhost:5001/health || echo "❌ Backend not reachable"
echo ""
echo ""

echo "3. Testing Database Connection:"
docker-compose exec -T backend node -e "
const { Pool } = require('pg');
const pool = new Pool({
  host: 'postgres',
  port: 5432,
  database: 'listicle_db',
  user: 'postgres',
  password: 'postgres'
});
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.log('❌ Database error:', err.message);
    process.exit(1);
  }
  console.log('✅ Database connected:', res.rows[0].now);
  pool.end();
});
" 2>/dev/null || echo "❌ Could not test database"
echo ""

echo "4. Checking Backend Logs (last 20 lines):"
docker-compose logs --tail=20 backend
echo ""

echo "5. Frontend API URL Configuration:"
docker-compose exec -T frontend sh -c 'echo $NEXT_PUBLIC_API_URL' || echo "Could not check"
echo ""

echo "========================================"
echo "Diagnostic check complete!"
