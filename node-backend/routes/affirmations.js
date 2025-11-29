import express from "express";
import { authenticate } from "../middleware/auth.js";
import { readFile } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// ----------------------------------------------
// Load affirmations & prompts from JSON
// ----------------------------------------------
let affirmationsData = null;
let promptsData = null;

async function loadAffirmationFiles() {
    try {
        const affirmationsPath = path.join(__dirname, "../data/affirmations.json");
        const promptsPath = path.join(__dirname, "../data/prompts.json");

        const [rawAffirmations, rawPrompts] = await Promise.all([
            readFile(affirmationsPath, "utf8"),
            readFile(promptsPath, "utf8"),
        ]);

        affirmationsData = JSON.parse(rawAffirmations);
        promptsData = JSON.parse(rawPrompts);

        console.log("✅ Affirmations & prompts loaded.");
    } catch (e) {
        console.error("❌ Failed loading affirmation files:", e);

        // Fallback defaults
        affirmationsData = {
            affirmations: [
                { id: "default_1", text: "You are capable of amazing things.", category: "empowerment" },
                { id: "default_2", text: "Your potential is limitless.", category: "empowerment" },
                { id: "default_3", text: "Today is a new opportunity.", category: "mindfulness" },
            ],
            categories: {},
        };

        promptsData = {
            prompts: [
                { id: "default_1", text: "What made you smile today?", category: "gratitude" },
                { id: "default_2", text: "What challenge did you overcome?", category: "resilience" },
                { id: "default_3", text: "What are you grateful for today?", category: "gratitude" },
            ],
            categories: {},
        };
    }
}

await loadAffirmationFiles();

// ----------------------------------------------
// Store user preferences
// ----------------------------------------------
const userAffirmationPrefs = new Map();

// Helper to get or create user prefs
function getPrefs(userId) {
    if (!userAffirmationPrefs.has(userId)) {
        userAffirmationPrefs.set(userId, {
            favorites: [],
            categories: [],
            customAffirmations: [],
        });
    }
    return userAffirmationPrefs.get(userId);
}

// ----------------------------------------------
// GET: Daily Affirmation
// ----------------------------------------------
router.get("/daily", authenticate, (req, res) => {
    try {
        if (!affirmationsData) {
            return res.status(500).json({ error: "Affirmations not loaded" });
        }

        const { userId } = req.user;
        const prefs = getPrefs(userId);

        let list = affirmationsData.affirmations;

        // Filter by preferred categories
        if (prefs.categories.length > 0) {
            list = list.filter((a) => prefs.categories.includes(a.category));
        }

        if (list.length === 0) list = affirmationsData.affirmations;

        const affirmation = list[Math.floor(Math.random() * list.length)];

        res.json({
            affirmation: affirmation.text,
            category: affirmation.category,
            tags: affirmation.tags || [],
            timestamp: new Date().toISOString(),
        });
    } catch (err) {
        console.error("Daily affirmation error:", err);
        res.status(500).json({ error: "Failed to fetch daily affirmation" });
    }
});

// ----------------------------------------------
// GET: Journal Prompt
// ----------------------------------------------
router.get("/prompt", authenticate, (req, res) => {
    try {
        if (!promptsData) {
            return res.status(500).json({ error: "Prompts not loaded" });
        }

        const prompt = promptsData.prompts[Math.floor(Math.random() * promptsData.prompts.length)];

        res.json({
            prompt: prompt.text,
            category: prompt.category,
            difficulty: prompt.difficulty,
            tags: prompt.tags || [],
            estimated_time:
                promptsData.difficulty_levels?.[prompt.difficulty]?.estimated_time || "5 minutes",
            timestamp: new Date().toISOString(),
        });
    } catch (err) {
        console.error("Prompt error:", err);
        res.status(500).json({ error: "Failed to fetch journal prompt" });
    }
});

// ----------------------------------------------
// GET: List Affirmations
// ----------------------------------------------
router.get("/list", authenticate, (req, res) => {
    try {
        const { count = 5, category } = req.query;
        let list = affirmationsData.affirmations;

        if (category) {
            list = list.filter((a) => a.category === category);
        }

        const shuffled = [...list].sort(() => 0.5 - Math.random());
        const selected = shuffled.slice(0, count);

        res.json({
            affirmations: selected.map((a) => ({
                text: a.text,
                category: a.category,
                tags: a.tags || [],
            })),
        });
    } catch (err) {
        console.error("List error:", err);
        res.status(500).json({ error: "Failed to list affirmations" });
    }
});

// ----------------------------------------------
// GET: Categories
// ----------------------------------------------
router.get("/categories", authenticate, (req, res) => {
    try {
        res.json({
            categories: affirmationsData.categories,
            total_affirmations: affirmationsData.affirmations.length,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch categories" });
    }
});

// ----------------------------------------------
// GET: Prompt Categories
// ----------------------------------------------
router.get("/prompts/categories", authenticate, (req, res) => {
    try {
        res.json({
            categories: promptsData.categories,
            difficulty_levels: promptsData.difficulty_levels,
            total_prompts: promptsData.prompts.length,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch prompt categories" });
    }
});

// ----------------------------------------------
// POST: Add Favorite Affirmation
// ----------------------------------------------
router.post("/favorites", authenticate, (req, res) => {
    try {
        const { userId } = req.user;
        const { affirmation } = req.body;

        if (!affirmation) return res.status(400).json({ error: "Affirmation text is required" });

        const prefs = getPrefs(userId);

        if (!prefs.favorites.includes(affirmation)) {
            prefs.favorites.push(affirmation);
        }

        res.json({
            message: "Added to favorites",
            favorites: prefs.favorites,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to save favorite" });
    }
});

// ----------------------------------------------
// GET: Favorite affirmations
// ----------------------------------------------
router.get("/favorites", authenticate, (req, res) => {
    try {
        const prefs = getPrefs(req.user.userId);

        res.json({
            favorites: prefs.favorites,
            customAffirmations: prefs.customAffirmations,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch favorites" });
    }
});

// ----------------------------------------------
// POST: Add Custom Affirmation
// ----------------------------------------------
router.post("/custom", authenticate, (req, res) => {
    try {
        const { userId } = req.user;
        const { affirmation } = req.body;

        if (!affirmation || affirmation.trim() === "") {
            return res.status(400).json({ error: "Affirmation text required" });
        }

        if (affirmation.length > 200) {
            return res.status(400).json({ error: "Affirmation too long" });
        }

        const prefs = getPrefs(userId);

        const custom = {
            id: Date.now().toString(),
            text: affirmation.trim(),
            createdAt: new Date().toISOString(),
            isActive: true,
        };

        prefs.customAffirmations.push(custom);

        res.json({
            message: "Custom affirmation added",
            affirmation: custom,
        });
    } catch (err) {
        console.error("Custom affirmation error:", err);
        res.status(500).json({ error: "Failed to add custom affirmation" });
    }
});

// ----------------------------------------------
// POST: Save Preferred Categories
// ----------------------------------------------
router.post("/preferences/categories", authenticate, (req, res) => {
    try {
        const { categories } = req.body;

        if (!Array.isArray(categories)) {
            return res.status(400).json({ error: "Categories must be an array" });
        }

        const prefs = getPrefs(req.user.userId);
        prefs.categories = categories;

        res.json({
            message: "Category preferences updated",
            categories: prefs.categories,
        });
    } catch (err) {
        console.error("Preferences error:", err);
        res.status(500).json({ error: "Failed to update category preferences" });
    }
});

export default router;
