import express from "express";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

// -----------------------------------------------------
// In-memory chat storage (replace with DB in production)
// -----------------------------------------------------
const userChats = new Map();

function getChatHistory(userId) {
    if (!userChats.has(userId)) {
        userChats.set(userId, []);
    }
    return userChats.get(userId);
}

// -----------------------------------------------------
// POST: Send Message
// -----------------------------------------------------
router.post("/send", authenticate, (req, res) => {
    try {
        const { userId } = req.user;
        const { message } = req.body;

        if (!message || message.trim().length === 0) {
            return res.status(400).json({ error: "Message cannot be empty" });
        }

        const history = getChatHistory(userId);

        const userMsg = {
            id: Date.now().toString(),
            sender: "user",
            message: message.trim(),
            timestamp: new Date().toISOString(),
        };

        history.push(userMsg);

        // -------------------------------
        // Simple AI reply (placeholder)
        // Later you can replace this with:
        // - C++ addon
        // - Python model
        // - OpenAI API
        // -------------------------------
        const botMsg = {
            id: (Date.now() + 1).toString(),
            sender: "bot",
            message: generateBotReply(message),
            timestamp: new Date().toISOString(),
        };

        history.push(botMsg);

        res.json({
            success: true,
            messages: [userMsg, botMsg],
        });
    } catch (err) {
        console.error("Chat send error:", err);
        res.status(500).json({ error: "Failed to send message" });
    }
});

// -----------------------------------------------------
// GET: Chat history
// -----------------------------------------------------
router.get("/history", authenticate, (req, res) => {
    try {
        const { userId } = req.user;
        const history = getChatHistory(userId);

        res.json({
            messages: history,
            count: history.length,
        });
    } catch (err) {
        console.error("Chat history error:", err);
        res.status(500).json({ error: "Failed to fetch chat history" });
    }
});

// -----------------------------------------------------
// DELETE: Clear chat history
// -----------------------------------------------------
router.delete("/clear", authenticate, (req, res) => {
    try {
        const { userId } = req.user;

        userChats.set(userId, []);

        res.json({ message: "Chat history cleared" });
    } catch (err) {
        console.error("Clear chat history error:", err);
        res.status(500).json({ error: "Failed to clear chat history" });
    }
});

// -----------------------------------------------------
// Simple bot reply generator (placeholder)
// -----------------------------------------------------
function generateBotReply(userMessage) {
    const m = userMessage.toLowerCase();

    if (m.includes("hello") || m.includes("hi")) {
        return "Hello! How can I help you today? 😊";
    }

    if (m.includes("sad")) {
        return "I'm sorry you're feeling sad. Want to talk about what's bothering you? 💛";
    }

    if (m.includes("happy")) {
        return "That's wonderful! What made you feel happy today? 🌟";
    }

    if (m.includes("stress")) {
        return "Stress can be tough. Try taking a few deep breaths. I'm here to talk. ✨";
    }

    // Default fallback
    return "I understand. Tell me more about it 💬";
}

export default router;
