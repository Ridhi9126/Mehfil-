// Application Constants

export const APP_CONFIG = {
    NAME: 'Mehfil',
    TAGLINE: 'Mehfil mein aapka swagat hai',
    VERSION: '1.0.0',
    DESCRIPTION: 'Your personal space for growth and connection',
    SUPPORT_EMAIL: 'support@mehfil.app'
};

export const API_ENDPOINTS = {
    AUTH: {
        LOGIN: '/api/auth/login',
        SIGNUP: '/api/auth/signup',
        LOGOUT: '/api/auth/logout',
        FORGOT_PASSWORD: '/api/auth/forgot-password'
    },
    USERS: {
        PROFILE: '/api/users/profile',
        CONNECTIONS: '/api/users/connections',
        SUGGESTIONS: '/api/users/suggestions',
        STATS: '/api/users/stats'
    },
    MOOD: {
        ENTRY: '/api/mood/entry',
        STATS: '/api/mood/stats',
        HISTORY: '/api/mood/history'
    },
    HABITS: {
        LIST: '/api/habits',
        ADD: '/api/habits',
        COMPLETE: '/api/habits/:habitName/complete',
        STATS: '/api/habits/stats',
        RECOMMENDATIONS: '/api/habits/recommendations'
    },
    ACHIEVEMENTS: {
        LIST: '/api/achievements',
        UNLOCKED: '/api/achievements/unlocked',
        PROGRESS: '/api/achievements/progress',
        LEADERBOARD: '/api/achievements/leaderboard'
    },
    CHAT: {
        CONVERSATIONS: '/api/chat/conversations',
        MESSAGES: '/api/chat/conversations/:conversationId/messages',
        SEND_MESSAGE: '/api/chat/conversations/:conversationId/messages',
        START_CONVERSATION: '/api/chat/conversations',
        MARK_READ: '/api/chat/conversations/:conversationId/read',
        COMMUNITIES: '/api/chat/communities'
    },
    AFFIRMATIONS: {
        DAILY: '/api/affirmations/daily',
        PROMPT: '/api/affirmations/prompt',
        LIST: '/api/affirmations/list',
        FAVORITES: '/api/affirmations/favorites',
        CUSTOM: '/api/affirmations/custom'
    },
    HEALTH: '/api/health'
};

export const MOOD_CONFIG = {
    MIN_SCORE: 1,
    MAX_SCORE: 10,
    SCORE_LABELS: {
        1: { label: 'Awful', emoji: '😠', color: '#e53e3e' },
        2: { label: 'Bad', emoji: '😞', color: '#dd6b20' },
        3: { label: 'Okay', emoji: '😐', color: '#d69e2e' },
        4: { label: 'Neutral', emoji: '😊', color: '#38a169' },
        5: { label: 'Fine', emoji: '😊', color: '#38a169' },
        6: { label: 'Good', emoji: '😄', color: '#68d391' },
        7: { label: 'Great', emoji: '😄', color: '#68d391' },
        8: { label: 'Excellent', emoji: '😁', color: '#48bb78' },
        9: { label: 'Amazing', emoji: '😁', color: '#48bb78' },
        10: { label: 'Perfect', emoji: '🤩', color: '#38a169' }
    },
    DESCRIPTIONS: {
        1: "You're having a really tough time. Remember, it's okay to not be okay.",
        2: "Things feel heavy right now. Be gentle with yourself.",
        3: "You're managing through challenges. Stay strong!",
        4: "You're finding your balance. Keep going!",
        5: "You're in a stable place. Enjoy the calm.",
        6: "Things are looking up! Celebrate the small wins.",
        7: "You're doing great! Your positive energy is showing.",
        8: "Wonderful! You're radiating good vibes today.",
        9: "Amazing! You're truly shining right now.",
        10: "Perfect! You're at your absolute best. Soak it in!"
    }
};

export const HABIT_CATEGORIES = {
    HEALTH: {
        id: 'health',
        name: 'Health & Fitness',
        color: '#48bb78',
        icon: '💪',
        examples: ['Morning Exercise', 'Evening Walk', 'Yoga', 'Meditation']
    },
    PERSONAL_GROWTH: {
        id: 'personal_growth',
        name: 'Personal Growth',
        color: '#667eea',
        icon: '🌱',
        examples: ['Reading', 'Learning', 'Journaling', 'Skill Development']
    },
    PRODUCTIVITY: {
        id: 'productivity',
        name: 'Productivity',
        color: '#ed8936',
        icon: '⚡',
        examples: ['Planning', 'Goal Setting', 'Time Management', 'Task Completion']
    },
    RELATIONSHIPS: {
        id: 'relationships',
        name: 'Relationships',
        color: '#f56565',
        icon: '👥',
        examples: ['Family Time', 'Friend Check-ins', 'Social Activities', 'Networking']
    },
    MINDFULNESS: {
        id: 'mindfulness',
        name: 'Mindfulness',
        color: '#9f7aea',
        icon: '🧘',
        examples: ['Meditation', 'Breathing Exercises', 'Gratitude Practice', 'Digital Detox']
    },
    LEARNING: {
        id: 'learning',
        name: 'Learning',
        color: '#4299e1',
        icon: '📚',
        examples: ['Reading', 'Online Courses', 'Language Practice', 'Research']
    },
    CREATIVITY: {
        id: 'creativity',
        name: 'Creativity',
        color: '#ed64a6',
        icon: '🎨',
        examples: ['Writing', 'Drawing', 'Music', 'Crafting']
    },
    FINANCE: {
        id: 'finance',
        name: 'Finance',
        color: '#38b2ac',
        icon: '💰',
        examples: ['Budgeting', 'Saving', 'Investment Tracking', 'Expense Logging']
    },
    OTHER: {
        id: 'other',
        name: 'Other',
        color: '#a0aec0',
        icon: '📝',
        examples: ['Custom Habits', 'Personal Projects', 'Miscellaneous']
    }
};

export const INTEREST_CATEGORIES = {
    ARTS: [
        'Painting', 'Drawing', 'Photography', 'Writing', 'Music', 
        'Dance', 'Theater', 'Sculpture', 'Pottery', 'Digital Art'
    ],
    SPORTS: [
        'Running', 'Yoga', 'Gym', 'Swimming', 'Cycling', 
        'Team Sports', 'Martial Arts', 'Hiking', 'Dancing', 'Tennis'
    ],
    LEARNING: [
        'Reading', 'Languages', 'Coding', 'Science', 'History', 
        'Philosophy', 'Mathematics', 'Psychology', 'Economics', 'Politics'
    ],
    NATURE: [
        'Gardening', 'Hiking', 'Bird Watching', 'Camping', 'Conservation',
        'Animal Care', 'Farming', 'Ecology', 'Astronomy', 'Weather'
    ],
    CREATIVE: [
        'Cooking', 'Baking', 'Crafts', 'DIY', 'Design',
        'Writing', 'Blogging', 'Podcasting', 'Video Editing', 'Graphic Design'
    ],
    WELLNESS: [
        'Meditation', 'Yoga', 'Mindfulness', 'Nutrition', 'Self-care',
        'Mental Health', 'Fitness', 'Wellbeing', 'Therapy', 'Counseling'
    ],
    SOCIAL: [
        'Volunteering', 'Community Service', 'Social Events', 'Networking',
        'Public Speaking', 'Leadership', 'Mentoring', 'Coaching'
    ],
    ENTERTAINMENT: [
        'Movies', 'Gaming', 'TV Shows', 'Music', 'Podcasts',
        'Theater', 'Concerts', 'Books', 'Comics', 'Anime'
    ],
    TECHNOLOGY: [
        'Programming', 'AI', 'Robotics', 'Gadgets', 'Web Development',
        'Mobile Apps', 'Data Science', 'Cybersecurity', 'Blockchain'
    ]
};

export const ACHIEVEMENT_CATEGORIES = {
    MOOD: {
        id: 'mood',
        name: 'Mood Tracking',
        icon: '😊',
        color: '#667eea',
        description: 'Achievements related to mood tracking and emotional awareness'
    },
    HABITS: {
        id: 'habits',
        name: 'Habit Building',
        icon: '💪',
        color: '#48bb78',
        description: 'Achievements for building and maintaining positive habits'
    },
    SOCIAL: {
        id: 'social',
        name: 'Social',
        icon: '👥',
        color: '#ed8936',
        description: 'Achievements for connecting with others and building community'
    },
    JOURNAL: {
        id: 'journal',
        name: 'Journaling',
        icon: '📖',
        color: '#9f7aea',
        description: 'Achievements for consistent journaling and self-reflection'
    },
    GENERAL: {
        id: 'general',
        name: 'General',
        icon: '⭐',
        color: '#ecc94b',
        description: 'General achievements and milestones'
    }
};

export const THEMES = {
    LIGHT: {
        id: 'light',
        name: 'Light',
        colors: {
            primary: '#ffffff',
            secondary: '#f7fafc',
            tertiary: '#edf2f7',
            text: '#2d3748',
            textSecondary: '#4a5568',
            textMuted: '#718096',
            accent: '#667eea',
            border: '#e2e8f0'
        }
    },
    DARK: {
        id: 'dark',
        name: 'Dark',
        colors: {
            primary: '#1a202c',
            secondary: '#2d3748',
            tertiary: '#4a5568',
            text: '#f7fafc',
            textSecondary: '#e2e8f0',
            textMuted: '#a0aec0',
            accent: '#7f9cf5',
            border: '#4a5568'
        }
    },
    BLUE: {
        id: 'blue',
        name: 'Blue',
        colors: {
            primary: '#ebf8ff',
            secondary: '#bee3f8',
            tertiary: '#90cdf4',
            text: '#2a4365',
            textSecondary: '#2c5282',
            textMuted: '#4a5568',
            accent: '#3182ce',
            border: '#bee3f8'
        }
    },
    GREEN: {
        id: 'green',
        name: 'Green',
        colors: {
            primary: '#f0fff4',
            secondary: '#c6f6d5',
            tertiary: '#9ae6b4',
            text: '#22543d',
            textSecondary: '#276749',
            textMuted: '#4a5568',
            accent: '#38a169',
            border: '#c6f6d5'
        }
    },
    PURPLE: {
        id: 'purple',
        name: 'Purple',
        colors: {
            primary: '#faf5ff',
            secondary: '#e9d8fd',
            tertiary: '#d6bcfa',
            text: '#44337a',
            textSecondary: '#553c9a',
            textMuted: '#4a5568',
            accent: '#805ad5',
            border: '#e9d8fd'
        }
    }
};

export const AFFIRMATION_CATEGORIES = {
    EMPOWERMENT: {
        id: 'empowerment',
        name: 'Empowerment',
        icon: '💪',
        examples: [
            'You are capable of amazing things',
            'Your potential is limitless',
            'You have the power to create change'
        ]
    },
    WELLBEING: {
        id: 'wellbeing',
        name: 'Wellbeing',
        icon: '😊',
        examples: [
            'You deserve happiness and peace',
            'Your wellbeing is important',
            'Take time to care for yourself'
        ]
    },
    GROWTH: {
        id: 'growth',
        name: 'Growth',
        icon: '🌱',
        examples: [
            'Every challenge helps you grow',
            'Progress, not perfection, is what matters',
            'You are constantly evolving'
        ]
    },
    MINDFULNESS: {
        id: 'mindfulness',
        name: 'Mindfulness',
        icon: '🧘',
        examples: [
            'Be present in this moment',
            'Breathe and release tension',
            'Focus on what you can control'
        ]
    },
    CONFIDENCE: {
        id: 'confidence',
        name: 'Confidence',
        icon: '⭐',
        examples: [
            'You are enough just as you are',
            'Believe in your abilities',
            'Your voice matters'
        ]
    },
    GRATITUDE: {
        id: 'gratitude',
        name: 'Gratitude',
        icon: '🙏',
        examples: [
            'Focus on what you are grateful for',
            'Appreciate the small joys in life',
            'Gratitude transforms ordinary days'
        ]
    },
    RESILIENCE: {
        id: 'resilience',
        name: 'Resilience',
        icon: '🛡️',
        examples: [
            'You are stronger than you think',
            'Challenges make you resilient',
            'You can handle whatever comes'
        ]
    }
};

export const PROMPT_CATEGORIES = {
    GRATITUDE: {
        id: 'gratitude',
        name: 'Gratitude',
        icon: '🙏',
        examples: [
            'What are you grateful for today?',
            'Who made a positive impact on you recently?',
            'What simple pleasure brought you joy?'
        ]
    },
    LEARNING: {
        id: 'learning',
        name: 'Learning',
        icon: '📚',
        examples: [
            'What did you learn about yourself today?',
            'What new insight did you gain?',
            'How have you grown recently?'
        ]
    },
    RESILIENCE: {
        id: 'resilience',
        name: 'Resilience',
        icon: '💪',
        examples: [
            'What challenge did you overcome?',
            'How did you show strength today?',
            'What difficult emotion did you navigate?'
        ]
    },
    EMOTIONAL: {
        id: 'emotional',
        name: 'Emotional',
        icon: '💭',
        examples: [
            'What emotions did you experience today?',
            'How are you really feeling right now?',
            'What made you feel alive today?'
        ]
    },
    REFLECTION: {
        id: 'reflection',
        name: 'Reflection',
        icon: '🔍',
        examples: [
            'What would you tell your younger self?',
            'How have your priorities changed?',
            'What patterns do you notice in your life?'
        ]
    },
    FUTURE: {
        id: 'future',
        name: 'Future',
        icon: '🎯',
        examples: [
            'What are you looking forward to?',
            'What goals are you working towards?',
            'How do you want to be remembered?'
        ]
    },
    RELATIONSHIPS: {
        id: 'relationships',
        name: 'Relationships',
        icon: '👥',
        examples: [
            'Who inspired you today?',
            'How did you connect with others?',
            'What relationship means the most to you?'
        ]
    }
};

export const ERROR_MESSAGES = {
    NETWORK: 'Network error. Please check your connection.',
    UNAUTHORIZED: 'Please log in to continue.',
    FORBIDDEN: 'You do not have permission to access this resource.',
    NOT_FOUND: 'The requested resource was not found.',
    SERVER_ERROR: 'Server error. Please try again later.',
    VALIDATION_ERROR: 'Please check your input and try again.',
    TIMEOUT: 'Request timed out. Please try again.',
    UNKNOWN: 'An unexpected error occurred.',
    
    // Auth specific
    INVALID_CREDENTIALS: 'Invalid email or password.',
    USER_EXISTS: 'An account with this email already exists.',
    WEAK_PASSWORD: 'Password must be at least 6 characters with uppercase, lowercase, and number.',
    INVALID_EMAIL: 'Please enter a valid email address.',
    
    // Mood specific
    INVALID_MOOD_SCORE: 'Mood score must be between 1 and 10.',
    
    // Habit specific
    INVALID_HABIT_NAME: 'Habit name must be 2-50 characters and contain only letters, numbers, and spaces.',
    HABIT_EXISTS: 'You already have a habit with this name.',
    
    // Profile specific
    INVALID_NAME: 'Name must be 2-50 characters and contain only letters and spaces.',
    INVALID_AGE: 'Age must be between 13 and 120.',
    INVALID_BIO: 'Bio cannot exceed 500 characters.'
};

export const SUCCESS_MESSAGES = {
    // Auth
    LOGIN_SUCCESS: 'Welcome back!',
    SIGNUP_SUCCESS: 'Account created successfully!',
    LOGOUT_SUCCESS: 'Logged out successfully.',
    PASSWORD_RESET: 'Password reset instructions sent to your email.',
    
    // Profile
    PROFILE_UPDATED: 'Profile updated successfully.',
    AVATAR_UPDATED: 'Profile picture updated.',
    
    // Mood
    MOOD_ADDED: 'Mood logged successfully!',
    MOOD_UPDATED: 'Mood entry updated.',
    MOOD_DELETED: 'Mood entry deleted.',
    
    // Habits
    HABIT_ADDED: 'Habit added successfully!',
    HABIT_COMPLETED: 'Habit completed! Great job!',
    HABIT_DELETED: 'Habit removed.',
    
    // Journal
    ENTRY_SAVED: 'Journal entry saved.',
    ENTRY_DELETED: 'Journal entry deleted.',
    
    // Connections
    CONNECTION_ADDED: 'Connection request sent!',
    CONNECTION_ACCEPTED: 'Connection accepted.',
    CONNECTION_REMOVED: 'Connection removed.',
    
    // Achievements
    ACHIEVEMENT_UNLOCKED: 'Achievement unlocked! 🎉',
    
    // Settings
    SETTINGS_SAVED: 'Settings saved successfully.',
    THEME_CHANGED: 'Theme updated.'
};

export const VALIDATION_RULES = {
    NAME: {
        MIN_LENGTH: 2,
        MAX_LENGTH: 50,
        PATTERN: /^[a-zA-Z\s\-'.]+$/
    },
    EMAIL: {
        PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },
    PASSWORD: {
        MIN_LENGTH: 6,
        PATTERN: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/
    },
    AGE: {
        MIN: 13,
        MAX: 120
    },
    BIO: {
        MAX_LENGTH: 500
    },
    MOOD_SCORE: {
        MIN: 1,
        MAX: 10
    },
    HABIT_NAME: {
        MIN_LENGTH: 2,
        MAX_LENGTH: 50,
        PATTERN: /^[a-zA-Z0-9\s\-_]+$/
    },
    INTEREST: {
        MIN_LENGTH: 2,
        MAX_LENGTH: 30,
        PATTERN: /^[a-zA-Z0-9\s\-]+$/
    },
    MESSAGE: {
        MAX_LENGTH: 1000
    },
    AFFIRMATION: {
        MAX_LENGTH: 200
    }
};

export const STORAGE_KEYS = {
    AUTH_TOKEN: 'mehfil_token',
    USER_DATA: 'mehfil_user',
    THEME: 'mehfil_theme',
    ACCENT_COLOR: 'mehfil_accent_color',
    JOURNAL_ENTRIES: 'mehfil_journal_entries',
    MOOD_ENTRIES: 'mehfil_mood_entries',
    HABITS: 'mehfil_habits',
    AFFIRMATION_PREFS: 'mehfil_affirmation_prefs',
    SETTINGS: 'mehfil_settings'
};

export const DEFAULT_VALUES = {
    USER: {
        name: '',
        email: '',
        gender: '',
        age: 25,
        role: '',
        interests: []
    },
    PROFILE: {
        bio: '',
        location: '',
        avatar: '',
        theme: 'light'
    },
    MOOD_ENTRY: {
        score: 5,
        notes: '',
        date: new Date().toISOString().split('T')[0]
    },
    HABIT: {
        name: '',
        category: 'other',
        reminder: false,
        reminderTime: '09:00'
    },
    JOURNAL_ENTRY: {
        title: '',
        content: '',
        mood: 5,
        tags: []
    }
};

export default {
    APP_CONFIG,
    API_ENDPOINTS,
    MOOD_CONFIG,
    HABIT_CATEGORIES,
    INTEREST_CATEGORIES,
    ACHIEVEMENT_CATEGORIES,
    THEMES,
    AFFIRMATION_CATEGORIES,
    PROMPT_CATEGORIES,
    ERROR_MESSAGES,
    SUCCESS_MESSAGES,
    VALIDATION_RULES,
    STORAGE_KEYS,
    DEFAULT_VALUES
};