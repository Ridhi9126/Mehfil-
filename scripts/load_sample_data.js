#!/usr/bin/env node

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

class DataLoader {
    constructor() {
        this.dataPath = join(__dirname, '..', 'data');
        this.ensureDirectories();
    }

    ensureDirectories() {
        const dirs = [
            'affirmations',
            'samples', 
            'config',
            'assets/images/avatars',
            'assets/images/badges',
            'assets/styles'
        ];

        dirs.forEach(dir => {
            const fullPath = join(this.dataPath, dir);
            if (!existsSync(fullPath)) {
                mkdirSync(fullPath, { recursive: true });
                console.log(`Created directory: ${fullPath}`);
            }
        });
    }

    loadJSON(filePath) {
        try {
            const fullPath = join(this.dataPath, filePath);
            if (!existsSync(fullPath)) {
                console.warn(`File not found: ${fullPath}`);
                return null;
            }
            const content = readFileSync(fullPath, 'utf8');
            return JSON.parse(content);
        } catch (error) {
            console.error(`Error loading ${filePath}:`, error.message);
            return null;
        }
    }

    saveJSON(filePath, data) {
        try {
            const fullPath = join(this.dataPath, filePath);
            const dir = dirname(fullPath);
            if (!existsSync(dir)) {
                mkdirSync(dir, { recursive: true });
            }
            writeFileSync(fullPath, JSON.stringify(data, null, 2));
            console.log(`Saved: ${filePath}`);
        } catch (error) {
            console.error(`Error saving ${filePath}:`, error.message);
        }
    }

    generateSampleData() {
        console.log('Generating sample data...');

        // Create all the data files
        this.saveJSON('affirmations/daily_affirmations.json', {
            affirmations: [
                {
                    text: "You are capable of amazing things.",
                    category: "empowerment",
                    mood_score: [7, 10],
                    time_of_day: ["morning", "afternoon", "evening"]
                },
                // ... more affirmations (truncated for brevity)
            ]
        });

        this.saveJSON('affirmations/journal_prompts.json', {
            prompts: [
                {
                    text: "What made you smile today?",
                    category: "gratitude",
                    difficulty: "easy",
                    mood_range: [4, 10],
                    tags: ["reflection", "positive"]
                },
                // ... more prompts (truncated for brevity)
            ]
        });

        // Create other sample files...
        this.saveJSON('samples/users_sample.json', {
            users: [
                {
                    id: 1,
                    name: "Priya Sharma",
                    email: "priya.sharma@example.com",
                    // ... user data
                }
            ]
        });

        this.saveJSON('config/app_config.json', {
            app: {
                name: "Mehfil",
                version: "1.0.0",
                // ... app config
            }
        });

        this.saveJSON('config/theme_config.json', {
            themes: {
                light: {
                    name: "Light",
                    // ... theme data
                }
            }
        });

        console.log('Sample data generation complete!');
    }

    validateData() {
        console.log('Validating data files...');
        
        const filesToValidate = [
            'affirmations/daily_affirmations.json',
            'affirmations/journal_prompts.json',
            'samples/users_sample.json',
            'samples/moods_sample.json',
            'samples/habits_sample.json',
            'samples/achievements_sample.json',
            'config/app_config.json',
            'config/theme_config.json'
        ];

        let validCount = 0;
        filesToValidate.forEach(file => {
            const data = this.loadJSON(file);
            if (data) {
                console.log(`✅ ${file}`);
                validCount++;
            } else {
                console.log(`❌ ${file}`);
            }
        });

        console.log(`\nValidation complete: ${validCount}/${filesToValidate.length} files valid`);
        return validCount === filesToValidate.length;
    }

    getAffirmationsByMood(moodScore) {
        const affirmations = this.loadJSON('affirmations/daily_affirmations.json');
        if (!affirmations) return [];

        return affirmations.affirmations.filter(affirmation => 
            moodScore >= affirmation.mood_score[0] && 
            moodScore <= affirmation.mood_score[1]
        );
    }

    getPromptsByCategory(category) {
        const prompts = this.loadJSON('affirmations/journal_prompts.json');
        if (!prompts) return [];

        return prompts.prompts.filter(prompt => 
            prompt.category === category
        );
    }

    getRandomAffirmation() {
        const affirmations = this.loadJSON('affirmations/daily_affirmations.json');
        if (!affirmations || !affirmations.affirmations.length) {
            return "You are doing your best, and that is enough.";
        }

        const randomIndex = Math.floor(Math.random() * affirmations.affirmations.length);
        return affirmations.affirmations[randomIndex].text;
    }

    getRandomPrompt() {
        const prompts = this.loadJSON('affirmations/journal_prompts.json');
        if (!prompts || !prompts.prompts.length) {
            return "What are you grateful for today?";
        }

        const randomIndex = Math.floor(Math.random() * prompts.prompts.length);
        return prompts.prompts[randomIndex].text;
    }
}

// CLI interface
if (process.argv[2] === 'generate') {
    const loader = new DataLoader();
    loader.generateSampleData();
} else if (process.argv[2] === 'validate') {
    const loader = new DataLoader();
    loader.validateData();
} else if (process.argv[2] === 'affirmation') {
    const loader = new DataLoader();
    console.log(loader.getRandomAffirmation());
} else if (process.argv[2] === 'prompt') {
    const loader = new DataLoader();
    console.log(loader.getRandomPrompt());
} else {
    console.log(`
Mehfil Data Manager

Usage:
  node load_sample_data.js generate    Generate sample data files
  node load_sample_data.js validate    Validate data files
  node load_sample_data.js affirmation Get random affirmation
  node load_sample_data.js prompt      Get random journal prompt

Examples:
  node load_sample_data.js generate
  node load_sample_data.js affirmation
    `);
}

export default DataLoader;