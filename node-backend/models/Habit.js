import { v4 as uuidv4 } from 'uuid';
import { DataHelpers, ValidationHelpers } from '../utils/data-helpers.js';

export class Habit {
    constructor(data = {}) {
        this.id = data.id || uuidv4();
        this.userId = data.userId || '';
        this.name = data.name || '';
        this.description = data.description || '';
        this.category = data.category || 'general';
        this.frequency = data.frequency || 'daily'; // daily, weekly, monthly
        this.target = data.target || 1; // Times per frequency period
        this.streak = data.streak || 0;
        this.longestStreak = data.longestStreak || 0;
        this.totalCompletions = data.totalCompletions || 0;
        this.completedToday = data.completedToday || false;
        this.lastCompleted = data.lastCompleted || null;
        this.createdAt = data.createdAt || new Date().toISOString();
        this.updatedAt = data.updatedAt || new Date().toISOString();
        this.isActive = data.isActive !== undefined ? data.isActive : true;
        this.reminder = data.reminder || null;
        this.habitTrackerPtr = data.habitTrackerPtr || null;
    }

    // Validation methods
    validate() {
        const errors = [];

        if (!ValidationHelpers.isValidHabitName(this.name)) {
            errors.push('Habit name must be between 2 and 50 characters and contain only letters, numbers, spaces, hyphens, and underscores');
        }

        if (!this.userId) {
            errors.push('User ID is required');
        }

        if (!['daily', 'weekly', 'monthly'].includes(this.frequency)) {
            errors.push('Frequency must be daily, weekly, or monthly');
        }

        if (this.target < 1 || this.target > 100) {
            errors.push('Target must be between 1 and 100');
        }

        if (this.description && this.description.length > 200) {
            errors.push('Description cannot exceed 200 characters');
        }

        return errors;
    }

    // Mark habit as completed
    complete() {
        this.streak++;
        this.totalCompletions++;
        this.completedToday = true;
        this.lastCompleted = new Date().toISOString();
        this.updatedAt = new Date().toISOString();

        // Update longest streak if current streak is longer
        if (this.streak > this.longestStreak) {
            this.longestStreak = this.streak;
        }

        return this;
    }

    // Reset completion for the day
    resetDailyCompletion() {
        this.completedToday = false;
        this.updatedAt = new Date().toISOString();
    }

    // Break streak (missed completion)
    breakStreak() {
        this.streak = 0;
        this.completedToday = false;
        this.updatedAt = new Date().toISOString();
    }

    // Check if habit is due for completion
    isDue() {
        if (this.completedToday) return false;

        if (!this.lastCompleted) return true;

        const lastCompleted = new Date(this.lastCompleted);
        const now = new Date();
        const diffTime = now - lastCompleted;

        switch (this.frequency) {
            case 'daily':
                return diffTime >= 24 * 60 * 60 * 1000; // 24 hours
            case 'weekly':
                return diffTime >= 7 * 24 * 60 * 60 * 1000; // 7 days
            case 'monthly':
                return diffTime >= 30 * 24 * 60 * 60 * 1000; // 30 days
            default:
                return true;
        }
    }

    // Calculate success rate
    getSuccessRate() {
        if (!this.createdAt) return 0;

        const created = new Date(this.createdAt);
        const now = new Date();
        const daysSinceCreation = Math.ceil((now - created) / (1000 * 60 * 60 * 24));

        let expectedCompletions;
        switch (this.frequency) {
            case 'daily':
                expectedCompletions = daysSinceCreation * this.target;
                break;
            case 'weekly':
                expectedCompletions = Math.ceil(daysSinceCreation / 7) * this.target;
                break;
            case 'monthly':
                expectedCompletions = Math.ceil(daysSinceCreation / 30) * this.target;
                break;
            default:
                expectedCompletions = daysSinceCreation;
        }

        if (expectedCompletions === 0) return 0;
        return Math.min((this.totalCompletions / expectedCompletions) * 100, 100);
    }

    // Get habit difficulty level
    getDifficulty() {
        const baseDifficulty = this.frequency === 'daily' ? 1 : this.frequency === 'weekly' ? 2 : 3;
        return baseDifficulty * this.target;
    }

    // Check if habit is on track (streak > 7 days or success rate > 70%)
    isOnTrack() {
        return this.streak > 7 || this.getSuccessRate() > 70;
    }

    // Get habit progress for current period
    getCurrentProgress() {
        // This would need to be implemented with completion history
        // For now, return basic progress
        return {
            completed: this.completedToday ? 1 : 0,
            target: this.target,
            progress: this.completedToday ? 100 : 0
        };
    }

    // Set reminder
    setReminder(time, days = []) {
        this.reminder = {
            time: time, // "09:00"
            days: days, // [0,1,2,3,4,5,6] for days of week
            enabled: true
        };
        this.updatedAt = new Date().toISOString();
    }

    // Disable reminder
    disableReminder() {
        if (this.reminder) {
            this.reminder.enabled = false;
            this.updatedAt = new Date().toISOString();
        }
    }

    // Archive habit
    archive() {
        this.isActive = false;
        this.updatedAt = new Date().toISOString();
    }

    // Reactivate habit
    activate() {
        this.isActive = true;
        this.updatedAt = new Date().toISOString();
    }

    // Convert to JSON
    toJSON() {
        return {
            id: this.id,
            userId: this.userId,
            name: this.name,
            description: this.description,
            category: this.category,
            frequency: this.frequency,
            target: this.target,
            streak: this.streak,
            longestStreak: this.longestStreak,
            totalCompletions: this.totalCompletions,
            completedToday: this.completedToday,
            lastCompleted: this.lastCompleted,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt,
            isActive: this.isActive,
            reminder: this.reminder,
            successRate: Math.round(this.getSuccessRate()),
            difficulty: this.getDifficulty(),
            isOnTrack: this.isOnTrack(),
            isDue: this.isDue(),
            currentProgress: this.getCurrentProgress()
        };
    }

    // Static methods
    static fromJSON(data) {
        return new Habit(data);
    }

    static validateHabitData(habitData) {
        const tempHabit = new Habit(habitData);
        return tempHabit.validate();
    }

    static calculateOverallStats(habits) {
        if (!habits || habits.length === 0) {
            return {
                totalHabits: 0,
                activeHabits: 0,
                totalStreak: 0,
                completedToday: 0,
                averageSuccessRate: 0,
                totalCompletions: 0
            };
        }

        const activeHabits = habits.filter(habit => habit.isActive);
        const completedToday = activeHabits.filter(habit => habit.completedToday).length;
        const totalStreak = activeHabits.reduce((sum, habit) => sum + habit.streak, 0);
        const totalCompletions = activeHabits.reduce((sum, habit) => sum + habit.totalCompletions, 0);
        const averageSuccessRate = activeHabits.reduce((sum, habit) => sum + habit.getSuccessRate(), 0) / activeHabits.length;

        return {
            totalHabits: habits.length,
            activeHabits: activeHabits.length,
            totalStreak,
            completedToday,
            averageSuccessRate: Math.round(averageSuccessRate),
            totalCompletions
        };
    }

    static getHabitCategories() {
        return [
            'health',
            'fitness',
            'mindfulness',
            'learning',
            'productivity',
            'social',
            'financial',
            'creative',
            'home',
            'other'
        ];
    }

    static getRecommendedHabits(userInterests = []) {
        const recommendations = [
            {
                name: 'Morning Meditation',
                category: 'mindfulness',
                description: 'Start your day with 10 minutes of meditation',
                frequency: 'daily',
                target: 1,
                reason: 'Great for mental clarity and stress reduction',
                successProbability: 0.85
            },
            {
                name: 'Evening Walk',
                category: 'fitness',
                description: 'Take a 30-minute walk in the evening',
                frequency: 'daily',
                target: 1,
                reason: 'Perfect for physical activity and relaxation',
                successProbability: 0.78
            },
            {
                name: 'Daily Reading',
                category: 'learning',
                description: 'Read for 20 minutes every day',
                frequency: 'daily',
                target: 1,
                reason: 'Excellent for knowledge and mental stimulation',
                successProbability: 0.82
            },
            {
                name: 'Weekly Planning',
                category: 'productivity',
                description: 'Plan your week every Sunday',
                frequency: 'weekly',
                target: 1,
                reason: 'Helps with organization and goal achievement',
                successProbability: 0.75
            },
            {
                name: 'Gratitude Journal',
                category: 'mindfulness',
                description: 'Write down 3 things you\'re grateful for',
                frequency: 'daily',
                target: 1,
                reason: 'Boosts positivity and mental wellbeing',
                successProbability: 0.80
            }
        ];

        // Filter recommendations based on user interests
        if (userInterests.length > 0) {
            return recommendations.filter(rec => 
                userInterests.some(interest => 
                    rec.category.includes(interest.toLowerCase()) ||
                    rec.description.toLowerCase().includes(interest.toLowerCase())
                )
            );
        }

        return recommendations;
    }
}

export default Habit;