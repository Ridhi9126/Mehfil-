import React, { createContext, useContext, useReducer, useEffect } from 'react';

const AppContext = createContext();

// Initial state
const initialState = {
    theme: 'light',
    notifications: [],
    isLoading: false,
    currentView: 'home',
    userData: null,
    moodData: [],
    habitData: [],
    achievementData: [],
    chatData: [],
    // UI state
    sidebarOpen: true,
    mobileMenuOpen: false,
    modals: {
        achievement: null,
        profile: false,
        settings: false
    }
};

// Action types
const ACTION_TYPES = {
    SET_THEME: 'SET_THEME',
    SET_LOADING: 'SET_LOADING',
    SET_CURRENT_VIEW: 'SET_CURRENT_VIEW',
    SET_USER_DATA: 'SET_USER_DATA',
    SET_MOOD_DATA: 'SET_MOOD_DATA',
    SET_HABIT_DATA: 'SET_HABIT_DATA',
    SET_ACHIEVEMENT_DATA: 'SET_ACHIEVEMENT_DATA',
    SET_CHAT_DATA: 'SET_CHAT_DATA',
    ADD_NOTIFICATION: 'ADD_NOTIFICATION',
    REMOVE_NOTIFICATION: 'REMOVE_NOTIFICATION',
    TOGGLE_SIDEBAR: 'TOGGLE_SIDEBAR',
    TOGGLE_MOBILE_MENU: 'TOGGLE_MOBILE_MENU',
    OPEN_MODAL: 'OPEN_MODAL',
    CLOSE_MODAL: 'CLOSE_MODAL',
    UPDATE_USER_STATS: 'UPDATE_USER_STATS'
};

// Reducer
function appReducer(state, action) {
    switch (action.type) {
        case ACTION_TYPES.SET_THEME:
            return {
                ...state,
                theme: action.payload
            };
            
        case ACTION_TYPES.SET_LOADING:
            return {
                ...state,
                isLoading: action.payload
            };
            
        case ACTION_TYPES.SET_CURRENT_VIEW:
            return {
                ...state,
                currentView: action.payload
            };
            
        case ACTION_TYPES.SET_USER_DATA:
            return {
                ...state,
                userData: action.payload
            };
            
        case ACTION_TYPES.SET_MOOD_DATA:
            return {
                ...state,
                moodData: action.payload
            };
            
        case ACTION_TYPES.SET_HABIT_DATA:
            return {
                ...state,
                habitData: action.payload
            };
            
        case ACTION_TYPES.SET_ACHIEVEMENT_DATA:
            return {
                ...state,
                achievementData: action.payload
            };
            
        case ACTION_TYPES.SET_CHAT_DATA:
            return {
                ...state,
                chatData: action.payload
            };
            
        case ACTION_TYPES.ADD_NOTIFICATION:
            return {
                ...state,
                notifications: [
                    ...state.notifications,
                    {
                        id: Date.now(),
                        ...action.payload
                    }
                ]
            };
            
        case ACTION_TYPES.REMOVE_NOTIFICATION:
            return {
                ...state,
                notifications: state.notifications.filter(
                    notification => notification.id !== action.payload
                )
            };
            
        case ACTION_TYPES.TOGGLE_SIDEBAR:
            return {
                ...state,
                sidebarOpen: !state.sidebarOpen
            };
            
        case ACTION_TYPES.TOGGLE_MOBILE_MENU:
            return {
                ...state,
                mobileMenuOpen: !state.mobileMenuOpen
            };
            
        case ACTION_TYPES.OPEN_MODAL:
            return {
                ...state,
                modals: {
                    ...state.modals,
                    [action.payload]: true
                }
            };
            
        case ACTION_TYPES.CLOSE_MODAL:
            return {
                ...state,
                modals: {
                    ...state.modals,
                    [action.payload]: false
                }
            };
            
        case ACTION_TYPES.UPDATE_USER_STATS:
            return {
                ...state,
                userData: {
                    ...state.userData,
                    stats: action.payload
                }
            };
            
        default:
            return state;
    }
}

// Context Provider
export function AppProvider({ children }) {
    const [state, dispatch] = useReducer(appReducer, initialState);

    // Load theme from localStorage on mount
    useEffect(() => {
        const savedTheme = localStorage.getItem('mehfil_theme');
        if (savedTheme) {
            dispatch({ type: ACTION_TYPES.SET_THEME, payload: savedTheme });
        }
    }, []);

    // Save theme to localStorage when it changes
    useEffect(() => {
        localStorage.setItem('mehfil_theme', state.theme);
        document.documentElement.setAttribute('data-theme', state.theme);
    }, [state.theme]);

    // Actions
    const actions = {
        setTheme: (theme) => dispatch({ type: ACTION_TYPES.SET_THEME, payload: theme }),
        
        setLoading: (loading) => dispatch({ type: ACTION_TYPES.SET_LOADING, payload: loading }),
        
        setCurrentView: (view) => dispatch({ type: ACTION_TYPES.SET_CURRENT_VIEW, payload: view }),
        
        setUserData: (data) => dispatch({ type: ACTION_TYPES.SET_USER_DATA, payload: data }),
        
        setMoodData: (data) => dispatch({ type: ACTION_TYPES.SET_MOOD_DATA, payload: data }),
        
        setHabitData: (data) => dispatch({ type: ACTION_TYPES.SET_HABIT_DATA, payload: data }),
        
        setAchievementData: (data) => dispatch({ type: ACTION_TYPES.SET_ACHIEVEMENT_DATA, payload: data }),
        
        setChatData: (data) => dispatch({ type: ACTION_TYPES.SET_CHAT_DATA, payload: data }),
        
        addNotification: (notification) => {
            dispatch({ type: ACTION_TYPES.ADD_NOTIFICATION, payload: notification });
            
            // Auto-remove notification after 5 seconds
            if (!notification.persistent) {
                setTimeout(() => {
                    actions.removeNotification(notification.id);
                }, 5000);
            }
        },
        
        removeNotification: (id) => dispatch({ type: ACTION_TYPES.REMOVE_NOTIFICATION, payload: id }),
        
        toggleSidebar: () => dispatch({ type: ACTION_TYPES.TOGGLE_SIDEBAR }),
        
        toggleMobileMenu: () => dispatch({ type: ACTION_TYPES.TOGGLE_MOBILE_MENU }),
        
        openModal: (modalName) => dispatch({ type: ACTION_TYPES.OPEN_MODAL, payload: modalName }),
        
        closeModal: (modalName) => dispatch({ type: ACTION_TYPES.CLOSE_MODAL, payload: modalName }),
        
        updateUserStats: (stats) => dispatch({ type: ACTION_TYPES.UPDATE_USER_STATS, payload: stats }),
        
        // Composite actions
        showSuccess: (message) => actions.addNotification({
            type: 'success',
            title: 'Success',
            message
        }),
        
        showError: (message) => actions.addNotification({
            type: 'error',
            title: 'Error',
            message
        }),
        
        showAchievement: (achievement) => {
            actions.addNotification({
                type: 'achievement',
                title: 'Achievement Unlocked!',
                message: achievement.name,
                achievement,
                persistent: true
            });
            actions.openModal('achievement');
        }
    };

    const value = {
        ...state,
        ...actions
    };

    return (
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    );
}

// Custom hook to use app context
export function useApp() {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useApp must be used within an AppProvider');
    }
    return context;
}