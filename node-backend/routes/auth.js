import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { validateSignup, validateLogin } from '../middleware/validation.js';

const router = express.Router();

// In-memory storage for demo
const users = new Map();
const sessions = new Map();

// -----------------------------
// SIGNUP
// -----------------------------
router.post('/signup', validateSignup, (req, res) => {
    try {
        const { name, email, gender, age, role, interests, password } = req.body;

        const mehfil = req.app.locals.mehfil; // <── FETCH C++ ADDON

        if (!mehfil) {
            return res.status(500).json({ error: "C++ addon not loaded" });
        }

        // Check if email exists
        for (const u of users.values()) {
            if (u.email === email) {
                return res.status(409).json({
                    error: "User already exists with this email"
                });
            }
        }

        console.log("🔥 Calling C++ create_user with:", {
            name,
            email,
            gender,
            age,
            role,
            interests,
            count: interests.length
        });


        // ---- Create user using C++ Addon ----
        const userPtr = mehfil.create_user(
            name,
            email,
            gender,
            age,
            role,
            interests,
            interests.length
        );

        if (!userPtr) {
            return res.status(500).json({ error: "Failed to create user in C++" });
        }

        const user = {
            id: uuidv4(),
            name,
            email,
            gender,
            age,
            role,
            interests,
            createdAt: new Date().toISOString(),
            cppPointer: userPtr
        };

        users.set(user.id, user);

        // Create session token
        const sessionToken = uuidv4();
        sessions.set(sessionToken, { userId: user.id, createdAt: new Date() });

        res.status(201).json({
            message: 'User created successfully',
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            },
            token: sessionToken
        });

    } catch (err) {
        console.error("Signup error:", err);
        res.status(500).json({ error: "Failed to create user" });
    }
});

// -----------------------------
// LOGIN
// -----------------------------
router.post('/login', validateLogin, (req, res) => {
    try {
        const { email, password } = req.body;

        let foundUser = null;

        for (const user of users.values()) {
            if (user.email === email) {
                foundUser = user;
                break;
            }
        }

        if (!foundUser) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        const sessionToken = uuidv4();
        sessions.set(sessionToken, { userId: foundUser.id, createdAt: new Date() });

        res.json({
            message: "Login successful",
            user: {
                id: foundUser.id,
                name: foundUser.name,
                email: foundUser.email,
                role: foundUser.role
            },
            token: sessionToken
        });

    } catch (err) {
        console.error("Login error:", err);
        res.status(500).json({ error: "Login failed" });
    }
});

// -----------------------------
// LOGOUT
// -----------------------------
router.post('/logout', (req, res) => {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (token && sessions.has(token)) {
        sessions.delete(token);
    }
    res.json({ message: "Logout successful" });
});

// -----------------------------
// FORGOT PASSWORD (simple demo)
// -----------------------------
router.post('/forgot-password', (req, res) => {
    const { email, securityAnswer } = req.body;

    if (securityAnswer && securityAnswer.toLowerCase().includes("pet")) {
        return res.json({
            message: "Password reset instructions sent",
            temporaryPassword: "temp123"
        });
    }

    res.status(400).json({ error: "Security answer incorrect" });
});

export default router;
