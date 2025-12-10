const express = require('express');
const router = express.Router();
const Whiteboard = require('../models/Whiteboard');
const { v4: uuidv4 } = require('uuid');

// Create a new room
router.post('/create', async (req, res) => {
    try {
        const { userId } = req.body; // Optional: associate with user
        const roomId = uuidv4();
        const newRoom = new Whiteboard({
            roomId,
            owner: userId || null,
        });
        await newRoom.save();
        res.json(newRoom);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

// Get room data by ID
router.get('/:roomId', async (req, res) => {
    try {
        const room = await Whiteboard.findOne({ roomId: req.params.roomId });
        if (!room) return res.status(404).json({ msg: 'Room not found' });
        res.json(room);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

// Save room data (called periodically or on leave)
// Note: In real-time apps, we might save via socket, but a REST endpoint is good for backup
router.put('/:roomId', async (req, res) => {
    try {
        const { elements } = req.body;
        const room = await Whiteboard.findOneAndUpdate(
            { roomId: req.params.roomId },
            { $set: { elements } },
            { new: true }
        );
        res.json(room);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

// Get all rooms for a user
router.get('/user/:userId', async (req, res) => {
    try {
        const rooms = await Whiteboard.find({ owner: req.params.userId }).sort({ createdAt: -1 });
        res.json(rooms);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

module.exports = router;
