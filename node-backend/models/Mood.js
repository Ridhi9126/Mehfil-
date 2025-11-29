import { v4 as uuidv4 } from 'uuid';
import { DataHelpers, ValidationHelpers } from '../utils/data-helpers.js';

export class MoodEntry {
    constructor(data = {}) {
        this.id = data.id || uuidv4();
        this.userId = data.userId || '';
        this.score = data.score || 0;
        this.notes = data.notes || '';
        this.date = data.date || new Date().toISOString().split('T')[0];
        this.timestamp = data.timestamp || new Date().toISOString();
        this.tags = data.tags || [];
        this.moodTrackerPtr = data.moodTrackerPtr || null;
    }

    // Validation methods
    validate() {
        const errors = [];

        if (!ValidationHelpers.isValidMoodScore(this.score)) {
            errors.push('Mood score must be between 1 and 10');
        }

        if (!this.userId) {
            errors.push('User ID is required');
        }

        if (!DataHelpers.validateDate(this.date)) {
            errors.push('Invalid date format');
        }

        if (this.notes && this.notes.length > 500) {
            errors.push('Notes cannot exceed 500 characters');
        }

        return errors;
    }

    // Get mood category based on score
    getMoodCategory() {
        if (this.score >= 8) return 'excellent';
        if (this.score >= 6) return 'good';
        if (this.score >= 4) return 'neutral';
        if (this.score >= 2) return 'poor';
        return 'awful';
    }

    // Get mood label
    getMoodLabel() {
        const labels = {
            1: 'Awful', 2: 'Poor', 3: 'Not Great', 4: 'Okay', 5: 'Neutral',
            6: 'Good', 7: 'Great', 8: 'Excellent', 9: 'Amazing', 10: 'Perfect'
        };
        return labels[this.score] || 'Unknown';
    }

    // Get mood color for visualization
    getMoodColor() {
        const colors = {
            1: '#e53e3e', 2: '#dd6b20', 3: '#d69e2e', 4: '#ecc94b', 5: '#68d391',
            6: '#48bb78', 7: '#38a169', 8: '#2f855a', 9: '#276749', 10: '#22543d'
        };
        return colors[this.score] || '#a0aec0';
    }

    // Add tags
    addTag(tag) {
        if (tag && !this.tags.includes(tag) && this.tags.length < 10) {
            this.tags.push(tag);
            return true;
        }
        return false;
    }

    // Remove tag
    removeTag(tag) {
        const index = this.tags.indexOf(tag);
        if (index > -1) {
            this.tags.splice(index, 1);
            return true;
        }
        return false;
    }

    // Check if entry is from today
    isToday() {
        const today = new Date().toISOString().split('T')[0];
        return this.date === today;
    }

    // Check if entry is from this week
    isThisWeek() {
        const entryDate = new Date(this.date);
        const today = new Date();
        const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));
        return entryDate >= startOfWeek;
    }

    // Get formatted date
    getFormattedDate() {
        const date = new Date(this.date);
        const options = { weekday: 'short', month: 'short', day: 'numeric' };
        return date.toLocaleDateString('en-US', options);
    }

    // Convert to JSON
    toJSON() {
        return {
            id: this.id,
            userId: this.userId,
            score: this.score,
            notes: this.notes,
            date: this.date,
            timestamp: this.timestamp,
            tags: this.tags,
            category: this.getMoodCategory(),
            label: this.getMoodLabel(),
            color: this.getMoodColor(),
            isToday: this.isToday()
        };
    }

    // Static methods
    static fromJSON(data) {
        return new MoodEntry(data);
    }

    static validateMoodData(moodData) {
        const tempEntry = new MoodEntry(moodData);
        return tempEntry.validate();
    }

    static getMoodInsights(entries) {
        if (!entries || entries.length === 0) {
            return {
                average: 0,
                count: 0,
                trend: 'stable',
                bestDay: null,
                worstDay: null,
                consistency: 0
            };
        }

        const scores = entries.map(entry => entry.score);
        const average = scores.reduce((sum, score) => sum + score, 0) / scores.length;

        // Calculate trend
        let trend = 'stable';
        if (entries.length >= 2) {
            const recentAvg = entries.slice(0, 3).reduce((sum, entry) => sum + entry.score, 0) / Math.min(entries.length, 3);
            const olderAvg = entries.slice(-3).reduce((sum, entry) => sum + entry.score, 0) / Math.min(entries.length, 3);
            trend = recentAvg > olderAvg ? 'improving' : recentAvg < olderAvg ? 'declining' : 'stable';
        }

        // Find best and worst days
        const bestEntry = entries.reduce((best, current) => current.score > best.score ? current : best);
        const worstEntry = entries.reduce((worst, current) => current.score < worst.score ? current : worst);

        // Calculate consistency (lower standard deviation = higher consistency)
        const variance = scores.reduce((sum, score) => sum + Math.pow(score - average, 2), 0) / scores.length;
        const standardDeviation = Math.sqrt(variance);
        const consistency = Math.max(0, 100 - (standardDeviation * 10)); // Convert to percentage

        return {
            average: Math.round(average * 10) / 10,
            count: entries.length,
            trend,
            bestDay: {
                score: bestEntry.score,
                date: bestEntry.date,
                notes: bestEntry.notes
            },
            worstDay: {
                score: worstEntry.score,
                date: worstEntry.date,
                notes: worstEntry.notes
            },
            consistency: Math.round(consistency)
        };
    }

    static calculateStreak(entries) {
        if (!entries || entries.length === 0) return 0;

        // Sort entries by date descending
        const sortedEntries = [...entries].sort((a, b) => new Date(b.date) - new Date(a.date));
        
        let streak = 1;
        let currentDate = new Date(sortedEntries[0].date);
        
        for (let i = 1; i < sortedEntries.length; i++) {
            const entryDate = new Date(sortedEntries[i].date);
            const diffTime = currentDate - entryDate;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            
            if (diffDays === 1) {
                streak++;
                currentDate = entryDate;
            } else {
                break;
            }
        }
        
        return streak;
    }

    static groupByWeek(entries) {
        const grouped = {};
        
        entries.forEach(entry => {
            const date = new Date(entry.date);
            const year = date.getFullYear();
            const week = getWeekNumber(date);
            const key = `${year}-W${week.toString().padStart(2, '0')}`;
            
            if (!grouped[key]) {
                grouped[key] = {
                    week: key,
                    entries: [],
                    average: 0,
                    count: 0
                };
            }
            
            grouped[key].entries.push(entry);
        });
        
        // Calculate averages
        Object.values(grouped).forEach(group => {
            group.count = group.entries.length;
            group.average = group.entries.reduce((sum, entry) => sum + entry.score, 0) / group.count;
        });
        
        return Object.values(grouped);
    }
}

// Helper function to get week number
function getWeekNumber(date) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}

export default MoodEntry;