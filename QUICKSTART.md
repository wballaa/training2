# Quick Start Guide - Your First Deployment

This guide will help you deploy your listicle platform in the easiest way possible. Perfect if you've never deployed before!

## 🎯 What You'll Need

1. **A computer** with internet access
2. **15 minutes** of your time
3. **A credit card** for platform sign-ups (most have free tiers)

No prior deployment experience needed!

---

## 🚀 Fastest Way: Railway + Vercel (Free Tier)

This is the easiest option with minimal setup. Both platforms have generous free tiers.

### Step 1: Deploy Backend + Database (Railway)

**Time: 5 minutes**

1. **Sign up for Railway**
   - Go to [railway.app](https://railway.app)
   - Click "Login" → "Login with GitHub"
   - Authorize Railway

2. **Create a New Project**
   - Click "New Project"
   - Select "Provision PostgreSQL"
   - Wait 30 seconds for database to be created

3. **Add Your Code**
   - Click "New Service" in the same project
   - Select "GitHub Repo"
   - Connect and authorize your repository
   - Select your repository from the list

4. **Configure Backend**
   - Click on the new service (your app name)
   - Go to "Settings" tab
   - Under "Service", set:
     - **Root Directory**: `backend`
     - **Start Command**: `npm run build && npm start`

5. **Set Environment Variables**
   - Click "Variables" tab
   - Click "Raw Editor" button
   - Copy and paste this (Railway will auto-fill database variables):
   ```
   NODE_ENV=production
   PORT=5000
   DB_HOST=${{Postgres.PGHOST}}
   DB_PORT=${{Postgres.PGPORT}}
   DB_NAME=${{Postgres.PGDATABASE}}
   DB_USER=${{Postgres.PGUSER}}
   DB_PASSWORD=${{Postgres.PGPASSWORD}}
   JWT_SECRET=REPLACE_WITH_RANDOM_STRING_32_CHARACTERS_OR_MORE
   JWT_EXPIRE=7d
   CORS_ORIGIN=https://your-app.vercel.app
   ```

   - Replace `JWT_SECRET` with a random string (visit [passwordsgenerator.net](https://passwordsgenerator.net/) to generate one)
   - Replace `CORS_ORIGIN` - we'll update this after Vercel deployment

6. **Generate Public URL**
   - Go to "Settings" tab
   - Scroll to "Networking"
   - Click "Generate Domain"
   - **Copy this URL** (looks like: `https://your-app.up.railway.app`)

7. **Initialize Database**
   - Open terminal on your computer
   - Install PostgreSQL client if needed:
     ```bash
     # macOS
     brew install postgresql

     # Ubuntu/Debian
     sudo apt-get install postgresql-client
     ```

   - Get database connection string:
     - In Railway, click on PostgreSQL service
     - Go to "Connect" tab
     - Copy "Postgres Connection URL"

   - Run database schema:
     ```bash
     # Replace <connection-url> with your Railway database URL
     psql "<connection-url>" < database/schema.sql
     ```

✅ **Backend is deployed!** Your API is live at the Railway URL.

---

### Step 2: Deploy Frontend (Vercel)

**Time: 3 minutes**

1. **Sign up for Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "Sign Up" → "Continue with GitHub"
   - Authorize Vercel

2. **Import Your Project**
   - Click "Add New..." → "Project"
   - Find and import your repository
   - Vercel will auto-detect Next.js

3. **Configure Build Settings**
   - **Root Directory**: `frontend`
   - **Framework Preset**: Next.js (should be auto-detected)
   - **Build Command**: `npm run build` (default, leave as-is)
   - **Output Directory**: `.next` (default, leave as-is)

4. **Add Environment Variable**
   - Click "Environment Variables"
   - Add:
     - **Name**: `NEXT_PUBLIC_API_URL`
     - **Value**: `https://your-railway-backend-url.up.railway.app/api`
     - (Use the Railway backend URL from Step 1)

5. **Deploy!**
   - Click "Deploy"
   - Wait 2-3 minutes for build
   - You'll get a URL like: `https://your-app.vercel.app`

✅ **Frontend is deployed!** Your website is live!

---

### Step 3: Final Configuration

**Time: 2 minutes**

1. **Update Backend CORS**
   - Go back to Railway
   - Click on your backend service
   - Go to "Variables" tab
   - Update `CORS_ORIGIN` to your Vercel URL
   - Example: `https://your-app.vercel.app`
   - Save (backend will auto-redeploy in ~1 minute)

2. **Test Your Site**
   - Visit your Vercel URL
   - Click "Sign Up"
   - Create a test account
   - Create your first list!

🎉 **Congratulations!** Your listicle platform is live!

---

## 📱 Your Deployed URLs

Write these down:

- **Frontend (Public Site)**: https://your-app.vercel.app
- **Backend API**: https://your-app.up.railway.app
- **Database**: Managed by Railway

---

## 💰 Costs

- **Vercel**: Free (up to 100GB bandwidth/month)
- **Railway**: $5 free credit/month, then ~$5-10/month
- **Total**: Likely $0-5/month for a small site

---

## 🔄 Updating Your Site

When you make code changes:

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Your changes"
   git push
   ```

2. **Both Railway and Vercel auto-deploy!**
   - No manual steps needed
   - Changes go live in ~2-3 minutes

---

## 🆘 Troubleshooting

### "Cannot connect to API"
- Check CORS_ORIGIN in Railway matches your Vercel URL exactly
- Make sure both URLs use `https://` (not `http://`)

### "Database connection failed"
- Verify you ran the schema.sql file
- Check database variables are set in Railway

### "502 Bad Gateway"
- Backend might be starting up - wait 1 minute
- Check Railway logs: Click service → "Deployments" tab → Click latest deployment

### Frontend shows 404
- Make sure Root Directory is set to `frontend` in Vercel
- Try re-deploying: Vercel dashboard → Your project → "Deployments" → Three dots → "Redeploy"

---

## 📚 Next Steps

- Read [DEPLOYMENT.md](./DEPLOYMENT.md) for advanced options
- Set up a custom domain
- Configure automatic backups
- Add monitoring

---

## 🎓 What You Learned

- ✅ Deployed a PostgreSQL database
- ✅ Deployed a Node.js backend API
- ✅ Deployed a Next.js frontend
- ✅ Connected all services together
- ✅ Configured environment variables
- ✅ Set up automatic deployments

You're now a deployment pro! 🚀

---

## 💬 Need Help?

- Check the [full deployment guide](./DEPLOYMENT.md)
- Review Railway logs for backend issues
- Review Vercel logs for frontend issues
- Make sure all environment variables are set correctly

**Most common issue**: Wrong URLs in environment variables. Double-check them!
