export const ACHIEVEMENT_CATEGORIES = {
    MOOD: 'mood',
    HABITS: 'habits',
    SOCIAL: 'social',
    JOURNAL: 'journal',
    GENERAL: 'general'
};

export const MOOD_SCORES = {
    MIN: 1,
    MAX: 10,
    LABELS: {
        1: 'Very Low',
        2: 'Low',
        3: 'Somewhat Low',
        4: 'Below Average',
        5: 'Average',
        6: 'Above Average',
        7: 'Good',
        8: 'Very Good',
        9: 'Excellent',
        10: 'Perfect'
    }
};

export const HABIT_CATEGORIES = [
    'Health & Fitness',
    'Personal Growth',
    'Productivity',
    'Relationships',
    'Mindfulness',
    'Learning',
    'Creativity',
    'Finance',
    'Other'
];

export const INTEREST_CATEGORIES = {
    ARTS: ['Painting', 'Drawing', 'Photography', 'Writing', 'Music', 'Dance', 'Theater'],
    SPORTS: ['Running', 'Yoga', 'Gym', 'Swimming', 'Cycling', 'Team Sports', 'Martial Arts'],
    LEARNING: ['Reading', 'Languages', 'Coding', 'Science', 'History', 'Philosophy'],
    NATURE: ['Gardening', 'Hiking', 'Bird Watching', 'Camping', 'Conservation'],
    CREATIVE: ['Cooking', 'Baking', 'Crafts', 'DIY', 'Design', 'Writing'],
    WELLNESS: ['Meditation', 'Yoga', 'Mindfulness', 'Nutrition', 'Self-care'],
    SOCIAL: ['Volunteering', 'Community Service', 'Social Events', 'Networking'],
    ENTERTAINMENT: ['Movies', 'Gaming', 'TV Shows', 'Music', 'Podcasts']
};

export const THEMES = {
    LIGHT: 'light',
    DARK: 'dark',
    BLUE: 'blue',
    GREEN: 'green',
    PURPLE: 'purple'
};

export const AFFIRMATION_CATEGORIES = [
    'empowerment',
    'wellbeing',
    'growth',
    'mindfulness',
    'confidence',
    'gratitude',
    'resilience'
];

export const PROMPT_CATEGORIES = [
    'gratitude',
    'learning',
    'resilience',
    'emotional',
    'reflection',
    'future',
    'relationships'
];

export const ERROR_MESSAGES = {
    UNAUTHORIZED: 'Authentication required',
    FORBIDDEN: 'Access denied',
    NOT_FOUND: 'Resource not found',
    VALIDATION_FAILED: 'Validation failed',
    SERVER_ERROR: 'Internal server error',
    RATE_LIMITED: 'Too many requests',
    MAINTENANCE: 'Service under maintenance'
};

export const SUCCESS_MESSAGES = {
    USER_CREATED: 'User created successfully',
    LOGIN_SUCCESS: 'Login successful',
    LOGOUT_SUCCESS: 'Logout successful',
    PROFILE_UPDATED: 'Profile updated successfully',
    MOOD_ADDED: 'Mood entry added successfully',
    HABIT_ADDED: 'Habit added successfully',
    HABIT_COMPLETED: 'Habit completed successfully',
    MESSAGE_SENT: 'Message sent successfully',
    ACHIEVEMENT_UNLOCKED: 'Achievement unlocked!'
};

export const DEFAULT_CONFIG = {
    SESSION_TIMEOUT: 24 * 60 * 60 * 1000, // 24 hours
    PASSWORD_MIN_LENGTH: 6,
    MOOD_HISTORY_DAYS: 30,
    HABIT_STREAK_WARNING: 3, // Warn when streak is about to break
    ACHIEVEMENT_CHECK_INTERVAL: 60 * 60 * 1000, // 1 hour
    CHAT_MESSAGE_LIMIT: 1000,
    MAX_INTERESTS: 10
};

export default {
    ACHIEVEMENT_CATEGORIES,
    MOOD_SCORES,
    HABIT_CATEGORIES,
    INTEREST_CATEGORIES,
    THEMES,
    AFFIRMATION_CATEGORIES,
    PROMPT_CATEGORIES,
    ERROR_MESSAGES,
    SUCCESS_MESSAGES,
    DEFAULT_CONFIG
};