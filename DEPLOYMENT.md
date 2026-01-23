# Deployment Guide - Listicle Platform

This guide will walk you through deploying your listicle platform. We'll cover two approaches:
1. **Quick Deploy** - Using platforms with free tiers (Vercel + Railway)
2. **VPS Deploy** - Self-hosting on a virtual private server with Docker

## Option 1: Quick Deploy (Recommended for Beginners)

This approach splits your application across specialized platforms. It's the easiest and has generous free tiers.

### Architecture
- **Frontend**: Vercel (free tier available)
- **Backend + Database**: Railway (free tier: $5 credit/month)

### Step 1: Deploy Database and Backend to Railway

#### 1.1 Create Railway Account
1. Go to [railway.app](https://railway.app)
2. Click "Login" and sign up with GitHub
3. Authorize Railway to access your GitHub account

#### 1.2 Create New Project
1. Click "New Project"
2. Select "Provision PostgreSQL"
3. Railway will create a PostgreSQL database instance

#### 1.3 Get Database Connection Details
1. Click on the PostgreSQL service
2. Go to "Variables" tab
3. Copy these values (you'll need them):
   - `PGHOST`
   - `PGPORT`
   - `PGDATABASE`
   - `PGUSER`
   - `PGPASSWORD`

#### 1.4 Initialize Database Schema
1. Install PostgreSQL client on your machine if not already:
   ```bash
   # macOS
   brew install postgresql

   # Ubuntu/Debian
   sudo apt-get install postgresql-client

   # Windows
   # Download from: https://www.postgresql.org/download/windows/
   ```

2. Connect to Railway database and run schema:
   ```bash
   # Replace with your Railway database details
   PGPASSWORD=your_password psql -h your_host -p your_port -U your_user -d your_database < database/schema.sql
   ```

#### 1.5 Deploy Backend to Railway
1. In Railway project, click "New Service"
2. Select "GitHub Repo"
3. Connect your repository
4. Select your repository from the list
5. Railway will detect it's a Node.js app

6. Configure the backend service:
   - Click on the service
   - Go to "Settings" tab
   - Set "Root Directory" to `backend`
   - Set "Start Command" to: `npm run build && npm start`

7. Add environment variables:
   - Go to "Variables" tab
   - Click "Raw Editor"
   - Paste the following (replace with your values):
   ```
   NODE_ENV=production
   PORT=5000
   DB_HOST=${{Postgres.PGHOST}}
   DB_PORT=${{Postgres.PGPORT}}
   DB_NAME=${{Postgres.PGDATABASE}}
   DB_USER=${{Postgres.PGUSER}}
   DB_PASSWORD=${{Postgres.PGPASSWORD}}
   JWT_SECRET=your-random-secure-secret-here-change-this
   JWT_EXPIRE=7d
   CORS_ORIGIN=https://your-vercel-domain.vercel.app
   ```

   Note: You'll update `CORS_ORIGIN` later with your Vercel URL

8. Generate domain:
   - Go to "Settings" tab
   - Click "Generate Domain" under "Networking"
   - Copy this URL (e.g., `https://your-app.up.railway.app`)

### Step 2: Deploy Frontend to Vercel

#### 2.1 Create Vercel Account
1. Go to [vercel.com](https://vercel.com)
2. Click "Sign Up" and use GitHub
3. Authorize Vercel

#### 2.2 Import Project
1. Click "Add New..." → "Project"
2. Import your GitHub repository
3. Vercel will detect it's a Next.js app

#### 2.3 Configure Build Settings
1. Set "Root Directory" to `frontend`
2. Framework Preset should auto-detect "Next.js"
3. Keep default build settings

#### 2.4 Add Environment Variables
1. Click "Environment Variables"
2. Add:
   - Key: `NEXT_PUBLIC_API_URL`
   - Value: `https://your-backend-railway-url.up.railway.app/api`
   - (Use the Railway backend URL from Step 1.5)

#### 2.5 Deploy
1. Click "Deploy"
2. Wait 2-3 minutes for build to complete
3. You'll get a URL like: `https://your-app.vercel.app`

#### 2.6 Update Backend CORS
1. Go back to Railway
2. Update the `CORS_ORIGIN` variable to your Vercel URL
3. Backend will automatically redeploy

### Step 3: Test Your Deployment
1. Visit your Vercel URL
2. Try registering a new account
3. Create a test list
4. Verify voting and comments work

---

## Option 2: VPS Deployment (Docker)

This approach deploys everything to a single server using Docker. Good for learning and full control.

### Prerequisites
- A VPS (Virtual Private Server) from:
  - DigitalOcean ($6/month droplet)
  - Linode ($5/month)
  - Vultr ($6/month)
  - AWS Lightsail ($5/month)

### Step 1: Set Up VPS

#### 1.1 Create VPS
1. Sign up at your chosen provider
2. Create a new server/droplet:
   - **OS**: Ubuntu 22.04 LTS
   - **Size**: 2GB RAM minimum
   - **Location**: Closest to your users

3. Set up SSH key (recommended) or use password
4. Note your server's IP address

#### 1.2 Connect to Server
```bash
# Replace with your server IP
ssh root@your_server_ip
```

#### 1.3 Initial Server Setup
```bash
# Update system
apt update && apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Install Docker Compose
apt install docker-compose -y

# Create non-root user (recommended)
adduser deploy
usermod -aG sudo deploy
usermod -aG docker deploy

# Switch to deploy user
su - deploy
```

### Step 2: Deploy Application

#### 2.1 Clone Repository
```bash
# Clone your repo
git clone https://github.com/your-username/your-repo.git
cd your-repo

# Checkout your branch
git checkout claude/listicle-website-platform-8VnlE
```

#### 2.2 Configure Environment Variables

Create backend .env:
```bash
cp backend/.env.example backend/.env
nano backend/.env
```

Update with production values:
```env
NODE_ENV=production
PORT=5000
DB_HOST=postgres
DB_PORT=5432
DB_NAME=listicle_db
DB_USER=postgres
DB_PASSWORD=change-this-strong-password
JWT_SECRET=generate-long-random-string-here
JWT_EXPIRE=7d
CORS_ORIGIN=http://your_server_ip:3000
```

Create frontend .env:
```bash
cp frontend/.env.local.example frontend/.env.local
nano frontend/.env.local
```

```env
NEXT_PUBLIC_API_URL=http://your_server_ip:5000/api
```

#### 2.3 Update Docker Compose for Production

Create production docker-compose file:
```bash
nano docker-compose.prod.yml
```

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    restart: always
    environment:
      POSTGRES_DB: listicle_db
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: ${DB_PASSWORD:-change-this-strong-password}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./database/schema.sql:/docker-entrypoint-initdb.d/schema.sql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    restart: always
    ports:
      - "5000:5000"
    environment:
      NODE_ENV: production
      PORT: 5000
      DB_HOST: postgres
      DB_PORT: 5432
      DB_NAME: listicle_db
      DB_USER: postgres
      DB_PASSWORD: ${DB_PASSWORD:-change-this-strong-password}
      JWT_SECRET: ${JWT_SECRET}
      JWT_EXPIRE: 7d
      CORS_ORIGIN: ${CORS_ORIGIN}
    depends_on:
      postgres:
        condition: service_healthy

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    restart: always
    ports:
      - "3000:3000"
    environment:
      NEXT_PUBLIC_API_URL: ${NEXT_PUBLIC_API_URL}
    depends_on:
      - backend

volumes:
  postgres_data:
```

#### 2.4 Start Services
```bash
# Build and start all services
docker-compose -f docker-compose.prod.yml up -d

# Check logs
docker-compose -f docker-compose.prod.yml logs -f

# Check status
docker-compose -f docker-compose.prod.yml ps
```

### Step 3: Set Up Domain and HTTPS (Optional but Recommended)

#### 3.1 Configure Domain
1. Buy a domain (Namecheap, Google Domains, etc.)
2. Add DNS A records pointing to your server IP:
   - `@` → your_server_ip
   - `www` → your_server_ip

#### 3.2 Install Nginx and SSL
```bash
# Install Nginx
sudo apt install nginx -y

# Install Certbot for SSL
sudo apt install certbot python3-certbot-nginx -y

# Create Nginx config
sudo nano /etc/nginx/sites-available/listicle
```

Add this configuration:
```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;

    # Frontend
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable site and get SSL:
```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/listicle /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# Get SSL certificate
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# Auto-renewal is set up automatically
```

#### 3.3 Update Environment Variables
Update your .env files to use your domain:
```bash
# Backend .env
CORS_ORIGIN=https://your-domain.com

# Frontend .env.local
NEXT_PUBLIC_API_URL=https://your-domain.com/api
```

Restart services:
```bash
docker-compose -f docker-compose.prod.yml down
docker-compose -f docker-compose.prod.yml up -d
```

### Step 4: Maintenance Commands

```bash
# View logs
docker-compose -f docker-compose.prod.yml logs -f

# Restart services
docker-compose -f docker-compose.prod.yml restart

# Update application
git pull
docker-compose -f docker-compose.prod.yml up -d --build

# Backup database
docker-compose -f docker-compose.prod.yml exec postgres pg_dump -U postgres listicle_db > backup.sql

# Restore database
docker-compose -f docker-compose.prod.yml exec -T postgres psql -U postgres listicle_db < backup.sql
```

---

## Option 3: Alternative Platforms

### Render (All-in-One)
- Deploy web services (frontend/backend) and PostgreSQL
- Free tier available (with limitations)
- Easy setup similar to Railway

### Heroku
- Classic PaaS platform
- No longer has free tier
- Good for teams

### Fly.io
- Edge computing platform
- Free tier available
- Good performance worldwide

---

## Security Checklist

Before going live, ensure:

- [ ] Change all default passwords
- [ ] Generate strong JWT_SECRET (32+ random characters)
- [ ] Enable CORS only for your domain
- [ ] Set up HTTPS/SSL
- [ ] Configure firewall (UFW on Ubuntu)
- [ ] Set up automatic backups for database
- [ ] Monitor logs for errors
- [ ] Set up uptime monitoring (UptimeRobot, Pingdom)
- [ ] Never commit .env files to git

---

## Troubleshooting

### Backend won't connect to database
- Check database is running: `docker-compose ps`
- Verify environment variables are correct
- Check logs: `docker-compose logs backend`

### Frontend can't reach backend
- Verify CORS_ORIGIN matches frontend URL
- Check NEXT_PUBLIC_API_URL is correct
- Ensure backend is accessible

### Database connection timeout
- Database might be starting - wait 30 seconds
- Check database health: `docker-compose ps`

### Port already in use
- Check what's using the port: `sudo lsof -i :5000`
- Stop the service or use different port

---

## Cost Estimates

### Option 1: Quick Deploy (Railway + Vercel)
- **Vercel**: Free (generous limits)
- **Railway**: $5/month credit free, then ~$5-10/month
- **Total**: ~$0-10/month

### Option 2: VPS
- **DigitalOcean/Linode**: $6/month
- **Domain**: ~$10-15/year
- **Total**: ~$6-7/month

---

## Next Steps

After deployment:
1. Create your first user account
2. Test all features thoroughly
3. Set up monitoring
4. Configure automated backups
5. Add analytics (Google Analytics, Plausible)
6. Set up error tracking (Sentry)

Need help? Check the logs first, then review this guide!
