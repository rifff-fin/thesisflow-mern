# ThesisFlow - Complete Setup Guide

## Prerequisites

Before you begin, ensure you have the following installed:
- Node.js v20 or higher
- MongoDB (local installation or MongoDB Atlas account)
- npm package manager
- Git

## Technology Stack

### Backend
- **Runtime**: Node.js v20
- **Framework**: Express.js v5
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (jsonwebtoken)
- **File Storage**: Cloudinary
- **Real-time**: Socket.io
- **PDF Generation**: PDFKit
- **Password Hashing**: bcryptjs

### Frontend
- **Framework**: React with Vite
- **Routing**: React Router v7 (declarative mode)
- **State**: React Context API
- **HTTP Client**: Axios
- **Real-time**: Socket.io-client
- **Styling**: Vanilla CSS
- **Icons**: React Icons

## Installation Steps

### 1. Clone the Repository

```bash
git clone <repository-url>
cd ThesisFlow
```

### 2. Backend Setup

#### Install Dependencies

```bash
cd backend
npm install
```

#### Configure Environment Variables

Create a `.env` file in the `backend` directory:

```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/thesisflow
# Or for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/thesisflow

# Server Configuration
PORT=5000
NODE_ENV=development

# JWT Secret
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173
```

#### Start Backend Server

```bash
# Development mode (with auto-restart)
npm run dev

# Production mode
npm start
```

The backend server will run on `http://localhost:5000`

### 3. Frontend Setup

Open a new terminal window:

#### Install Dependencies

```bash
cd frontend
npm install
```

#### Configure Environment Variables

Create a `.env` file in the `frontend` directory:

```env
VITE_API_URL=http://localhost:5000
```

#### Start Frontend Development Server

```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

### 4. Database Setup

#### Option A: Local MongoDB

1. Install MongoDB locally
2. Start MongoDB service:
   ```bash
   # Windows
   net start MongoDB
   
   # macOS/Linux
   sudo systemctl start mongod
   ```

#### Option B: MongoDB Atlas (Cloud)

1. Create account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster
3. Get connection string and update `MONGODB_URI` in `.env`
4. Whitelist your IP address in Atlas

### 5. Cloudinary Setup

1. Create account at [Cloudinary](https://cloudinary.com/)
2. Get your credentials from dashboard
3. Update Cloudinary variables in backend `.env`

### 6. Create Coordinator Account

Run the script to create the first coordinator account:

```bash
cd backend
node create-coordinator.js
```

Follow the prompts to create your coordinator account.

## Running the Application

### Development Mode

1. **Terminal 1 - Backend:**
   ```bash
   cd backend
   npm run dev
   ```

2. **Terminal 2 - Frontend:**
   ```bash
   cd frontend
   npm run dev
   ```

3. Open browser and navigate to `http://localhost:5173`

### Production Build

#### Build Frontend

```bash
cd frontend
npm run build
```

The built files will be in `frontend/dist`

#### Production Deployment

See `DEPLOYMENT_GUIDE.md` for detailed production deployment instructions.

## Default Ports

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **MongoDB**: mongodb://localhost:27017

## Troubleshooting

### Port Already in Use

```bash
# Windows - Kill process on port
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:5000 | xargs kill -9
```

### MongoDB Connection Issues

- Verify MongoDB is running
- Check connection string in `.env`
- Ensure IP is whitelisted (MongoDB Atlas)

### Cloudinary Upload Issues

- Verify credentials in `.env`
- Check Cloudinary dashboard for quota limits
- Ensure file size is within limits

### Dependencies Installation Errors

```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Testing the Application

### Test User Credentials

After creating coordinator, you can:

1. **Register Students/Supervisors**: Use the registration page
2. **Verify Users**: Login as coordinator and verify accounts
3. **Test Features**: Follow the user workflows

### API Testing

Use tools like Postman or Thunder Client to test API endpoints.
See `API_TESTING_GUIDE.md` for detailed API documentation.

## Next Steps

1. **Configure Email**: Set up email service for notifications (optional)
2. **Customize**: Update branding, colors, and styling
3. **Security**: Change all default secrets in production
4. **Backup**: Set up automated database backups

## Additional Resources

- **Complete System Overview**: See `COMPLETE_SYSTEM_OVERVIEW.md`
- **Feature Testing**: See `FEATURE_TESTING_GUIDE.md`
- **Deployment Guide**: See `DEPLOYMENT_GUIDE.md`
- **API Documentation**: See `API_TESTING_GUIDE.md`

## Support

For issues and questions:
1. Check troubleshooting section above
2. Review documentation files
3. Check GitHub issues
4. Contact development team

---

**Version**: 1.0.0  
**Last Updated**: January 2026