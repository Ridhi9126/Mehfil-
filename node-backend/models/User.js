import { v4 as uuidv4 } from 'uuid';
import { DataHelpers, ValidationHelpers } from '../utils/data-helpers.js';
import { ffiWrapper } from '../utils/ffi-wrapper.js';

export class User {
    constructor(data = {}) {
        this.id = data.id || uuidv4();
        this.name = data.name || '';
        this.email = data.email || '';
        this.gender = data.gender || '';
        this.age = data.age || 0;
        this.role = data.role || '';
        this.interests = data.interests || [];
        this.password = data.password || ''; // In production, this would be hashed
        this.createdAt = data.createdAt || new Date().toISOString();
        this.updatedAt = data.updatedAt || new Date().toISOString();
        this.cppPointer = data.cppPointer || null;
        
        // Profile data
        this.profile = {
            bio: data.profile?.bio || '',
            location: data.profile?.location || '',
            avatar: data.profile?.avatar || '',
            theme: data.profile?.theme || 'light',
            ...data.profile
        };
        
        // Statistics
        this.stats = {
            mood: {
                currentStreak: data.stats?.mood?.currentStreak || 0,
                averageScore: data.stats?.mood?.averageScore || 0,
                entriesCount: data.stats?.mood?.entriesCount || 0
            },
            habits: {
                totalHabits: data.stats?.habits?.totalHabits || 0,
                completedToday: data.stats?.habits?.completedToday || 0,
                longestStreak: data.stats?.habits?.longestStreak || 0
            },
            social: {
                connections: data.stats?.social?.connections || 0,
                communities: data.stats?.social?.communities || 0,
                messagesSent: data.stats?.social?.messagesSent || 0
            },
            achievements: {
                unlocked: data.stats?.achievements?.unlocked || 0,
                total: data.stats?.achievements?.total || 15, // Default total achievements
                recentUnlocks: data.stats?.achievements?.recentUnlocks || []
            },
            ...data.stats
        };
    }

    // Validation methods
    validate() {
        const errors = [];

        if (!this.name || this.name.length < 2) {
            errors.push('Name must be at least 2 characters long');
        }

        if (!DataHelpers.isValidEmail(this.email)) {
            errors.push('Please provide a valid email address');
        }

        if (!ValidationHelpers.validateAge(this.age)) {
            errors.push('Age must be between 13 and 120');
        }

        if (!this.gender || !['male', 'female', 'other'].includes(this.gender)) {
            errors.push('Gender must be male, female, or other');
        }

        if (!this.role || this.role.length < 2) {
            errors.push('Role/Goals must be at least 2 characters long');
        }

        if (!this.interests || this.interests.length === 0) {
            errors.push('Please select at least one interest');
        }

        if (this.interests && this.interests.length > 10) {
            errors.push('Please select no more than 10 interests');
        }

        for (const interest of this.interests) {
            if (!ValidationHelpers.isValidInterest(interest)) {
                errors.push(`Invalid interest: ${interest}`);
                break;
            }
        }

        return errors;
    }

    // Create C++ user object
    createCppUser() {
        if (!this.cppPointer) {
            this.cppPointer = ffiWrapper.createUser(
                this.name,
                this.email,
                this.gender,
                this.age,
                this.role,
                this.interests
            );
        }
        return this.cppPointer;
    }

    // Update user statistics
    updateStats(newStats) {
        this.stats = { ...this.stats, ...newStats };
        this.updatedAt = new Date().toISOString();
    }

    // Add connection
    addConnection(userId) {
        if (!this.connections) {
            this.connections = [];
        }
        if (!this.connections.includes(userId)) {
            this.connections.push(userId);
            this.stats.social.connections = this.connections.length;
            this.updatedAt = new Date().toISOString();
        }
    }

    // Remove connection
    removeConnection(userId) {
        if (this.connections) {
            this.connections = this.connections.filter(id => id !== userId);
            this.stats.social.connections = this.connections.length;
            this.updatedAt = new Date().toISOString();
        }
    }

    // Update profile
    updateProfile(profileData) {
        this.profile = { ...this.profile, ...profileData };
        this.updatedAt = new Date().toISOString();
    }

    // Add interest
    addInterest(interest) {
        if (ValidationHelpers.isValidInterest(interest) && 
            !this.interests.includes(interest) && 
            this.interests.length < 10) {
            this.interests.push(interest);
            this.updatedAt = new Date().toISOString();
            return true;
        }
        return false;
    }

    // Remove interest
    removeInterest(interest) {
        const index = this.interests.indexOf(interest);
        if (index > -1) {
            this.interests.splice(index, 1);
            this.updatedAt = new Date().toISOString();
            return true;
        }
        return false;
    }

    // Get public user data (without sensitive information)
    toPublicJSON() {
        return {
            id: this.id,
            name: this.name,
            email: this.email,
            gender: this.gender,
            age: this.age,
            role: this.role,
            interests: this.interests,
            profile: this.profile,
            stats: this.stats,
            createdAt: this.createdAt
        };
    }

    // Get complete user data
    toJSON() {
        return {
            ...this.toPublicJSON(),
            updatedAt: this.updatedAt
        };
    }

    // Calculate user level based on achievements and activity
    calculateLevel() {
        const achievementPoints = this.stats.achievements.unlocked * 10;
        const moodPoints = this.stats.mood.entriesCount * 0.5;
        const habitPoints = this.stats.habits.longestStreak * 2;
        const socialPoints = this.stats.social.connections * 3;

        const totalPoints = achievementPoints + moodPoints + habitPoints + socialPoints;
        return Math.floor(totalPoints / 100) + 1;
    }

    // Get user activity score (for recommendations)
    getActivityScore() {
        const moodWeight = 0.3;
        const habitWeight = 0.4;
        const socialWeight = 0.3;

        const moodScore = Math.min(this.stats.mood.entriesCount / 30, 1) * 100;
        const habitScore = Math.min(this.stats.habits.totalHabits / 10, 1) * 100;
        const socialScore = Math.min(this.stats.social.connections / 20, 1) * 100;

        return (moodScore * moodWeight) + (habitScore * habitWeight) + (socialScore * socialWeight);
    }

    // Check if user is active (used within last 7 days)
    isActive() {
        const lastActive = new Date(this.updatedAt);
        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        return lastActive > sevenDaysAgo;
    }

    // Cleanup C++ resources
    cleanup() {
        if (this.cppPointer) {
            ffiWrapper.freeUser(this.cppPointer);
            this.cppPointer = null;
        }
    }

    // Static methods
    static fromJSON(data) {
        return new User(data);
    }

    static validateUserData(userData) {
        const tempUser = new User(userData);
        return tempUser.validate();
    }

    static getDefaultInterests() {
        return [
            'Reading', 'Writing', 'Music', 'Art', 'Sports',
            'Cooking', 'Travel', 'Photography', 'Gardening',
            'Meditation', 'Yoga', 'Dancing', 'Gaming', 'Movies',
            'Technology', 'Science', 'History', 'Philosophy'
        ];
    }
}

export default User;