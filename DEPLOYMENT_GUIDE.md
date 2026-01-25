# ThesisFlow Deployment Guide

Complete guide for deploying ThesisFlow to production environments.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Environment Setup](#environment-setup)
- [Database Setup](#database-setup)
- [Backend Deployment](#backend-deployment)
- [Frontend Deployment](#frontend-deployment)
- [Post-Deployment](#post-deployment)
- [Platform-Specific Guides](#platform-specific-guides)
- [Monitoring & Maintenance](#monitoring--maintenance)

---

## Prerequisites

Before deploying, ensure you have:

- Node.js v20 or higher
- MongoDB Atlas account (or other cloud MongoDB)
- Cloudinary account
- Git repository (GitHub, GitLab, etc.)
- Domain name (optional but recommended)
- SSL certificate (automatically provided by most platforms)

---

## Environment Setup

### Backend Environment Variables

Create a `.env` file in the `backend` directory with the following:

```env
# MongoDB Connection
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/thesisflow?retryWrites=true&w=majority

# Server Configuration
PORT=5000
NODE_ENV=production

# JWT Secret (Use a strong, random string)
JWT_SECRET=your_super_secret_jwt_key_min_32_characters_long

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Frontend URL (Your deployed frontend domain)
FRONTEND_URL=https://your-frontend-domain.com
```

### Frontend Environment Variables

Create a `.env.production` file in the `frontend` directory:

```env
VITE_API_URL=https://your-backend-domain.com
```

---

## Database Setup

### MongoDB Atlas Configuration

1. **Create MongoDB Atlas Account**
   - Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
   - Sign up or log in

2. **Create a Cluster**
   - Click "Build a Cluster"
   - Choose provider (AWS, GCP, Azure)
   - Select region closest to your users
   - Choose cluster tier (M0 free tier for testing)

3. **Database Access**
   - Navigate to "Database Access"
   - Add new database user
   - Create username and strong password
   - Grant "Read and write to any database" role

4. **Network Access**
   - Navigate to "Network Access"
   - Add IP address
   - Allow access from anywhere: `0.0.0.0/0` (for production with proper security)
   - Or whitelist specific IPs

5. **Get Connection String**
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy connection string
   - Replace `<password>` with your database user password
   - Update `MONGODB_URI` in backend `.env`

6. **Create Database**
   - The database `thesisflow` will be created automatically on first connection
   - Or create manually through Atlas UI

### Database Indexes

Run this script after first deployment to create indexes:

```bash
cd backend
node scripts/create-indexes.js
```

---

## Backend Deployment

### Option 1: Railway

1. **Install Railway CLI**
   ```bash
   npm install -g @railway/cli
   ```

2. **Login to Railway**
   ```bash
   railway login
   ```

3. **Deploy Backend**
   ```bash
   cd backend
   railway init
   railway up
   ```

4. **Set Environment Variables**
   - Go to Railway dashboard
   - Open your project
   - Navigate to "Variables" tab
   - Add all environment variables from `.env`

5. **Get Deployment URL**
   - Copy the generated URL from Railway
   - Update `VITE_API_URL` in frontend

### Option 2: Render

1. **Create Render Account**
   - Go to [Render](https://render.com)
   - Sign up with GitHub

2. **Create Web Service**
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Select `backend` directory

3. **Configure Service**
   ```
   Name: thesisflow-backend
   Environment: Node
   Region: Choose closest to users
   Branch: main
   Build Command: npm install
   Start Command: npm start
   ```

4. **Environment Variables**
   - Add all variables from `.env`
   - Click "Add Environment Variable" for each

5. **Deploy**
   - Click "Create Web Service"
   - Wait for deployment to complete

### Option 3: Heroku

1. **Install Heroku CLI**
   ```bash
   npm install -g heroku
   ```

2. **Login to Heroku**
   ```bash
   heroku login
   ```

3. **Create Heroku App**
   ```bash
   cd backend
   heroku create thesisflow-backend
   ```

4. **Set Environment Variables**
   ```bash
   heroku config:set MONGODB_URI="your_mongodb_uri"
   heroku config:set JWT_SECRET="your_jwt_secret"
   heroku config:set CLOUDINARY_CLOUD_NAME="your_cloud_name"
   heroku config:set CLOUDINARY_API_KEY="your_api_key"
   heroku config:set CLOUDINARY_API_SECRET="your_api_secret"
   heroku config:set FRONTEND_URL="https://your-frontend-domain.com"
   heroku config:set NODE_ENV="production"
   ```

5. **Deploy**
   ```bash
   git push heroku main
   ```

### Option 4: AWS EC2

1. **Launch EC2 Instance**
   - Choose Ubuntu Server 20.04 LTS
   - Instance type: t2.micro (free tier) or larger
   - Configure security group to allow ports 80, 443, 22

2. **Connect to Instance**
   ```bash
   ssh -i your-key.pem ubuntu@your-instance-ip
   ```

3. **Install Dependencies**
   ```bash
   # Update system
   sudo apt update && sudo apt upgrade -y
   
   # Install Node.js 20
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt install -y nodejs
   
   # Install PM2
   sudo npm install -g pm2
   
   # Install Nginx
   sudo apt install -y nginx
   ```

4. **Clone Repository**
   ```bash
   cd /var/www
   sudo git clone https://github.com/your-username/thesisflow.git
   sudo chown -R ubuntu:ubuntu thesisflow
   cd thesisflow/backend
   ```

5. **Install Dependencies & Setup**
   ```bash
   npm install --production
   ```

6. **Create Environment File**
   ```bash
   nano .env
   # Paste all environment variables
   ```

7. **Start with PM2**
   ```bash
   pm2 start server.js --name thesisflow-backend
   pm2 save
   pm2 startup
   ```

8. **Configure Nginx**
   ```bash
   sudo nano /etc/nginx/sites-available/thesisflow
   ```
   
   Add:
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       
       location / {
           proxy_pass http://localhost:5000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```
   
   Enable site:
   ```bash
   sudo ln -s /etc/nginx/sites-available/thesisflow /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx
   ```

9. **Setup SSL with Certbot**
   ```bash
   sudo apt install -y certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

---

## Frontend Deployment

### Option 1: Vercel (Recommended)

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy Frontend**
   ```bash
   cd frontend
   vercel --prod
   ```

4. **Configure Environment Variables**
   - Go to Vercel dashboard
   - Select your project
   - Navigate to "Settings" → "Environment Variables"
   - Add `VITE_API_URL` with your backend URL

5. **Redeploy**
   ```bash
   vercel --prod
   ```

### Option 2: Netlify

1. **Build Frontend**
   ```bash
   cd frontend
   npm run build
   ```

2. **Deploy via Netlify CLI**
   ```bash
   npm install -g netlify-cli
   netlify login
   netlify deploy --prod
   ```

3. **Or Deploy via Git**
   - Go to [Netlify](https://netlify.com)
   - Click "New site from Git"
   - Connect repository
   - Configure:
     ```
     Base directory: frontend
     Build command: npm run build
     Publish directory: frontend/dist
     ```

4. **Environment Variables**
   - Go to "Site settings" → "Environment variables"
   - Add `VITE_API_URL`

### Option 3: Cloudflare Pages

1. **Connect Repository**
   - Go to [Cloudflare Pages](https://pages.cloudflare.com)
   - Click "Create a project"
   - Connect GitHub repository

2. **Configure Build**
   ```
   Framework preset: Vite
   Build command: npm run build
   Build output directory: dist
   Root directory: frontend
   ```

3. **Environment Variables**
   - Add `VITE_API_URL`

4. **Deploy**
   - Click "Save and Deploy"

### Option 4: AWS S3 + CloudFront

1. **Build Frontend**
   ```bash
   cd frontend
   npm run build
   ```

2. **Create S3 Bucket**
   - Go to AWS S3
   - Create bucket with unique name
   - Enable static website hosting

3. **Upload Files**
   ```bash
   aws s3 sync dist/ s3://your-bucket-name
   ```

4. **Configure CloudFront**
   - Create CloudFront distribution
   - Point to S3 bucket
   - Configure custom domain
   - Request SSL certificate

---

## Post-Deployment

### 1. Create Coordinator Account

```bash
# SSH into your backend server or use Railway/Render shell
cd backend
node create-coordinator.js
```

### 2. Verify Database Connection

```bash
# Check logs
pm2 logs thesisflow-backend  # If using PM2
heroku logs --tail  # If using Heroku
railway logs  # If using Railway
```

### 3. Test API Endpoints

```bash
curl https://your-backend-domain.com/
# Should return: {"message": "ThesisFlow API is running"}
```

### 4. Test Frontend

- Open your frontend URL
- Try registering a new user
- Test login functionality
- Verify Socket.io connection

### 5. Configure CORS

Ensure `FRONTEND_URL` in backend `.env` matches your deployed frontend domain.

### 6. Setup Monitoring

**Backend Monitoring:**
- Set up logging service (Logtail, Papertrail)
- Configure error tracking (Sentry)
- Set up uptime monitoring (UptimeRobot)

**Database Monitoring:**
- Monitor MongoDB Atlas metrics
- Set up alerts for high usage
- Configure automated backups

---

## Platform-Specific Guides

### Custom Domain Setup

#### Vercel
1. Go to project settings
2. Navigate to "Domains"
3. Add your custom domain
4. Update DNS records as instructed

#### Netlify
1. Go to "Domain settings"
2. Add custom domain
3. Update DNS records

#### Railway
1. Go to project settings
2. Navigate to "Domains"
3. Add custom domain
4. Configure CNAME record

### SSL Certificate

Most platforms (Vercel, Netlify, Railway) provide automatic SSL certificates via Let's Encrypt.

For custom deployments (AWS, EC2), use Certbot:
```bash
sudo certbot --nginx -d your-domain.com
```

---

## Monitoring & Maintenance

### Health Checks

Create a health check endpoint in `backend/server.js`:

```javascript
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});
```

### Logging

Use PM2 logs for monitoring:
```bash
pm2 logs
pm2 monit
```

### Backups

**MongoDB Atlas:**
- Enable automated backups in cluster settings
- Set retention period
- Test restore process

**Cloudinary:**
- Files are automatically backed up by Cloudinary
- Enable media asset backup

### Updates

**Backend Updates:**
```bash
cd backend
git pull origin main
npm install
pm2 restart thesisflow-backend
```

**Frontend Updates:**
```bash
cd frontend
git pull origin main
npm install
npm run build
vercel --prod  # or netlify deploy --prod
```

### Scaling

**Horizontal Scaling:**
- Add more backend instances
- Use load balancer (AWS ALB, Nginx)
- Configure sticky sessions for Socket.io

**Vertical Scaling:**
- Upgrade server resources
- Increase MongoDB Atlas tier
- Optimize queries and indexes

---

## Security Checklist

- ✅ Use strong JWT secret (min 32 characters)
- ✅ Enable HTTPS/SSL
- ✅ Configure CORS properly
- ✅ Use environment variables for secrets
- ✅ Enable MongoDB authentication
- ✅ Set secure headers (helmet.js)
- ✅ Implement rate limiting
- ✅ Regular dependency updates
- ✅ Monitor for vulnerabilities
- ✅ Backup database regularly

---

## Troubleshooting

### Socket.io Connection Issues

1. Ensure WebSocket protocol is allowed
2. Check CORS configuration
3. Verify firewall settings
4. Use polling as fallback

### MongoDB Connection Timeout

1. Check network access whitelist
2. Verify connection string
3. Test with MongoDB Compass
4. Check cluster status

### File Upload Failures

1. Verify Cloudinary credentials
2. Check file size limits
3. Test API keys
4. Monitor Cloudinary quota

### Build Failures

1. Clear npm cache: `npm cache clean --force`
2. Delete `node_modules` and reinstall
3. Check Node.js version compatibility
4. Review build logs

---

## Performance Optimization

### Backend

- Enable compression middleware
- Implement caching (Redis)
- Optimize database queries
- Use CDN for static assets
- Enable gzip compression

### Frontend

- Code splitting
- Lazy loading components
- Image optimization
- Bundle size analysis
- Service worker for PWA

### Database

- Create proper indexes
- Use aggregation pipelines
- Implement pagination
- Archive old data
- Monitor slow queries

---

## Cost Estimation

### Free Tier Setup
- MongoDB Atlas: M0 Free (512 MB)
- Cloudinary: Free (25 GB storage, 25 credits/month)
- Railway: $5/month (500 hours)
- Vercel: Free (100 GB bandwidth)
- **Total**: ~$5/month

### Production Setup
- MongoDB Atlas: M10 ($57/month)
- Cloudinary: $99/month
- Railway/Render: $20/month
- Vercel Pro: $20/month
- **Total**: ~$196/month

---

## Support & Resources

- **Documentation**: See project README.md
- **API Reference**: See API_DOCUMENTATION.md
- **GitHub Issues**: Report bugs and request features
- **Community**: Join discussions

---

**Last Updated**: January 2026  
**Version**: 1.0.0

For deployment support, contact the development team.
