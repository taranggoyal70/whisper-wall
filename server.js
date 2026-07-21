const express = require('express');
const { createServer } = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { moderateMessage } = require('./moderation');

// Restrict cross-origin access to an explicit allowlist instead of "*".
// Set ALLOWED_ORIGINS (comma-separated) in production; localhost is the default.
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const app = express();
app.use(cors({ origin: ALLOWED_ORIGINS, methods: ["GET", "POST"] }));

// Baseline HTTP security headers (no extra dependency).
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  next();
});

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: ALLOWED_ORIGINS,
    methods: ["GET", "POST"]
  },
  maxHttpBufferSize: 1e5 // 100 KB cap per event — anti-abuse
});

// Store sessions: { sessionId: { messages: [], users: Set() } }
const sessions = new Map();

// Per-connection anti-spam: at most RATE_MAX messages per RATE_WINDOW ms.
const RATE_MAX = 5;
const RATE_WINDOW = 10000;
const rateBuckets = new Map(); // socket.id -> number[] (recent send timestamps)

function allowSend(socketId) {
  const now = Date.now();
  const recent = (rateBuckets.get(socketId) || []).filter((t) => now - t < RATE_WINDOW);
  if (recent.length >= RATE_MAX) {
    rateBuckets.set(socketId, recent);
    return false;
  }
  recent.push(now);
  rateBuckets.set(socketId, recent);
  return true;
}

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('joinSession', ({ sessionId, role }) => {
    socket.join(sessionId);
    
    if (!sessions.has(sessionId)) {
      sessions.set(sessionId, { messages: [], users: new Set() });
    }
    
    const session = sessions.get(sessionId);
    session.users.add(socket.id);
    
    // Send user count
    io.to(sessionId).emit('userCount', session.users.size);
    
    // Send existing messages to new user
    socket.emit('existingMessages', session.messages);
    
    console.log(`User ${socket.id} joined session ${sessionId} as ${role}`);
  });

  socket.on('sendMessage', ({ sessionId, message }) => {
    const session = sessions.get(sessionId);
    if (!session) return;

    if (!allowSend(socket.id)) {
      socket.emit('messageRejected', { reason: "You're sending messages too fast. Slow down a moment." });
      return;
    }

    const moderation = moderateMessage(message);
    if (!moderation.ok) {
      socket.emit('messageRejected', { reason: moderation.reason });
      return;
    }

    const messageData = {
      id: Date.now() + Math.random(),
      text: moderation.text,
      timestamp: Date.now(),
      x: Math.random() * 80 + 10, // 10-90%
      y: Math.random() * 80 + 10,
      reactions: 0
    };
    
    session.messages.push(messageData);
    
    // Broadcast to all in session
    io.to(sessionId).emit('newMessage', messageData);
    
    // Auto-delete after 60 seconds
    setTimeout(() => {
      const index = session.messages.findIndex(m => m.id === messageData.id);
      if (index > -1) {
        session.messages.splice(index, 1);
        io.to(sessionId).emit('deleteMessage', messageData.id);
      }
    }, 60000);
  });

  socket.on('reactMessage', ({ sessionId, messageId }) => {
    const session = sessions.get(sessionId);
    if (!session) return;
    
    const message = session.messages.find(m => m.id === messageId);
    if (message) {
      message.reactions++;
      io.to(sessionId).emit('messageReaction', { messageId, reactions: message.reactions });
    }
  });

  socket.on('disconnect', () => {
    rateBuckets.delete(socket.id);
    // Remove user from all sessions
    sessions.forEach((session, sessionId) => {
      if (session.users.has(socket.id)) {
        session.users.delete(socket.id);
        io.to(sessionId).emit('userCount', session.users.size);
      }
    });
    console.log('User disconnected:', socket.id);
  });
});

const PORT = 3003;
httpServer.listen(PORT, () => {
  console.log(`✅ WebSocket server running on port ${PORT}`);
});
