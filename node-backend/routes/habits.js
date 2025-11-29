import express from "express";
import { authenticate } from "../middleware/auth.js";
import { validateHabit } from "../middleware/validation.js";

const router = express.Router();

/**
 * Each user gets a separate C++ habit tracker
 */
const habitTrackers = new Map();

/**
 * Helper to get or create a habit tracker
 */
function getTracker(app, userId) {
    if (!habitTrackers.has(userId)) {
        const tracker = app.locals.mehfil.create_habit_tracker();
        habitTrackers.set(userId, tracker);
    }
    return habitTrackers.get(userId);
}

/**
 * Convert C struct CHabit array into JS objects
 */
function convertHabits(cHabits, count) {
    const result = [];
    for (let i = 0; i < count; i++) {
        const h = cHabits[i];
        result.push({
            name: h.name,
            streak: h.streak,
            totalCompletions: h.total_completions,
            completedToday: h.completed_today,
            lastCompleted: new Date(h.last_completed * 1000).toISOString()
        });
    }
    return result;
}

/* =========================================================
   GET: List habits
   ========================================================= */
router.get("/", authenticate, (req, res) => {
    try {
        const mehfil = req.app.locals.mehfil;
        const { userId } = req.user;

        const tracker = habitTrackers.get(userId);
        if (!tracker) {
            return res.json({ habits: [], totalStreak: 0 });
        }

        // Pull list from C++
        let countPtr = { value: 0 };
        const cHabits = mehfil.get_all_habits(tracker, countPtr);

        const habits = convertHabits(cHabits, countPtr.value);
        mehfil.free_habits(cHabits, countPtr.value);

        const totalStreak = mehfil.get_total_streak(tracker);

        res.json({
            habits,
            totalStreak,
            completedToday: habits.filter(h => h.completedToday).length,
            totalHabits: habits.length
        });

    } catch (err) {
        console.error("Get habits error:", err);
        res.status(500).json({ error: "Failed to load habits" });
    }
});


/* =========================================================
   POST: Add new habit
   ========================================================= */
router.post("/", authenticate, validateHabit, (req, res) => {
    try {
        const mehfil = req.app.locals.mehfil;
        const { userId } = req.user;
        const { habitName } = req.body;

        const tracker = getTracker(req.app, userId);

        mehfil.add_habit(tracker, habitName);

        res.json({
            message: "Habit added successfully",
            habit: {
                name: habitName,
                streak: 0,
                totalCompletions: 0,
                completedToday: false,
                lastCompleted: null
            }
        });
    } catch (err) {
        console.error("Add habit error:", err);
        res.status(500).json({ error: "Failed to add habit" });
    }
});


/* =========================================================
   POST: Complete a habit
   ========================================================= */
router.post("/:habitName/complete", authenticate, (req, res) => {
    try {
        const mehfil = req.app.locals.mehfil;
        const { userId } = req.user;
        const { habitName } = req.params;

        const tracker = habitTrackers.get(userId);
        if (!tracker) {
            return res.status(404).json({ error: "No habits found" });
        }

        mehfil.complete_habit(tracker, habitName);
        const totalStreak = mehfil.get_total_streak(tracker);

        res.json({
            message: "Habit completed successfully",
            habitName,
            totalStreak
        });
    } catch (err) {
        console.error("Complete habit error:", err);
        res.status(500).json({ error: "Failed to complete habit" });
    }
});


/* =========================================================
   GET: Habit statistics
   ========================================================= */
router.get("/stats", authenticate, (req, res) => {
    try {
        const mehfil = req.app.locals.mehfil;
        const { userId } = req.user;

        const tracker = habitTrackers.get(userId);
        if (!tracker) {
            return res.json({
                totalStreak: 0,
                completedToday: 0,
                totalHabits: 0,
                successRate: 0,
                longestStreak: 0
            });
        }

        let countPtr = { value: 0 };
        const cHabits = mehfil.get_all_habits(tracker, countPtr);
        const habits = convertHabits(cHabits, countPtr.value);
        mehfil.free_habits(cHabits, countPtr.value);

        const totalStreak = mehfil.get_total_streak(tracker);

        const completedToday = habits.filter(h => h.completedToday).length;

        const longestStreak = habits.reduce((max, h) => Math.max(max, h.streak), 0);

        const successRate =
            habits.length > 0 ? Math.round((completedToday / habits.length) * 100) : 0;

        res.json({
            stats: {
                totalStreak,
                completedToday,
                totalHabits: habits.length,
                successRate,
                longestStreak
            }
        });

    } catch (err) {
        console.error("Habit stats error:", err);
        res.status(500).json({ error: "Failed to get habit statistics" });
    }
});


/* =========================================================
   GET: Habit recommendations (mock)
   ========================================================= */
router.get("/recommendations", authenticate, (req, res) => {
    try {
        const recommendations = [
            {
                name: "Evening Journaling",
                successProbability: 0.85,
                reason: "Based on your consistent morning routine",
                benefits: ["Better sleep", "Stress reduction", "Self-reflection"]
            },
            {
                name: "Weekly Planning",
                successProbability: 0.78,
                reason: "Complements your goal-oriented approach",
                benefits: ["More productivity", "Less stress", "Clearer goals"]
            },
            {
                name: "Digital Detox",
                successProbability: 0.65,
                reason: "Balances your screen time",
                benefits: ["Better sleep", "Mental clarity", "Reduced anxiety"]
            }
        ];

        res.json({ recommendations });
    } catch (err) {
        console.error("Habit recommendations error:", err);
        res.status(500).json({ error: "Failed to load recommendations" });
    }
});

export default router;
