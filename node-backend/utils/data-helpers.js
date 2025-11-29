export class DataHelpers {
    static validateUserData(userData) {
        const errors = [];
        
        if (!userData.name || userData.name.length < 2) {
            errors.push('Name must be at least 2 characters long');
        }
        
        if (!userData.email || !this.isValidEmail(userData.email)) {
            errors.push('Please provide a valid email address');
        }
        
        if (!userData.age || userData.age < 13 || userData.age > 120) {
            errors.push('Age must be between 13 and 120');
        }
        
        if (!userData.interests || !Array.isArray(userData.interests) || userData.interests.length === 0) {
            errors.push('Please select at least one interest');
        }
        
        return errors;
    }
    
    static isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
    
    static sanitizeUserInput(input) {
        if (typeof input === 'string') {
            return input.trim().replace(/[<>]/g, '');
        }
        return input;
    }
    
    static calculateStreak(dates) {
        if (!dates || dates.length === 0) return 0;
        
        // Sort dates in descending order
        const sortedDates = dates.slice().sort((a, b) => new Date(b) - new Date(a));
        let streak = 1;
        
        for (let i = 1; i < sortedDates.length; i++) {
            const currentDate = new Date(sortedDates[i]);
            const previousDate = new Date(sortedDates[i - 1]);
            
            const diffTime = Math.abs(previousDate - currentDate);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            
            if (diffDays === 1) {
                streak++;
            } else {
                break;
            }
        }
        
        return streak;
    }
    
    static generateRandomId() {
        return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
    }
    
    static formatDate(date) {
        return new Date(date).toISOString().split('T')[0];
    }
    
    static getCurrentDate() {
        return this.formatDate(new Date());
    }
    
    static isToday(date) {
        return this.formatDate(new Date(date)) === this.getCurrentDate();
    }
    
    static calculateAverage(numbers) {
        if (!numbers || numbers.length === 0) return 0;
        
        const sum = numbers.reduce((acc, num) => acc + num, 0);
        return sum / numbers.length;
    }
    
    static groupBy(array, key) {
        return array.reduce((groups, item) => {
            const group = item[key];
            if (!groups[group]) {
                groups[group] = [];
            }
            groups[group].push(item);
            return groups;
        }, {});
    }
    
    static sortBy(array, key, order = 'asc') {
        return array.slice().sort((a, b) => {
            if (order === 'asc') {
                return a[key] > b[key] ? 1 : -1;
            } else {
                return a[key] < b[key] ? 1 : -1;
            }
        });
    }
    
    static filterUnique(array, key) {
        const seen = new Set();
        return array.filter(item => {
            const value = item[key];
            if (seen.has(value)) {
                return false;
            }
            seen.add(value);
            return true;
        });
    }
    
    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
}

export class DateHelpers {
    static getWeekRange(date = new Date()) {
        const current = new Date(date);
        const first = current.getDate() - current.getDay();
        const last = first + 6;
        
        const firstDay = new Date(current.setDate(first));
        const lastDay = new Date(current.setDate(last));
        
        return {
            start: this.formatDate(firstDay),
            end: this.formatDate(lastDay)
        };
    }
    
    static getMonthRange(date = new Date()) {
        const current = new Date(date);
        const firstDay = new Date(current.getFullYear(), current.getMonth(), 1);
        const lastDay = new Date(current.getFullYear(), current.getMonth() + 1, 0);
        
        return {
            start: this.formatDate(firstDay),
            end: this.formatDate(lastDay)
        };
    }
    
    static formatDate(date) {
        return date.toISOString().split('T')[0];
    }
    
    static formatDateTime(date) {
        return date.toISOString().replace('T', ' ').substr(0, 19);
    }
    
    static getRelativeTime(date) {
        const now = new Date();
        const diffMs = now - new Date(date);
        const diffSecs = Math.floor(diffMs / 1000);
        const diffMins = Math.floor(diffSecs / 60);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);
        
        if (diffSecs < 60) return 'just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        
        return this.formatDate(new Date(date));
    }
    
    static isSameDay(date1, date2) {
        const d1 = new Date(date1);
        const d2 = new Date(date2);
        
        return d1.getFullYear() === d2.getFullYear() &&
               d1.getMonth() === d2.getMonth() &&
               d1.getDate() === d2.getDate();
    }
}

export class ValidationHelpers {
    static isValidMoodScore(score) {
        return Number.isInteger(score) && score >= 1 && score <= 10;
    }
    
    static isValidHabitName(name) {
        return typeof name === 'string' && 
               name.length >= 2 && 
               name.length <= 50 &&
               /^[a-zA-Z0-9\s\-_]+$/.test(name);
    }
    
    static isValidInterest(interest) {
        return typeof interest === 'string' && 
               interest.length >= 2 && 
               interest.length <= 30 &&
               !interest.includes(',');
    }
    
    static isValidMessage(text) {
        return typeof text === 'string' && 
               text.length > 0 && 
               text.length <= 1000;
    }
}