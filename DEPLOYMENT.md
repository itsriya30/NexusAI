# 🚀 NexusAI Deployment Guide

This guide covers deploying NexusAI to various platforms for production use.

## 🏗️ Architecture Overview

```
Frontend (React) → Backend (Node.js) → Database (MongoDB)
     ↓                    ↓                  ↓
   Vercel              Railway           MongoDB Atlas
   Netlify             Heroku            Self-hosted
```

## 📋 Pre-Deployment Checklist

- [ ] API keys configured
- [ ] MongoDB database setup
- [ ] Environment variables ready
- [ ] Code tested locally
- [ ] Build process verified

## 🌐 Frontend Deployment

### **Option 1: Vercel (Recommended)**

1. **Install Vercel CLI**
```bash
npm i -g vercel
```

2. **Build and Deploy**
```bash
cd nexusai
npm run build
vercel --prod
```

3. **Environment Variables**
Set in Vercel dashboard:
- `REACT_APP_API_URL=https://your-backend-url.com`

### **Option 2: Netlify**

1. **Build Project**
```bash
cd nexusai
npm run build
```

2. **Deploy via Netlify CLI**
```bash
npm i -g netlify-cli
netlify deploy --prod --dir=build
```

3. **Environment Variables**
Set in Netlify dashboard:
- `REACT_APP_API_URL=https://your-backend-url.com`

### **Option 3: GitHub Pages**

1. **Install gh-pages**
```bash
cd nexusai
npm install --save-dev gh-pages
```

2. **Add to package.json**
```json
{
  "homepage": "https://yourusername.github.io/NexusAI",
  "scripts": {
    "predeploy": "npm run build",
    "deploy": "gh-pages -d build"
  }
}
```

3. **Deploy**
```bash
npm run deploy
```

## 🖥️ Backend Deployment

### **Option 1: Railway (Recommended)**

1. **Connect GitHub Repository**
   - Go to [Railway](https://railway.app)
   - Connect your GitHub account
   - Select NexusAI repository

2. **Configure Environment Variables**
```env
GEMINI_API_KEY=your_key
GROQ_API_KEY=your_key
MONGODB_URI=your_mongodb_uri
PORT=5000
NODE_ENV=production
DEMO_MODE=false
```

3. **Deploy**
   - Railway auto-deploys on git push
   - Monitor logs in Railway dashboard

### **Option 2: Heroku**

1. **Install Heroku CLI**
```bash
# Install from https://devcenter.heroku.com/articles/heroku-cli
```

2. **Create Heroku App**
```bash
cd backend
heroku create nexusai-backend
```

3. **Set Environment Variables**
```bash
heroku config:set GEMINI_API_KEY=your_key
heroku config:set GROQ_API_KEY=your_key
heroku config:set MONGODB_URI=your_mongodb_uri
heroku config:set NODE_ENV=production
```

4. **Deploy**
```bash
git add .
git commit -m "Deploy to Heroku"
git push heroku main
```

### **Option 3: DigitalOcean App Platform**

1. **Create App**
   - Go to DigitalOcean App Platform
   - Connect GitHub repository
   - Select backend folder

2. **Configure Build**
```yaml
name: nexusai-backend
services:
- name: api
  source_dir: /backend
  github:
    repo: yourusername/NexusAI
    branch: main
  run_command: npm start
  environment_slug: node-js
  instance_count: 1
  instance_size_slug: basic-xxs
  envs:
  - key: GEMINI_API_KEY
    value: your_key
  - key: GROQ_API_KEY
    value: your_key
  - key: MONGODB_URI
    value: your_mongodb_uri
```

## 🗄️ Database Deployment

### **Option 1: MongoDB Atlas (Recommended)**

1. **Create Cluster**
   - Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
   - Create free cluster
   - Choose region close to your backend

2. **Configure Access**
   - Add IP addresses (0.0.0.0/0 for development)
   - Create database user
   - Get connection string

3. **Connection String**
```
mongodb+srv://username:password@cluster.mongodb.net/nexusai?retryWrites=true&w=majority
```

### **Option 2: Self-Hosted MongoDB**

1. **Install MongoDB**
```bash
# Ubuntu/Debian
sudo apt-get install mongodb

# macOS
brew install mongodb-community
```

2. **Configure Security**
```bash
# Enable authentication
sudo nano /etc/mongod.conf
# Add: security.authorization: enabled
```

3. **Create Database User**
```javascript
use nexusai
db.createUser({
  user: "nexusai_user",
  pwd: "secure_password",
  roles: ["readWrite"]
})
```

## 🔧 Environment Configuration

### **Production Environment Variables**

**Backend (.env)**
```env
# AI API Keys
GEMINI_API_KEY=your_production_gemini_key
GROQ_API_KEY=your_production_groq_key

# Database
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/nexusai

# Server
PORT=5000
NODE_ENV=production
DEMO_MODE=false

# Security
JWT_SECRET=your_jwt_secret_here
CORS_ORIGIN=https://your-frontend-domain.com
```

**Frontend (.env.production)**
```env
REACT_APP_API_URL=https://your-backend-domain.com
REACT_APP_ENVIRONMENT=production
```

## 🔒 Security Considerations

### **API Keys**
- Use environment variables, never commit keys
- Rotate keys regularly
- Use different keys for development/production

### **Database Security**
- Enable authentication
- Use strong passwords
- Restrict IP access
- Enable SSL/TLS

### **CORS Configuration**
```javascript
// backend/server.js
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));
```

### **Rate Limiting**
```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use('/api/', limiter);
```

## 📊 Monitoring & Logging

### **Health Checks**
```javascript
// Add to backend/server.js
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});
```

### **Error Logging**
```javascript
// Add error logging middleware
app.use((error, req, res, next) => {
  console.error('Error:', error);
  // Send to logging service (e.g., Sentry)
  res.status(500).json({ error: 'Internal server error' });
});
```

### **Performance Monitoring**
- Use tools like New Relic, DataDog, or Sentry
- Monitor API response times
- Track database query performance
- Set up alerts for errors

## 🚀 CI/CD Pipeline

### **GitHub Actions Example**

Create `.github/workflows/deploy.yml`:
```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '18'
    - name: Install dependencies
      run: |
        cd nexusai
        npm install
    - name: Build
      run: |
        cd nexusai
        npm run build
    - name: Deploy to Vercel
      uses: amondnet/vercel-action@v20
      with:
        vercel-token: ${{ secrets.VERCEL_TOKEN }}
        vercel-org-id: ${{ secrets.ORG_ID }}
        vercel-project-id: ${{ secrets.PROJECT_ID }}
        working-directory: ./nexusai

  deploy-backend:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    - name: Deploy to Railway
      uses: bervProject/railway-deploy@v1.0.0
      with:
        railway_token: ${{ secrets.RAILWAY_TOKEN }}
        service: ${{ secrets.RAILWAY_SERVICE }}
```

## 🧪 Testing Deployment

### **Automated Tests**
```bash
# Test backend endpoints
curl https://your-backend.com/api/health
curl -X POST https://your-backend.com/api/consensus \
  -H "Content-Type: application/json" \
  -d '{"question":"Test question"}'

# Test frontend
curl https://your-frontend.com
```

### **Load Testing**
```bash
# Install artillery
npm install -g artillery

# Create test script
artillery quick --count 10 --num 5 https://your-backend.com/api/health
```

## 🔄 Rollback Strategy

### **Frontend Rollback**
- Vercel: Use dashboard to rollback to previous deployment
- Netlify: Rollback via dashboard or CLI

### **Backend Rollback**
- Railway: Rollback via dashboard
- Heroku: `heroku rollback v123`

### **Database Rollback**
- Keep database migrations reversible
- Backup before major changes
- Test rollback procedures

## 📞 Support

If you encounter deployment issues:
1. Check logs in your deployment platform
2. Verify environment variables
3. Test API endpoints individually
4. Check database connectivity
5. Open an issue on GitHub

## 🎉 Post-Deployment

After successful deployment:
- [ ] Test all features
- [ ] Monitor error rates
- [ ] Set up alerts
- [ ] Update documentation
- [ ] Share with users!

Your NexusAI is now live and ready to solve AI hallucination problems! 🚀