require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const authRoutes = require('./routes/auth');
const roomRoutes = require('./routes/rooms');
const Whiteboard = require('./models/Whiteboard');

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.log(err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/rooms', roomRoutes);

// Socket.io
const io = new Server(server, {
    cors: {
        origin: '*', // Allow all for dev, restrict in prod
        methods: ['GET', 'POST']
    }
});

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('join-room', (roomId) => {
        socket.join(roomId);
        console.log(`User ${socket.id} joined room ${roomId}`);
    });

    socket.on('draw', (data) => {
        // data: { roomId, x0, y0, x1, y1, color, size, etc. }
        const { roomId } = data;
        socket.to(roomId).emit('draw', data);
    });

    // Unified object update event (handles add, modify, remove)
    socket.on('canvas-change', async (data) => {
        const { roomId, canvasState } = data; // canvasState is the full JSON or delta
        console.log(`[Backend] Received canvas-change for room ${roomId}`);
        // Broadcast to others
        socket.to(roomId).emit('canvas-change', canvasState);

        // Save to DB (Optimized: Save full state for now, simpler)
        try {
            const res = await Whiteboard.updateOne(
                { roomId },
                { $set: { elements: canvasState } }, // elements now stores the whole JSON object or array of objects
                { upsert: true }
            );
            console.log('[Backend] Saved canvas state:', res);
        } catch (e) {
            console.error('[Backend] Error saving canvas state:', e);
        }
    });

    socket.on('chat-message', async (data) => {
        const { roomId, message, sender } = data;
        // Save message to DB (optional, but requested in requirements)
        // For performance, maybe dont await? But for reliability, yes.
        try {
            await Whiteboard.updateOne(
                { roomId },
                { $push: { messages: { sender, text: message } } }
            );
            io.to(roomId).emit('chat-message', { sender, text: message });
        } catch (e) {
            console.error(e);
        }
    });

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
