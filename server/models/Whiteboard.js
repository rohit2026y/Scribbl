const mongoose = require('mongoose');

const WhiteboardSchema = new mongoose.Schema({
    roomId: { type: String, required: true, unique: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    elements: { type: mongoose.Schema.Types.Mixed, default: {} }, // Stores drawing elements (Fabric JSON)
    messages: [
        {
            sender: { type: String }, // Name of sender
            text: { type: String },
            timestamp: { type: Date, default: Date.now },
        },
    ],
}, { timestamps: true });

module.exports = mongoose.model('Whiteboard', WhiteboardSchema);
