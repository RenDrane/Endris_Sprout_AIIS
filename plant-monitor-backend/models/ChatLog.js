// Stores AI assistant conversation history per user
const mongoose = require('mongoose');

const ChatLogSchema = new mongoose.Schema({
    // Clerk user ID — each user has their own chat history
    userId: {
        type: String,
        required: true,
    },

    // 'user' = message from human, 'assistant' = response from AI
    role: {
        type: String,
        enum: ['user', 'assistant'],
        required: true,
    },

    // The actual message text
    content: {
        type: String,
        required: true,
    },

    // Plant context — helps AI give relevant answers
    plantType: {
        type: String,
        default: 'unknown',
    },

    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('ChatLog', ChatLogSchema);