import { v4 as uuidv4 } from 'uuid';

export class Achievement {
    constructor(data = {}) {
        this.id = data.id || uuidv4();
        this.name = data.name || '';
        this.description = data.description || '';
        this.category = data.category || 'general';
        this.badge = data.badge || '🏆';
        this.points = data.points || 10;
        this.requirement = data.requirement || 1;
        this.requirementType = data.requirementType || 'count'; // count, streak, score, etc.
        this.unlocked = data.unlocked || false;
        this.unlockedAt = data.unlockedAt || null;
        this.progress = data.progress || 0;
        this.createdAt = data.createdAt || new Date().toISOString();
        this.updatedAt = data.updatedAt || new Date().toISOString();
    }

    // Check if achievement should be unlocked based on current progress
    checkUnlock(currentValue) {
        if (this.unlocked) return false;

        this.progress = Math.min(currentValue, this.requirement);
        
        if (currentValue >= this.requirement) {
            this.unlocked = true;
            this.unlockedAt = new Date().toISOString();
            this.updatedAt = new Date().toISOString();
            return true;
        }
        
        this.updatedAt = new Date().toISOString();
        return false;
    }

    // Get progress percentage
    getProgressPercentage() {
        return Math.min((this.progress / this.requirement) * 100, 100);
    }

    // Get progress description
    getProgressDescription() {
        if (this.unlocked) {
            return 'Completed!';
        }

        const percentage = this.getProgressPercentage();
        if (percentage === 0) {
            return 'Not started';
        } else if (percentage < 50) {
            return 'Getting started';
        } else if (percentage < 90) {
            return 'Halfway there';
        } else {
            return 'Almost there!';
        }
    }

    // Get achievement tier based on points
    getTier() {
        if (this.points >= 50) return 'gold';
        if (this.points >= 25) return 'silver';
        if (this.points >= 15) return 'bronze';
        return 'basic';
    }

    // Get tier color
    getTierColor() {
        const colors = {
            basic: '#a0aec0',
            bronze: '#cd7f32',
            silver: '#c0c0c0',
            gold: '#ffd700'
        };
        return colors[this.getTier()];
    }

    // Check if achievement is rare (based on points and requirement)
    isRare() {
        return this.points >= 40 && this.requirement >= 30;
    }

    // Get time to unlock (estimated based on progress)
    getEstimatedTimeToUnlock() {
        if (this.unlocked) return 'Unlocked';

        const progressRate = this.progress / (Date.now() - new Date(this.createdAt).getTime());
        if (progressRate <= 0) return 'Unknown';

        const remaining = this.requirement - this.progress;
        const estimatedMs = remaining / progressRate;
        const estimatedDays = Math.ceil(estimatedMs / (1000 * 60 * 60 * 24));

        if (estimatedDays < 1) return 'Today';
        if (estimatedDays === 1) return 'Tomorrow';
        if (estimatedDays < 7) return `${estimatedDays} days`;
        if (estimatedDays < 30) return `${Math.ceil(estimatedDays / 7)} weeks`;
        return `${Math.ceil(estimatedDays / 30)} months`;
    }

    // Convert to JSON
    toJSON() {
        return {
            id: this.id,
            name: this.name,
            description: this.description,
            category: this.category,
            badge: this.badge,
            points: this.points,
            requirement: this.requirement,
            requirementType: this.requirementType,
            unlocked: this.unlocked,
            unlockedAt: this.unlockedAt,
            progress: this.progress,
            progressPercentage: Math.round(this.getProgressPercentage()),
            progressDescription: this.getProgressDescription(),
            tier: this.getTier(),
            tierColor: this.getTierColor(),
            isRare: this.isRare(),
            estimatedTimeToUnlock: this.getEstimatedTimeToUnlock(),
            createdAt: this.createdAt,
            updatedAt: this.updatedAt
        };
    }

    // Static methods
    static fromJSON(data) {
        return new Achievement(data);
    }

    static getDefaultAchievements() {
        return [
            // Mood Tracking Achievements
            {
                id: 'first_steps',
                name: 'First Steps',
                description: 'Complete your first mood entry',
                category: 'mood',
                badge: '🎯',
                points: 10,
                requirement: 1,
                requirementType: 'count'
            },
            {
                id: 'week_warrior',
                name: 'Week Warrior',
                description: 'Track your mood for 7 consecutive days',
                category: 'mood',
                badge: '⚡',
                points: 25,
                requirement: 7,
                requirementType: 'streak'
            },
            {
                id: 'mood_master',
                name: 'Mood Master',
                description: 'Reach a 30-day mood tracking streak',
                category: 'mood',
                badge: '🎭',
                points: 50,
                requirement: 30,
                requirementType: 'streak'
            },
            {
                id: 'positive_vibes',
                name: 'Positive Vibes',
                description: 'Maintain an average mood score above 7 for a week',
                category: 'mood',
                badge: '😊',
                points: 30,
                requirement: 7,
                requirementType: 'score_streak'
            },

            // Habit Tracking Achievements
            {
                id: 'habit_former',
                name: 'Habit Former',
                description: 'Create your first habit',
                category: 'habits',
                badge: '💪',
                points: 15,
                requirement: 1,
                requirementType: 'count'
            },
            {
                id: 'consistency_king',
                name: 'Consistency King',
                description: 'Maintain a habit for 14 consecutive days',
                category: 'habits',
                badge: '👑',
                points: 40,
                requirement: 14,
                requirementType: 'streak'
            },
            {
                id: 'habit_collector',
                name: 'Habit Collector',
                description: 'Create 5 different habits',
                category: 'habits',
                badge: '📚',
                points: 25,
                requirement: 5,
                requirementType: 'count'
            },
            {
                id: 'perfect_week',
                name: 'Perfect Week',
                description: 'Complete all your habits every day for a week',
                category: 'habits',
                badge: '⭐',
                points: 35,
                requirement: 7,
                requirementType: 'streak'
            },

            // Social Achievements
            {
                id: 'social_butterfly',
                name: 'Social Butterfly',
                description: 'Connect with 5 other users',
                category: 'social',
                badge: '🦋',
                points: 30,
                requirement: 5,
                requirementType: 'count'
            },
            {
                id: 'community_builder',
                name: 'Community Builder',
                description: 'Connect with 10 other users',
                category: 'social',
                badge: '🏘️',
                points: 60,
                requirement: 10,
                requirementType: 'count'
            },
            {
                id: 'helping_hand',
                name: 'Helping Hand',
                description: 'Send 20 messages to other users',
                category: 'social',
                badge: '🤝',
                points: 25,
                requirement: 20,
                requirementType: 'count'
            },

            // Journaling Achievements
            {
                id: 'journal_journey',
                name: 'Journal Journey',
                description: 'Write 10 journal entries',
                category: 'journal',
                badge: '📖',
                points: 35,
                requirement: 10,
                requirementType: 'count'
            },
            {
                id: 'reflective_soul',
                name: 'Reflective Soul',
                description: 'Write journal entries for 7 consecutive days',
                category: 'journal',
                badge: '💭',
                points: 30,
                requirement: 7,
                requirementType: 'streak'
            },

            // Mixed Achievements
            {
                id: 'balanced_life',
                name: 'Balanced Life',
                description: 'Maintain mood, habits, and journaling for 7 days',
                category: 'general',
                badge: '⚖️',
                points: 45,
                requirement: 7,
                requirementType: 'combo_streak'
            },
            {
                id: 'early_bird',
                name: 'Early Bird',
                description: 'Complete 5 morning habits before 9 AM',
                category: 'habits',
                badge: '🌅',
                points: 20,
                requirement: 5,
                requirementType: 'count'
            }
        ];
    }

    static calculateUserLevel(totalPoints) {
        return Math.floor(totalPoints / 100) + 1;
    }

    static getNextLevelPoints(currentLevel, totalPoints) {
        const nextLevelPoints = currentLevel * 100;
        return Math.max(0, nextLevelPoints - totalPoints);
    }

    static getAchievementSummary(achievements) {
        const total = achievements.length;
        const unlocked = achievements.filter(a => a.unlocked).length;
        const totalPoints = achievements.filter(a => a.unlocked).reduce((sum, a) => sum + a.points, 0);
        const progress = total > 0 ? (unlocked / total) * 100 : 0;

        // Category breakdown
        const categories = {};
        achievements.forEach(achievement => {
            if (!categories[achievement.category]) {
                categories[achievement.category] = {
                    total: 0,
                    unlocked: 0,
                    points: 0
                };
            }
            categories[achievement.category].total++;
            if (achievement.unlocked) {
                categories[achievement.category].unlocked++;
                categories[achievement.category].points += achievement.points;
            }
        });

        return {
            total,
            unlocked,
            totalPoints,
            progress: Math.round(progress),
            level: this.calculateUserLevel(totalPoints),
            nextLevelPoints: this.getNextLevelPoints(this.calculateUserLevel(totalPoints), totalPoints),
            categories
        };
    }

    static checkNewAchievements(userData, currentAchievements) {
        const defaultAchievements = this.getDefaultAchievements();
        const newUnlocks = [];

        defaultAchievements.forEach(achievementData => {
            const existingAchievement = currentAchievements.find(a => a.id === achievementData.id);
            
            if (!existingAchievement || !existingAchievement.unlocked) {
                const achievement = new Achievement(achievementData);
                let currentValue = 0;

                // Calculate current value based on requirement type
                switch (achievement.requirementType) {
                    case 'count':
                        currentValue = this.getCountForAchievement(achievement, userData);
                        break;
                    case 'streak':
                        currentValue = this.getStreakForAchievement(achievement, userData);
                        break;
                    case 'score_streak':
                        currentValue = this.getScoreStreakForAchievement(achievement, userData);
                        break;
                    case 'combo_streak':
                        currentValue = this.getComboStreakForAchievement(achievement, userData);
                        break;
                }

                if (achievement.checkUnlock(currentValue)) {
                    newUnlocks.push(achievement);
                }
            }
        });

        return newUnlocks;
    }

    // Helper methods for achievement checking
    static getCountForAchievement(achievement, userData) {
        switch (achievement.category) {
            case 'mood':
                return userData.stats?.mood?.entriesCount || 0;
            case 'habits':
                if (achievement.id === 'habit_collector') {
                    return userData.stats?.habits?.totalHabits || 0;
                }
                return userData.stats?.habits?.completedToday || 0;
            case 'social':
                return userData.stats?.social?.connections || 0;
            case 'journal':
                return userData.stats?.journal?.entriesCount || 0;
            default:
                return 0;
        }
    }

    static getStreakForAchievement(achievement, userData) {
        switch (achievement.category) {
            case 'mood':
                return userData.stats?.mood?.currentStreak || 0;
            case 'habits':
                return userData.stats?.habits?.longestStreak || 0;
            case 'journal':
                return userData.stats?.journal?.currentStreak || 0;
            default:
                return 0;
        }
    }

    static getScoreStreakForAchievement(achievement, userData) {
        // This would need more complex logic based on historical data
        return userData.stats?.mood?.currentStreak || 0;
    }

    static getComboStreakForAchievement(achievement, userData) {
        // Check if user has maintained all activities for the streak
        const moodStreak = userData.stats?.mood?.currentStreak || 0;
        const habitStreak = userData.stats?.habits?.longestStreak || 0;
        const journalStreak = userData.stats?.journal?.currentStreak || 0;
        
        return Math.min(moodStreak, habitStreak, journalStreak);
    }
}

export default Achievement;