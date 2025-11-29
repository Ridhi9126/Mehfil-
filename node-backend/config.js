export const config = {
    // Server configuration
    server: {
        port: process.env.PORT || 3001,
        env: process.env.NODE_ENV || 'development'
    },
    
    // C++ library configuration
    cpp: {
        libraryPath: process.env.CPP_LIB_PATH || '../cpp-backend/build/libmehfil.so',
        debug: process.env.CPP_DEBUG === 'true'
    },
    
    // Application settings
    app: {
        name: 'Mehfil Social Network',
        version: '1.0.0',
        tagline: 'Mehfil mein aapka swagat hai',
        sessionTimeout: 24 * 60 * 60 * 1000 // 24 hours
    },
    
    // Feature flags
    features: {
        enableMoodTracking: true,
        enableHabitTracking: true,
        enableAchievements: true,
        enableChat: true,
        enableAffirmations: true
    },
    
    // Default data
    defaults: {
        affirmations: [
            "You are capable of amazing things.",
            "Your potential is limitless.",
            "Today is a new opportunity.",
            "You deserve happiness and peace.",
            "Progress, not perfection, is what matters."
        ],
        prompts: [
            "What made you smile today?",
            "What challenge did you overcome?",
            "What are you grateful for today?",
            "What did you learn about yourself?",
            "How did you take care of yourself today?"
        ],
        interests: [
            "Reading", "Writing", "Music", "Art", "Sports",
            "Cooking", "Travel", "Photography", "Gardening",
            "Meditation", "Yoga", "Dancing", "Gaming", "Movies"
        ]
    }
};

export default config;