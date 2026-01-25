# ThesisFlow System Architecture

Comprehensive technical architecture documentation for ThesisFlow.

## Table of Contents

- [System Overview](#system-overview)
- [Architecture Diagram](#architecture-diagram)
- [Technology Stack](#technology-stack)
- [Backend Architecture](#backend-architecture)
- [Frontend Architecture](#frontend-architecture)
- [Database Design](#database-design)
- [API Architecture](#api-architecture)
- [Real-time Communication](#real-time-communication)
- [File Storage](#file-storage)
- [Authentication & Authorization](#authentication--authorization)
- [Security Architecture](#security-architecture)
- [Deployment Architecture](#deployment-architecture)

---

## System Overview

ThesisFlow is a full-stack MERN application designed with a three-tier architecture:

1. **Presentation Layer** (Frontend) - React-based UI
2. **Application Layer** (Backend) - Express.js API server
3. **Data Layer** - MongoDB database & Cloudinary storage

### Design Principles

- **Separation of Concerns**: Clear separation between UI, business logic, and data
- **RESTful API**: Standard HTTP methods and resource-based routing
- **Stateless Backend**: JWT-based authentication, no session storage
- **Real-time Capabilities**: Socket.io for instant updates
- **Scalability**: Horizontal scaling support
- **Security First**: Authentication, authorization, and data protection

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                          │
├─────────────────────────────────────────────────────────────┤
│  React Frontend (Vite)                                       │
│  ├── Pages (Dashboard, Profile, Groups, etc.)               │
│  ├── Components (Cards, Forms, Modals)                      │
│  ├── Context (AuthContext)                                   │
│  ├── Utils (API Client, Helpers)                            │
│  └── Socket.io Client (Real-time)                           │
└──────────────┬──────────────────────────────────────────────┘
               │ HTTPS/WebSocket
               │
┌──────────────▼──────────────────────────────────────────────┐
│                    APPLICATION LAYER                         │
├─────────────────────────────────────────────────────────────┤
│  Express.js Backend (Node.js v20)                           │
│  ├── Routes (API Endpoints)                                 │
│  ├── Controllers (Business Logic)                           │
│  ├── Middleware (Auth, Validation, Error Handling)          │
│  ├── Models (Mongoose Schemas)                              │
│  ├── Utils (Helpers, Formatters)                            │
│  └── Socket.io Server (Real-time Events)                    │
└──────────────┬──────────────────────────────────────────────┘
               │
        ┌──────┴────────┐
        │               │
┌───────▼─────┐  ┌──────▼────────┐
│   MongoDB   │  │   Cloudinary  │
│   Atlas     │  │   CDN         │
│  (Database) │  │  (Storage)    │
└─────────────┘  └───────────────┘
```

---

## Technology Stack

### Backend

| Component | Technology | Version | Purpose |
|-----------|-----------|---------|---------|
| Runtime | Node.js | v20 | JavaScript runtime |
| Framework | Express.js | v5 | Web framework |
| Database | MongoDB | Latest | NoSQL database |
| ODM | Mongoose | v8 | MongoDB object modeling |
| Authentication | JWT | v9 | Token-based auth |
| Real-time | Socket.io | v4 | WebSocket communication |
| File Upload | Multer | v2 | Multipart form handling |
| File Storage | Cloudinary | v2 | Cloud storage & CDN |
| PDF Generation | PDFKit | v0.17 | Certificate generation |
| QR Codes | QRCode | v1.5 | Certificate verification |
| Password Hash | bcryptjs | v3 | Password encryption |
| Environment | dotenv | v17 | Environment variables |
| CORS | cors | v2.8 | Cross-origin support |
| UUID | uuid | v9 | Unique ID generation |

### Frontend

| Component | Technology | Version | Purpose |
|-----------|-----------|---------|---------|
| Framework | React | v19 | UI library |
| Build Tool | Vite | v6 | Build tooling |
| Routing | React Router | v7 | Client-side routing |
| HTTP Client | Axios | v1 | API requests |
| Real-time | Socket.io-client | v4 | WebSocket client |
| Styling | Tailwind CSS | v4 | Utility-first CSS |
| Icons | React Icons | v5 | Icon library |
| State | Context API | Built-in | Global state |

### Development Tools

- **nodemon** - Auto-restart backend
- **Git** - Version control
- **ESLint** - Code linting
- **Prettier** - Code formatting

---

## Backend Architecture

### Layered Architecture

```
Routes Layer (API Endpoints)
      ↓
Middleware Layer (Auth, Validation)
      ↓
Controller Layer (Business Logic)
      ↓
Model Layer (Data Access)
      ↓
Database Layer (MongoDB)
```

### Directory Structure

```
backend/
├── config/
│   └── cloudinary.js          # Cloudinary configuration
├── controllers/
│   ├── authController.js      # Authentication logic
│   ├── profileController.js   # Profile management
│   ├── thesisGroupController.js
│   ├── documentController.js
│   ├── chatController.js
│   └── ... (13 controllers)
├── middleware/
│   ├── authMiddleware.js      # JWT verification
│   └── coordinatorMiddleware.js
├── models/
│   ├── User.js                # User schema
│   ├── ThesisGroup.js
│   ├── Document.js
│   └── ... (14 models)
├── routes/
│   ├── authRoutes.js          # Authentication routes
│   ├── profileRoutes.js
│   ├── thesisGroupRoutes.js
│   └── ... (13 route files)
├── utils/
│   └── helpers.js             # Utility functions
├── scripts/
│   └── assign-coordinator-to-groups.js
├── server.js                   # Entry point
└── package.json
```

### Controller Pattern

```javascript
// Example: thesisGroupController.js
const ThesisGroup = require('../models/ThesisGroup');

// Get all groups
exports.getAllGroups = async (req, res) => {
  try {
    const { search, category, status } = req.query;
    
    // Build query
    let query = {};
    if (search) {
      query.$text = { $search: search };
    }
    if (category) query.category = category;
    if (status) query.status = status;
    
    // Execute query
    const groups = await ThesisGroup.find(query)
      .populate('supervisor', 'name email')
      .populate('members.user', 'name email')
      .sort({ createdAt: -1 });
    
    res.json(groups);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
```

### Middleware Chain

```javascript
// Route with middleware
router.get('/groups', 
  authMiddleware,           // Verify JWT token
  thesisGroupController.getAllGroups
);

router.post('/coordinator/verify', 
  authMiddleware,           // Verify JWT token
  coordinatorMiddleware,    // Check coordinator role
  verificationController.approveVerification
);
```

---

## Frontend Architecture

### Component Hierarchy

```
App.jsx
├── Layout.jsx (Common Layout)
│   ├── Header/Navbar
│   ├── Sidebar (Role-based)
│   └── Footer
├── Pages/
│   ├── Dashboard.jsx
│   │   ├── StatCard.jsx
│   │   ├── ActivityFeed.jsx
│   │   └── QuickActions.jsx
│   ├── Profile.jsx
│   │   ├── ProfileHeader.jsx
│   │   └── ProfileForm.jsx
│   ├── Groups.jsx
│   │   ├── GroupCard.jsx
│   │   ├── GroupModal.jsx
│   │   └── MemberList.jsx
│   └── ... (other pages)
└── Context/
    └── AuthContext.jsx (Global Auth State)
```

### State Management

Using React Context API for global state:

```javascript
// AuthContext.jsx
import React, { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetchCurrentUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = (token, userData) => {
    localStorage.setItem('token', token);
    setToken(token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
```

### API Client

```javascript
// utils/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor - Add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor - Handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

---

## Database Design

### Database Schema Overview

ThesisFlow uses 14 MongoDB collections:

1. **users** - All user accounts
2. **wishlists** - Supervisor wishlist entries
3. **thesisgroups** - Student thesis groups
4. **thesisrequests** - All types of requests
5. **documents** - Uploaded documents
6. **meetings** - Scheduled meetings
7. **messages** - Chat messages
8. **taskboards** - Kanban task boards
9. **notifications** - User notifications
10. **announcements** - System announcements
11. **verificationrequests** - Account verification
12. **thesisprocedures** - Process guidelines
13. **thesisrepositories** - Completed theses
14. **defencepanels** - Defence schedules
15. **certificates** - Digital certificates

### Key Relationships

```
User (1) ──── (many) ThesisGroups (as supervisor)
User (1) ──── (many) ThesisGroups (as member)
User (1) ──── (many) Wishlists
User (1) ──── (many) ThesisRequests
ThesisGroup (1) ──── (many) Documents
ThesisGroup (1) ──── (1) TaskBoard
ThesisGroup (1) ──── (many) Messages
ThesisGroup (1) ──── (1) DefencePanel
ThesisGroup (1) ──── (many) Certificates
User (1) ──── (many) Notifications
```

### Index Strategy

```javascript
// User indexes
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ role: 1, isVerified: 1 });
userSchema.index({ department: 1, availability: 1 });

// ThesisGroup indexes
thesisGroupSchema.index({ topic: 'text', name: 'text' }); // Full-text search
thesisGroupSchema.index({ supervisor: 1, status: 1 });
thesisGroupSchema.index({ semester: 1, category: 1 });

// Message indexes
messageSchema.index({ sender: 1, receiver: 1, createdAt: -1 });
messageSchema.index({ group: 1, createdAt: -1 });

// Notification indexes
notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });
```

### Data Validation

Using Mongoose schema validation:

```javascript
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
  },
  role: {
    type: String,
    enum: {
      values: ['student', 'supervisor', 'coordinator'],
      message: '{VALUE} is not a valid role'
    },
    required: true
  }
});
```

---

## API Architecture

### RESTful Design

All API endpoints follow REST principles:

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/groups` | Get all groups (with filters) |
| GET | `/api/groups/:id` | Get specific group |
| POST | `/api/groups` | Create new group |
| PUT | `/api/groups/:id` | Update group |
| DELETE | `/api/groups/:id` | Delete group |

### Request/Response Format

**Request:**
```http
POST /api/groups
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6...
Content-Type: application/json

{
  "name": "AI Research Group",
  "topic": "Deep Learning",
  "semester": "Fall 2026",
  "category": "cse"
}
```

**Response:**
```json
{
  "_id": "65a1b2c3d4e5f6g7h8i9j0k",
  "name": "AI Research Group",
  "topic": "Deep Learning",
  "semester": "Fall 2026",
  "category": "cse",
  "status": "forming",
  "members": [],
  "createdAt": "2026-01-25T10:30:00.000Z",
  "updatedAt": "2026-01-25T10:30:00.000Z"
}
```

### Error Handling

Consistent error response format:

```json
{
  "error": "Validation failed",
  "message": "Group name is required",
  "statusCode": 400
}
```

### Pagination

```http
GET /api/groups?page=2&limit=20
```

```json
{
  "groups": [...],
  "pagination": {
    "currentPage": 2,
    "totalPages": 5,
    "totalItems": 100,
    "itemsPerPage": 20
  }
}
```

---

## Real-time Communication

### Socket.io Architecture

```javascript
// Server-side: server.js
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL,
    methods: ['GET', 'POST']
  }
});

// Connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  // Join personal room
  socket.on('join_user_room', (userId) => {
    socket.join(`user_${userId}`);
  });
  
  // Join group room
  socket.on('join_group_room', (groupId) => {
    socket.join(`group_${groupId}`);
  });
  
  // Handle disconnect
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// Emit to specific user
io.to(`user_${userId}`).emit('new_notification', notification);

// Emit to group
io.to(`group_${groupId}`).emit('new_message', message);
```

### Event Types

| Event | Direction | Purpose |
|-------|-----------|---------|
| `join_user_room` | Client → Server | Join personal notification room |
| `join_group_room` | Client → Server | Join group chat room |
| `typing` | Client → Server | Send typing indicator |
| `new_message` | Server → Client | New chat message |
| `new_notification` | Server → Client | New notification |
| `user_typing` | Server → Client | Show typing indicator |

### Client Implementation

```javascript
// Frontend: utils/socket.js
import io from 'socket.io-client';

const socket = io(import.meta.env.VITE_API_URL);

export const joinUserRoom = (userId) => {
  socket.emit('join_user_room', userId);
};

export const listenForMessages = (callback) => {
  socket.on('new_message', callback);
};

export const sendTyping = (receiverId, isTyping) => {
  socket.emit('typing', { receiverId, isTyping });
};

export default socket;
```

---

## File Storage

### Cloudinary Integration

```javascript
// config/cloudinary.js
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Storage for documents
const documentStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'thesisflow/documents',
    resource_type: 'auto',
    allowed_formats: ['pdf', 'doc', 'docx']
  }
});

const uploadDocument = multer({ 
  storage: documentStorage,
  limits: { fileSize: 50 * 1024 * 1024 } // 50 MB
});

module.exports = { cloudinary, uploadDocument };
```

### File Types & Limits

| Type | Folder | Max Size | Formats |
|------|--------|----------|---------|
| Profile Pictures | `thesisflow/profiles` | 5 MB | JPG, PNG |
| Documents | `thesisflow/documents` | 50 MB | PDF, DOC, DOCX |
| Thesis Files | `thesisflow/repository` | 100 MB | PDF |
| ID Cards | `thesisflow/verifications` | 10 MB | JPG, PNG |
| Certificates | `thesisflow/certificates` | 5 MB | PDF |

---

## Authentication & Authorization

### JWT Token Flow

```
1. User Login
   ↓
2. Verify Credentials
   ↓
3. Generate JWT Token
   ↓
4. Return Token to Client
   ↓
5. Client Stores Token (localStorage)
   ↓
6. Client Sends Token in Headers
   ↓
7. Server Verifies Token
   ↓
8. Grant/Deny Access
```

### Token Structure

```javascript
// Token payload
{
  userId: '65a1b2c3d4e5f6g7h8i9j0k',
  role: 'student',
  email: 'user@example.com',
  iat: 1706186400,
  exp: 1706790400
}
```

### Auth Middleware

```javascript
// middleware/authMiddleware.js
const jwt = require('jsonwebtoken');

const authMiddleware = async (req, res, next) => {
  try {
    // Get token from header
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Fetch user
    const user = await User.findById(decoded.userId);
    
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }
    
    // Attach user to request
    req.user = user;
    req.userId = user._id;
    
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};
```

### Role-Based Access Control

```javascript
// middleware/coordinatorMiddleware.js
const coordinatorMiddleware = (req, res, next) => {
  if (req.user.role !== 'coordinator') {
    return res.status(403).json({ 
      error: 'Access denied. Coordinator role required.' 
    });
  }
  next();
};

// Usage
router.post('/verify', 
  authMiddleware, 
  coordinatorMiddleware, 
  verificationController.approve
);
```

---

## Security Architecture

### Security Layers

1. **Network Security**
   - HTTPS/TLS encryption
   - CORS configuration
   - Rate limiting

2. **Authentication Security**
   - JWT tokens
   - Password hashing (bcrypt)
   - Token expiration

3. **Authorization Security**
   - Role-based access control
   - Route protection
   - Resource ownership validation

4. **Data Security**
   - Input validation
   - SQL injection prevention (MongoDB)
   - XSS protection
   - File upload validation

5. **API Security**
   - API rate limiting
   - Request size limits
   - Authentication required

### Security Best Practices

```javascript
// Password hashing
const salt = await bcrypt.genSalt(10);
const hashedPassword = await bcrypt.hash(password, salt);

// Input sanitization
const sanitizedInput = input.trim().toLowerCase();

// Secure headers (helmet.js)
app.use(helmet());

// Rate limiting
const rateLimit = require('express-rate-limit');
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// File upload validation
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type'), false);
  }
};
```

---

## Deployment Architecture

### Production Architecture

```
                    [Users]
                       ↓
                [Load Balancer]
                       ↓
            ┌──────────┴──────────┐
            ↓                     ↓
    [Frontend Server]     [Backend Server]
    (Vercel/Netlify)     (Railway/Render)
            ↓                     ↓
            └──────────┬──────────┘
                       ↓
            ┌──────────┴──────────┐
            ↓                     ↓
    [MongoDB Atlas]        [Cloudinary]
    (Database)            (File Storage)
```

### Scaling Strategy

**Horizontal Scaling:**
- Multiple backend instances
- Load balancer distribution
- Stateless design (JWT)
- Socket.io adapter for multi-instance

**Vertical Scaling:**
- Upgrade server resources
- Database tier upgrade
- Cloudinary plan upgrade

### Monitoring

- **Application Monitoring**: PM2, New Relic
- **Error Tracking**: Sentry
- **Performance**: Lighthouse, Web Vitals
- **Uptime**: UptimeRobot, Pingdom
- **Logs**: Logtail, Papertrail

---

## Performance Optimization

### Backend Optimization

- Database query optimization
- Proper indexing
- Pagination
- Caching (Redis - future)
- Compression middleware
- Cloudinary CDN

### Frontend Optimization

- Code splitting
- Lazy loading
- Image optimization
- Bundle size reduction
- Service worker (PWA - future)

---

## Future Architecture Enhancements

1. **Microservices**: Split into separate services
2. **Caching Layer**: Redis for session/data caching
3. **Message Queue**: RabbitMQ/Bull for async tasks
4. **GraphQL**: Alternative to REST API
5. **Elasticsearch**: Advanced search capabilities
6. **Kubernetes**: Container orchestration
7. **CI/CD Pipeline**: Automated testing and deployment

---

**Last Updated**: January 2026  
**Version**: 1.0.0

For technical questions, contact the development team.
