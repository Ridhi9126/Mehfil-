import express from "express";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

// Global C++ achievement systems per user
const achievementSystems = new Map();

// Get or create the user's C++ achievement system
function getAchievementSystem(mehfil, userId) {
    if (!achievementSystems.has(userId)) {
        const systemPtr = mehfil.create_achievement_system();
        achievementSystems.set(userId, systemPtr);
    }
    return achievementSystems.get(userId);
}

/**
 * Convert C struct CAchievement[] into JS objects
 */
function convertAchievementStructs(rawArray, count) {
    const achievements = [];

    for (let i = 0; i < count; i++) {
        const item = rawArray[i];
        achievements.push({
            name: item.name,
            description: item.description,
            badgeUrl: item.badge_url,
            unlocked: item.unlocked,
            unlockedAt: item.unlocked_at,
        });
    }

    return achievements;
}

// --------------------------------------------------
// GET ALL ACHIEVEMENTS
// --------------------------------------------------
router.get("/", authenticate, (req, res) => {
    try {
        const mehfil = req.app.locals.mehfil;
        if (!mehfil) {
            return res
                .status(500)
                .json({ error: "C++ Addon not loaded" });
        }

        const { userId } = req.user;

        const system = getAchievementSystem(mehfil, userId);

        // Count achievements defined in C++
        const count = mehfil.get_achievement_count(system);

        // Fetch achievements from C++
        let outCount = { value: 0 };
        const raw = mehfil.check_achievements(system, null, outCount);

        const achievements = convertAchievementStructs(raw, outCount.value);

        // Free C++ memory after conversion
        mehfil.free_achievements(raw, outCount.value);

        res.json({
            achievements,
            total: outCount.value,
        });
    } catch (err) {
        console.error("Achievements list error:", err);
        res.status(500).json({ error: "Failed to load achievements" });
    }
});

// --------------------------------------------------
// GET UNLOCKED ACHIEVEMENTS ONLY
// --------------------------------------------------
router.get("/unlocked", authenticate, (req, res) => {
    try {
        const mehfil = req.app.locals.mehfil;
        if (!mehfil) {
            return res
                .status(500)
                .json({ error: "C++ Addon not loaded" });
        }

        const { userId } = req.user;

        const system = getAchievementSystem(mehfil, userId);

        let outCount = { value: 0 };
        const raw = mehfil.check_achievements(system, null, outCount);

        const achievements = convertAchievementStructs(raw, outCount.value)
            .filter((a) => a.unlocked);

        mehfil.free_achievements(raw, outCount.value);

        res.json({
            unlocked: achievements,
            count: achievements.length,
        });
    } catch (err) {
        console.error("Unlocked achievements error:", err);
        res.status(500).json({ error: "Failed to load unlocked achievements" });
    }
});

// --------------------------------------------------
// MANUALLY CHECK/UPDATE ACHIEVEMENTS (trigger from mood/habits)
// --------------------------------------------------
router.post("/check", authenticate, (req, res) => {
    try {
        const mehfil = req.app.locals.mehfil;
        if (!mehfil) {
            return res
                .status(500)
                .json({ error: "C++ Addon not loaded" });
        }

        const { userId } = req.user;
        const userData = null; // Future: pass CUser* if needed

        const system = getAchievementSystem(mehfil, userId);

        let outCount = { value: 0 };
        const raw = mehfil.check_achievements(system, userData, outCount);

        const unlocked = convertAchievementStructs(raw, outCount.value)
            .filter((a) => a.unlocked);

        mehfil.free_achievements(raw, outCount.value);

        res.json({
            message: "Achievements checked",
            unlocked,
            hasNewUnlocks: unlocked.length > 0,
        });
    } catch (err) {
        console.error("Check achievements error:", err);
        res.status(500).json({ error: "Failed to update achievements" });
    }
});

// --------------------------------------------------
// MOCK LEADERBOARD (kept as your original)
// --------------------------------------------------
router.get("/leaderboard", authenticate, (req, res) => {
    try {
        const leaderboard = [
            {
                rank: 1,
                name: "You",
                points: 150,
                level: 2,
            },
            {
                rank: 2,
                name: "Priya Sharma",
                points: 135,
                level: 2,
            },
            {
                rank: 3,
                name: "Rahul Kumar",
                points: 120,
                level: 2,
            }
        ];

        res.json({ leaderboard });
    } catch (err) {
        console.error("Leaderboard error:", err);
        res.status(500).json({ error: "Failed to load leaderboard" });
    }
});

export default router;
