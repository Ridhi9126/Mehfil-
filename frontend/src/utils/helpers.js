// Utility helper functions

import { 
    MOOD_CONFIG, 
    THEMES, 
    STORAGE_KEYS,
    VALIDATION_RULES,
    ERROR_MESSAGES 
} from './constants.js';

/**
 * Format date to readable string
 */
export const formatDate = (date, options = {}) => {
    const defaultOptions = {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        ...options
    };
    
    return new Date(date).toLocaleDateString('en-US', defaultOptions);
};

/**
 * Format time to readable string
 */
export const formatTime = (date, options = {}) => {
    const defaultOptions = {
        hour: '2-digit',
        minute: '2-digit',
        ...options
    };
    
    return new Date(date).toLocaleTimeString('en-US', defaultOptions);
};

/**
 * Get relative time (e.g., "2 hours ago")
 */
export const getRelativeTime = (date) => {
    const now = new Date();
    const target = new Date(date);
    const diffMs = now - target;
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffSecs < 60) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return formatDate(date);
};

/**
 * Get mood information by score
 */
export const getMoodInfo = (score) => {
    return MOOD_CONFIG.SCORE_LABELS[score] || MOOD_CONFIG.SCORE_LABELS[5];
};

/**
 * Get mood description by score
 */
export const getMoodDescription = (score) => {
    return MOOD_CONFIG.DESCRIPTIONS[score] || MOOD_CONFIG.DESCRIPTIONS[5];
};

/**
 * Calculate average mood from array of mood entries
 */
export const calculateAverageMood = (moodEntries) => {
    if (!moodEntries || moodEntries.length === 0) return 0;
    
    const sum = moodEntries.reduce((total, entry) => total + entry.score, 0);
    return Math.round((sum / moodEntries.length) * 10) / 10;
};

/**
 * Calculate streak from array of dates
 */
export const calculateStreak = (dates) => {
    if (!dates || dates.length === 0) return 0;
    
    // Sort dates in descending order
    const sortedDates = dates
        .map(date => new Date(date))
        .sort((a, b) => b - a);
    
    let streak = 1;
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    // Check if most recent date is today or yesterday
    const mostRecent = sortedDates[0];
    if (mostRecent.toDateString() !== today.toDateString() && 
        mostRecent.toDateString() !== yesterday.toDateString()) {
        return 0;
    }
    
    // Count consecutive days
    for (let i = 1; i < sortedDates.length; i++) {
        const current = sortedDates[i];
        const previous = sortedDates[i - 1];
        
        const diffTime = Math.abs(previous - current);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
            streak++;
        } else {
            break;
        }
    }
    
    return streak;
};

/**
 * Generate random color based on string
 */
export const generateColorFromString = (str) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    const hue = hash % 360;
    return `hsl(${hue}, 70%, 60%)`;
};

/**
 * Debounce function for performance
 */
export const debounce = (func, wait, immediate = false) => {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            timeout = null;
            if (!immediate) func(...args);
        };
        const callNow = immediate && !timeout;
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
        if (callNow) func(...args);
    };
};

/**
 * Throttle function for performance
 */
export const throttle = (func, limit) => {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
};

/**
 * Deep clone object
 */
export const deepClone = (obj) => {
    if (obj === null || typeof obj !== 'object') return obj;
    if (obj instanceof Date) return new Date(obj);
    if (obj instanceof Array) return obj.map(item => deepClone(item));
    if (obj instanceof Object) {
        const clonedObj = {};
        for (const key in obj) {
            if (obj.hasOwnProperty(key)) {
                clonedObj[key] = deepClone(obj[key]);
            }
        }
        return clonedObj;
    }
};

/**
 * Safe JSON parse with fallback
 */
export const safeJSONParse = (str, fallback = null) => {
    try {
        return JSON.parse(str);
    } catch {
        return fallback;
    }
};

/**
 * Safe JSON stringify
 */
export const safeJSONStringify = (obj, fallback = '{}') => {
    try {
        return JSON.stringify(obj);
    } catch {
        return fallback;
    }
};

/**
 * Get initials from name
 */
export const getInitials = (name) => {
    if (!name) return 'U';
    
    return name
        .split(' ')
        .map(part => part.charAt(0).toUpperCase())
        .join('')
        .slice(0, 2);
};

/**
 * Capitalize first letter of each word
 */
export const capitalizeWords = (str) => {
    if (!str) return '';
    
    return str
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
};

/**
 * Truncate text with ellipsis
 */
export const truncateText = (text, maxLength) => {
    if (!text || text.length <= maxLength) return text;
    
    return text.substr(0, maxLength - 3) + '...';
};

/**
 * Generate unique ID
 */
export const generateId = (prefix = '') => {
    const timestamp = Date.now().toString(36);
    const random = Math.random().toString(36).substr(2, 5);
    return `${prefix}${timestamp}${random}`;
};

/**
 * Format file size
 */
export const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Check if value is empty
 */
export const isEmpty = (value) => {
    if (value === null || value === undefined) return true;
    if (typeof value === 'string') return value.trim().length === 0;
    if (Array.isArray(value)) return value.length === 0;
    if (typeof value === 'object') return Object.keys(value).length === 0;
    return false;
};

/**
 * Sleep function for async operations
 */
export const sleep = (ms) => {
    return new Promise(resolve => setTimeout(resolve, ms));
};

/**
 * Group array by key
 */
export const groupBy = (array, key) => {
    return array.reduce((groups, item) => {
        const group = item[key];
        if (!groups[group]) {
            groups[group] = [];
        }
        groups[group].push(item);
        return groups;
    }, {});
};

/**
 * Sort array by key
 */
export const sortBy = (array, key, order = 'asc') => {
    return array.slice().sort((a, b) => {
        if (order === 'asc') {
            return a[key] > b[key] ? 1 : -1;
        } else {
            return a[key] < b[key] ? 1 : -1;
        }
    });
};

/**
 * Filter unique values from array
 */
export const unique = (array, key = null) => {
    if (key) {
        const seen = new Set();
        return array.filter(item => {
            const value = item[key];
            if (seen.has(value)) {
                return false;
            }
            seen.add(value);
            return true;
        });
    } else {
        return [...new Set(array)];
    }
};

/**
 * Calculate percentage
 */
export const calculatePercentage = (value, total) => {
    if (total === 0) return 0;
    return Math.round((value / total) * 100);
};

/**
 * Get current theme from localStorage
 */
export const getCurrentTheme = () => {
    return localStorage.getItem(STORAGE_KEYS.THEME) || 'light';
};

/**
 * Apply theme to document
 */
export const applyTheme = (themeId) => {
    const theme = THEMES[themeId.toUpperCase()] || THEMES.LIGHT;
    
    // Set CSS custom properties
    const root = document.documentElement;
    Object.entries(theme.colors).forEach(([key, value]) => {
        root.style.setProperty(`--${key}`, value);
    });
    
    // Set data attribute for CSS selectors
    root.setAttribute('data-theme', themeId);
    
    // Save to localStorage
    localStorage.setItem(STORAGE_KEYS.THEME, themeId);
};

/**
 * Get error message from error object
 */
export const getErrorMessage = (error) => {
    if (typeof error === 'string') return error;
    if (error?.message) return error.message;
    if (error?.response?.data?.error) return error.response.data.error;
    return ERROR_MESSAGES.UNKNOWN;
};

/**
 * Format number with commas
 */
export const formatNumber = (number) => {
    return new Intl.NumberFormat('en-US').format(number);
};

/**
 * Generate random number in range
 */
export const randomInRange = (min, max) => {
    return Math.floor(Math.random() * (max - min + 1)) + min;
};

/**
 * Shuffle array (Fisher-Yates algorithm)
 */
export const shuffleArray = (array) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
};

/**
 * Check if device is mobile
 */
export const isMobileDevice = () => {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
};

/**
 * Check if device is iOS
 */
export const isIOS = () => {
    return /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
};

/**
 * Check if device is Android
 */
export const isAndroid = () => {
    return /Android/.test(navigator.userAgent);
};

/**
 * Copy text to clipboard
 */
export const copyToClipboard = async (text) => {
    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
        } else {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = text;
            textArea.style.position = 'fixed';
            textArea.style.left = '-999999px';
            textArea.style.top = '-999999px';
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
        }
        return true;
    } catch (error) {
        console.error('Failed to copy text:', error);
        return false;
    }
};

/**
 * Download data as file
 */
export const downloadFile = (data, filename, type = 'text/plain') => {
    const blob = new Blob([data], { type });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};

/**
 * Parse CSV string to array of objects
 */
export const parseCSV = (csvString, delimiter = ',') => {
    const lines = csvString.split('\n').filter(line => line.trim());
    if (lines.length < 2) return [];
    
    const headers = lines[0].split(delimiter).map(header => header.trim());
    
    return lines.slice(1).map(line => {
        const values = line.split(delimiter).map(value => value.trim());
        const obj = {};
        headers.forEach((header, index) => {
            obj[header] = values[index] || '';
        });
        return obj;
    });
};

/**
 * Convert array of objects to CSV string
 */
export const convertToCSV = (data, delimiter = ',') => {
    if (!data || data.length === 0) return '';
    
    const headers = Object.keys(data[0]);
    const csvLines = [
        headers.join(delimiter),
        ...data.map(row => 
            headers.map(header => 
                `"${String(row[header] || '').replace(/"/g, '""')}"`
            ).join(delimiter)
        )
    ];
    
    return csvLines.join('\n');
};

export default {
    formatDate,
    formatTime,
    getRelativeTime,
    getMoodInfo,
    getMoodDescription,
    calculateAverageMood,
    calculateStreak,
    generateColorFromString,
    debounce,
    throttle,
    deepClone,
    safeJSONParse,
    safeJSONStringify,
    getInitials,
    capitalizeWords,
    truncateText,
    generateId,
    formatFileSize,
    isEmpty,
    sleep,
    groupBy,
    sortBy,
    unique,
    calculatePercentage,
    getCurrentTheme,
    applyTheme,
    getErrorMessage,
    formatNumber,
    randomInRange,
    shuffleArray,
    isMobileDevice,
    isIOS,
    isAndroid,
    copyToClipboard,
    downloadFile,
    parseCSV,
    convertToCSV
};