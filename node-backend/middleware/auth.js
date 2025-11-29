import { v4 as uuidv4 } from "uuid";

// ======================================================
// In-memory session storage
// (Replace with Redis/Mongo in production)
// ======================================================
const sessions = new Map();

/**
 * Authenticate user middleware
 */
export function authenticate(req, res, next) {
    try {
        const token = req.headers.authorization?.replace("Bearer ", "");

        if (!token) {
            return res.status(401).json({ error: "Authentication token required" });
        }

        const session = sessions.get(token);
        if (!session) {
            return res.status(401).json({ error: "Invalid or expired token" });
        }

        const now = Date.now();
        const maxAge = 24 * 60 * 60 * 1000; // 24 hours

        const age = now - session.createdAt.getTime();
        if (age > maxAge) {
            sessions.delete(token);
            return res.status(401).json({ error: "Session expired" });
        }

        // Update last activity timestamp
        session.lastActivity = new Date();

        // Attach session details to request
        req.user = {
            userId: session.userId,
            token,
            userData: session.userData
        };

        next();

    } catch (err) {
        console.error("Authentication error:", err);
        res.status(500).json({ error: "Authentication failed" });
    }
}

/**
 * Create a new session for a user
 */
export function createSession(userId, userData = {}) {
    const token = uuidv4();

    sessions.set(token, {
        userId,
        token,
        userData,
        createdAt: new Date(),
        lastActivity: new Date()
    });

    return token;
}

/**
 * Destroy a session (logout)
 */
export function destroySession(token) {
    return sessions.delete(token);
}

/**
 * Get a session manually
 */
export function getSession(token) {
    return sessions.get(token) || null;
}

/**
 * Cleanup expired sessions every hour
 */
export function cleanupExpiredSessions() {
    const now = Date.now();
    const maxAge = 24 * 60 * 60 * 1000;

    for (const [token, session] of sessions.entries()) {
        const age = now - session.lastActivity.getTime();
        if (age > maxAge) {
            sessions.delete(token);
        }
    }
}

// Run cleanup every hour
setInterval(cleanupExpiredSessions, 60 * 60 * 1000);
