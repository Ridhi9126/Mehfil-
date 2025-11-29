import express from "express";
import cors from "cors";
import fs from "fs";
import { execFile } from "child_process";
import path from "path";

/* ---------------------------------------------------
   CONSTANTS & PATHS
---------------------------------------------------- */
const exePath = path.resolve(
    "C:/Users/acer/Desktop/MEHFIL/cpp-backend/build/mehfil.exe"
);

const AUTH_FILE = "./data/auth.json";

/* ---------------------------------------------------
   Ensure auth.json exists
---------------------------------------------------- */
if (!fs.existsSync("./data")) fs.mkdirSync("./data");
if (!fs.existsSync(AUTH_FILE)) {
    fs.writeFileSync(AUTH_FILE, JSON.stringify({ users: [] }, null, 2));
}

/* ---------------------------------------------------
   LOAD & SAVE AUTH FILE
---------------------------------------------------- */
function loadAuth() {
    try {
        return JSON.parse(fs.readFileSync(AUTH_FILE, "utf8"));
    } catch {
        return { users: [] };
    }
}

function saveAuth(data) {
    fs.writeFileSync(AUTH_FILE, JSON.stringify(data, null, 2));
}

/* ---------------------------------------------------
   HELPERS
---------------------------------------------------- */
function findUser(email) {
    const auth = loadAuth();
    return auth.users.find(u => u.email === email);
}

function updateUser(email, data) {
    const auth = loadAuth();
    const index = auth.users.findIndex(u => u.email === email);
    if (index !== -1) {
        auth.users[index] = { ...auth.users[index], ...data };
        saveAuth(auth);
    }
}

/* ---------------------------------------------------
   INITIALIZE APP
---------------------------------------------------- */
const app = express();
app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());

/* ---------------------------------------------------
   runExe — C++ Wrapper
---------------------------------------------------- */
function runExe(argsArray) {
    return new Promise((resolve) => {
        execFile(
            exePath,
            argsArray,
            { windowsHide: true },
            (error, stdout) => {
                if (error) return resolve({ error: error.message });
                try {
                    resolve(JSON.parse(stdout));
                } catch {
                    resolve({ raw: stdout });
                }
            }
        );
    });
}

/* ---------------------------------------------------
   AUTH ROUTES
---------------------------------------------------- */

// SIGNUP
app.post("/api/auth/signup", async (req, res) => {
    let { name, email, gender, age, role, interests, password } = req.body;

    let auth = loadAuth();
    if (auth.users.find(u => u.email === email))
        return res.status(400).json({ error: "Email already exists" });

    if (!Array.isArray(interests))
        interests = typeof interests === "string" ? interests.split(",") : [];

    const newUser = {
        email,
        password,
        name,
        gender,
        age,
        role,
        interests,
        stats: { streak: 0, goals: 0, connections: 0 },
        lastLogin: null,
        habits: [],
        goalsList: []
    };

    auth.users.push(newUser);
    saveAuth(auth);

    await runExe(["create_user", name, email, gender, age, role, interests.join(",")]);

    res.json({ user: newUser });
});

// LOGIN
app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;

    const auth = loadAuth();
    const user = auth.users.find(u => u.email === email);

    if (!user) return res.status(400).json({ error: "User not found" });
    if (user.password !== password)
        return res.status(400).json({ error: "Incorrect password" });

    // streak update
    const today = new Date().toISOString().split("T")[0];
    if (user.lastLogin !== today) {
        user.stats.streak = (user.stats.streak || 0) + 1;
        user.lastLogin = today;
        //updateUser(email, user);
    }

    // ⭐ FIX: UPDATE CONNECTION COUNT
    user.stats.connections = user.connections?.length || 0;

    // Save updates
    updateUser(email, user);

    const cppUser = await runExe(["get_user", email]);
    res.json({ user: { ...cppUser, ...user } });
});

/* ---------------------------------------------------
   USER STATS (Dashboard Fix)
---------------------------------------------------- */
app.get("/api/user/stats", (req, res) => {
    const { email } = req.query;
    const user = findUser(email);

    if (!user) return res.status(400).json({ error: "User not found" });

    const activeGoals = user.goalsList.filter(g => !g.completed).length;

    res.json({
        stats: {
            streak: user.stats.streak,
            goals: activeGoals,
            connections: user.stats.connections
        }
    });
});

/* ---------------------------------------------------
   HABITS
---------------------------------------------------- */
app.post("/api/habit/add", (req, res) => {
    const { email, name } = req.body;

    const user = findUser(email);
    if (!user) return res.status(400).json({ error: "User not found" });

    user.habits.push({ name, completedDates: [] });
    updateUser(email, { habits: user.habits });

    res.json({ success: true });
});

app.post("/api/habit/complete", (req, res) => {
    const { email, name } = req.body;
    const today = new Date().toISOString().split("T")[0];

    const user = findUser(email);
    if (!user) return res.status(400).json({ error: "User not found" });

    const habit = user.habits.find(h => h.name === name);
    if (!habit) return res.status(400).json({ error: "Habit not found" });

    if (!habit.completedDates.includes(today))
        habit.completedDates.push(today);

    updateUser(email, { habits: user.habits });

    res.json({ success: true });
});

app.get("/api/habit/list/:email", (req, res) => {
    const user = findUser(req.params.email);
    if (!user) return res.status(400).json({ error: "User not found" });
    res.json({ habits: user.habits });
});

/* ---------------------------------------------------
   GOALS
---------------------------------------------------- */
app.post("/api/goal/add", (req, res) => {
    const { email, title } = req.body;
    const user = findUser(email);

    if (!user) return res.status(400).json({ error: "User not found" });

    user.goalsList.push({ title, completed: false });
    updateUser(email, { goalsList: user.goalsList });

    res.json({ goals: user.goalsList });
});

app.post("/api/goal/complete", (req, res) => {
    const { email, title } = req.body;
    const user = findUser(email);

    if (!user) return res.status(400).json({ error: "User not found" });

    const goal = user.goalsList.find(g => g.title === title);
    if (goal) goal.completed = true;

    updateUser(email, { goalsList: user.goalsList });
    res.json({ goals: user.goalsList });
});

app.get("/api/goal/list/:email", (req, res) => {
    const user = findUser(req.params.email);
    res.json({ goals: user.goalsList });
});

/* ---------------------------------------------------
   MOOD
---------------------------------------------------- */
app.post("/api/mood/add", async (req, res) => {
    const { email, date, score, notes } = req.body;

    const out = await runExe(["add_mood", date, `${score}`, notes]);
    res.json(out);
});

app.get("/api/mood/average/:days", async (req, res) => {
    const out = await runExe(["average_mood", req.params.days]);
    res.json(out);
});

/* ---------------------------------------------------
   AFFIRMATION + ACHIEVEMENTS
---------------------------------------------------- */
app.get("/api/affirmation", async (req, res) => {
    res.json({ affirmation: "You are becoming better each day." });
});

app.get("/api/achievements", (req, res) => {
    res.json({
        badges: [
            "7-Day Streak",
            "New Habit Starter",
            "Goal Achiever"
        ]
    });
});
/* ---------------------------------------------------
   SMART CONNECTION SUGGESTIONS (based on interests)
---------------------------------------------------- */
app.get("/api/suggestions", (req, res) => {
    const email = req.query.email;
    const auth = loadAuth();

    const currentUser = auth.users.find(u => u.email === email);
    if (!currentUser) return res.json({ suggestions: [] });

    const userInterests = currentUser.interests || [];
    const connected = currentUser.connections || [];

    const others = auth.users.filter(u =>
        u.email !== email && !connected.includes(u.email)
    );

    const matched = others
        .map(u => ({
            name: u.name,
            email: u.email,
            interests: u.interests,
            score: u.interests.filter(i => userInterests.includes(i)).length
        }))
        .filter(u => u.score > 0)
        .sort((a, b) => b.score - a.score);

    res.json({ suggestions: matched });
});

/* ---------------------------------------------------
   GET CONNECTION LIST
---------------------------------------------------- */
app.get("/api/connections", (req, res) => {
    const email = req.query.email;
    const auth = loadAuth();

    const user = auth.users.find(u => u.email === email);
    if (!user) return res.json({ connections: [] });

    const list = user.connections?.map(cEmail => {
        const u = auth.users.find(x => x.email === cEmail);
        return !u ? null : { name: u.name, email: u.email };
    }).filter(Boolean);

    res.json({ connections: list });
});


/* ---------------------------------------------------
   GET USER CONNECTIONS
---------------------------------------------------- */
app.get("/api/connections", (req, res) => {
    const email = req.query.email;

    const auth = loadAuth();
    const user = auth.users.find(u => u.email === email);

    if (!user) {
        return res.status(400).json({ error: "User not found" });
    }

    if (!user.connections) user.connections = [];

    const connections = auth.users
        .filter(u => user.connections.includes(u.email))
        .map(u => ({
            name: u.name,
            email: u.email
        }));

    return res.json({ connections });
});


/* ---------------------------------------------------
   CONNECT / FOLLOW (FINAL WORKING ROUTE)
---------------------------------------------------- */
app.post("/api/connect", (req, res) => {
    console.log("📥 CONNECT REQUEST BODY:", req.body);

    const { userEmail, targetEmail } = req.body;

    if (!userEmail || !targetEmail)
        return res.status(400).json({ error: "Missing emails" });

    const auth = loadAuth();
    const user = auth.users.find(u => u.email === userEmail);
    const target = auth.users.find(u => u.email === targetEmail);

    console.log("🔍 FOUND USER:", user);
    console.log("🔍 FOUND TARGET:", target);

    if (!user) return res.status(400).json({ error: "User not found: " + userEmail });
    if (!target) return res.status(400).json({ error: "Target not found: " + targetEmail });

    if (!user.connections) user.connections = [];
    if (!target.connections) target.connections = [];

    if (!user.connections.includes(targetEmail))
        user.connections.push(targetEmail);

    if (!target.connections.includes(userEmail))
        target.connections.push(userEmail);

    saveAuth(auth);

    console.log("✅ UPDATED connections:", user.connections);

    return res.json({ success: true, message: "Connected successfully!" });
});


/* ---------------------------------------------------
   CHAT ROUTES
---------------------------------------------------- */
app.get("/api/chat/conversations", (req, res) => {
    res.json({
        conversations: [
            { id: "1", name: "Priya Sharma", lastMessage: "How was meditation?", unread: 0 },
            { id: "2", name: "Rahul Kumar", lastMessage: "Walk tomorrow?", unread: 2 },
            { id: "3", name: "Anita Patel", lastMessage: "Loved your book!", unread: 0 }
        ]
    });
});

app.get("/api/chat/messages/:id", (req, res) => {
    res.json({
        messages: [
            { sender: "Priya", text: "Hey!", time: "10:00 AM" },
            { sender: "You", text: "Hi!", time: "10:01 AM" }
        ]
    });
});

app.post("/api/chat/messages/:id", (req, res) => {
    const { text } = req.body;
    res.json({
        message: {
            sender: "You",
            text,
            time: new Date().toLocaleTimeString()
        }
    });
});

/* ---------------------------------------------------
   CHAT (Fix Chat Page Blank)
---------------------------------------------------- */
app.get("/api/chat/conversations", (req, res) => {
    res.json({
        conversations: [
            { id: "1", name: "Priya Sharma", lastMessage: "How was meditation?", unread: 0 },
            { id: "2", name: "Rahul Kumar", lastMessage: "Walk tomorrow?", unread: 2 },
            { id: "3", name: "Anita Patel", lastMessage: "Loved your book!", unread: 0 }
        ]
    });
});

app.get("/api/chat/messages/:id", (req, res) => {
    res.json({
        messages: [
            { sender: "Priya", text: "Hey!", time: "10:00 AM" },
            { sender: "You", text: "Hi!", time: "10:01 AM" }
        ]
    });
});

app.post("/api/chat/messages/:id", (req, res) => {
    const { text } = req.body;
    res.json({
        message: {
            sender: "You",
            text,
            time: new Date().toLocaleTimeString()
        }
    });
});

/* ---------------------------------------------------
   GET USER CONNECTION LIST
---------------------------------------------------- */
app.get("/api/connections", (req, res) => {
    const email = req.query.email;
    const auth = loadAuth();

    const user = auth.users.find(u => u.email === email);
    if (!user) {
        return res.status(400).json({ error: "User not found" });
    }

    if (!user.connections || user.connections.length === 0) {
        return res.json({ connections: [] });
    }

    // Return full details of each connected user
    const result = auth.users
        .filter(u => user.connections.includes(u.email))
        .map(u => ({
            name: u.name,
            email: u.email,
            gender: u.gender,
            role: u.role
        }));

    res.json({ connections: result });
});



/* ---------------------------------------------------
   START SERVER
---------------------------------------------------- */
app.listen(5000, () => {
    console.log("🚀 Backend running on http://localhost:5000");
});
