const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const profileRoutes = require('./routes/profileRoutes');
const wishlistRoutes = require('./routes/wishlistRoutes');
const thesisGroupRoutes = require('./routes/thesisGroupRoutes');
const thesisRequestRoutes = require('./routes/thesisRequestRoutes');
const documentRoutes = require('./routes/documentRoutes');
const meetingRoutes = require('./routes/meetingRoutes');
const chatRoutes = require('./routes/chatRoutes');
const taskBoardRoutes = require('./routes/taskBoardRoutes');
// Part 4 routes
const announcementRoutes = require('./routes/announcementRoutes');
const verificationRoutes = require('./routes/verificationRoutes');
const thesisProcedureRoutes = require('./routes/thesisProcedureRoutes');
const thesisRepositoryRoutes = require('./routes/thesisRepositoryRoutes');
const defencePanelRoutes = require('./routes/defencePanelRoutes');
const certificateRoutes = require('./routes/certificateRoutes');
const coordinatorRoutes = require('./routes/coordinatorRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

const app = express();
const server = http.createServer(app);

// Socket.io setup
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

// Middleware
app.use(cors());
app.use(express.json());

// Make io accessible in routes
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/groups', thesisGroupRoutes);
app.use('/api/requests', thesisRequestRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/meetings', meetingRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/taskboard', taskBoardRoutes);
// Part 4 routes
app.use('/api/announcements', announcementRoutes);
app.use('/api/verification', verificationRoutes);
app.use('/api/procedures', thesisProcedureRoutes);
app.use('/api/repository', thesisRepositoryRoutes);
app.use('/api/defence', defencePanelRoutes);
app.use('/api/certificates', certificateRoutes);
app.use('/api/coordinator', coordinatorRoutes);
app.use('/api/notifications', notificationRoutes);

// Test route
app.get('/', (req, res) => {
  res.json({ message: 'ThesisFlow API is running - Enhanced with Notifications' });
});

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Join user's personal room
  socket.on('join_user_room', (userId) => {
    socket.join(`user_${userId}`);
    console.log(`User ${userId} joined their room`);
  });

  // Join group room
  socket.on('join_group_room', (groupId) => {
    socket.join(`group_${groupId}`);
    console.log(`User joined group room: ${groupId}`);
  });

  // Leave group room
  socket.on('leave_group_room', (groupId) => {
    socket.leave(`group_${groupId}`);
    console.log(`User left group room: ${groupId}`);
  });

  // Typing indicator for private chat
  socket.on('typing', (data) => {
    socket.to(`user_${data.receiverId}`).emit('user_typing', {
      senderId: data.senderId,
      isTyping: data.isTyping,
    });
  });

  // Typing indicator for group chat
  socket.on('group_typing', (data) => {
    socket.to(`group_${data.groupId}`).emit('user_typing_group', {
      senderId: data.senderId,
      userName: data.userName,
      isTyping: data.isTyping,
    });
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

// MongoDB Connection
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('MongoDB connected successfully');
    const PORT = process.env.PORT || 5000;
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log('Socket.io enabled for real-time chat');
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
  });