import express from 'express';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Store mood-tracker pointers per user
const moodTrackers = new Map();

// -----------------------------
// ADD MOOD ENTRY
// -----------------------------
router.post('/entry', authenticate, (req, res) => {
    try {
        const mehfil = req.app.locals.mehfil;
        if (!mehfil) {
            return res.status(500).json({ error: 'C++ addon not loaded' });
        }

        const { userId } = req.user;
        const { date, score, notes } = req.body;

        if (score < 1 || score > 10) {
            return res.status(400).json({ error: 'Score must be between 1–10' });
        }

        // Get or create a mood tracker
        let tracker = moodTrackers.get(userId);
        if (!tracker) {
            tracker = mehfil.create_mood_tracker();
            moodTrackers.set(userId, tracker);
        }

        // Use today’s date if not provided
        const finalDate =
            date || new Date().toISOString().split("T")[0];

        mehfil.add_mood_entry(tracker, finalDate, score, notes || "");

        // Compute stats from C++
        const avg7 = mehfil.get_average_mood(tracker, 7);
        const insight = mehfil.get_mood_insight(avg7);

        res.json({
            message: "Mood entry added",
            averageMood: Number(avg7.toFixed(2)),
            insight
        });

    } catch (err) {
        console.error("Mood Entry Error:", err);
        res.status(500).json({ error: "Failed to add mood entry" });
    }
});

// -----------------------------
// GET MOOD STATS
// -----------------------------
router.get('/stats', authenticate, (req, res) => {
    try {
        const mehfil = req.app.locals.mehfil;
        if (!mehfil) {
            return res.status(500).json({ error: 'C++ addon not loaded' });
        }

        const { userId } = req.user;
        const days = parseInt(req.query.days || 7);

        const tracker = moodTrackers.get(userId);
        if (!tracker) {
            return res.json({
                averageMood: 0,
                entriesCount: 0,
                streak: 0,
                insight: "Start tracking your mood to see insights!"
            });
        }

        const avg = mehfil.get_average_mood(tracker, days);
        const moods = mehfil.get_recent_moods(tracker, 30);

        res.json({
            averageMood: Number(avg.toFixed(2)),
            entriesCount: moods.length,
            streak: calculateMoodStreak(moods),
            recentMoods: moods.slice(0, 10),
            insight: mehfil.get_mood_insight(avg)
        });

    } catch (err) {
        console.error("Mood Stats Error:", err);
        res.status(500).json({ error: "Failed to get mood stats" });
    }
});

// -----------------------------
// GET MOOD HISTORY
// -----------------------------
router.get('/history', authenticate, (req, res) => {
    try {
        const mehfil = req.app.locals.mehfil;

        if (!mehfil) {
            return res.status(500).json({ error: 'C++ addon not loaded' });
        }

        const { userId } = req.user;
        const limit = parseInt(req.query.limit || 50);

        const tracker = moodTrackers.get(userId);
        if (!tracker) {
            return res.json({ moods: [] });
        }

        const moods = mehfil.get_recent_moods(tracker, limit);
        res.json({ moods });

    } catch (err) {
        console.error("Mood History Error:", err);
        res.status(500).json({ error: "Failed to get mood history" });
    }
});

// -----------------------------
// HELPER: Calculate streak
// -----------------------------
function calculateMoodStreak(entries) {
    if (!entries || entries.length === 0) return 0;

    let streak = 1;

    for (let i = 1; i < entries.length; i++) {
        const prev = new Date(entries[i - 1].date);
        const curr = new Date(entries[i].date);

        const diffDays =
            (prev - curr) / (1000 * 60 * 60 * 24);

        if (diffDays === 1) streak++;
        else break;
    }

    return streak;
}

export default router;
