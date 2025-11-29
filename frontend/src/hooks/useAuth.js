import { useState, useEffect, useCallback } from 'react';
import { useAuth as useAuthContext } from '../contexts/AuthContext';

/**
 * Custom hook for authentication-related functionality
 * @returns {Object} - Authentication state and methods
 */
export function useAuth() {
    const { 
        user, 
        loading, 
        login, 
        signup, 
        logout, 
        forgotPassword 
    } = useAuthContext();

    const [authState, setAuthState] = useState({
        isAuthenticated: false,
        user: null,
        loading: true
    });

    // Update auth state when context changes
    useEffect(() => {
        setAuthState({
            isAuthenticated: !!user,
            user,
            loading
        });
    }, [user, loading]);

    /**
     * Enhanced login with validation
     */
    const enhancedLogin = useCallback(async (credentials) => {
        const { email, password } = credentials;
        
        // Basic validation
        if (!email || !password) {
            throw new Error('Email and password are required');
        }

        if (!isValidEmail(email)) {
            throw new Error('Please enter a valid email address');
        }

        if (password.length < 6) {
            throw new Error('Password must be at least 6 characters long');
        }

        return await login(credentials);
    }, [login]);

    /**
     * Enhanced signup with validation
     */
    const enhancedSignup = useCallback(async (userData) => {
        const { name, email, password, age, interests } = userData;

        // Validation
        const errors = [];

        if (!name || name.length < 2) {
            errors.push('Name must be at least 2 characters long');
        }

        if (!isValidEmail(email)) {
            errors.push('Please enter a valid email address');
        }

        if (password.length < 6) {
            errors.push('Password must be at least 6 characters long');
        }

        if (!age || age < 13 || age > 120) {
            errors.push('Age must be between 13 and 120');
        }

        if (!interests || interests.length === 0) {
            errors.push('Please select at least one interest');
        }

        if (errors.length > 0) {
            throw new Error(errors.join(', '));
        }

        return await signup(userData);
    }, [signup]);

    /**
     * Check if user has specific role or permission
     */
    const hasRole = useCallback((role) => {
        if (!user?.role) return false;
        return user.role.toLowerCase().includes(role.toLowerCase());
    }, [user]);

    /**
     * Check if user can access a specific feature
     */
    const canAccess = useCallback((feature) => {
        if (!user) return false;

        // Feature-based access control
        const featureAccess = {
            'mood-tracking': true, // All users can track mood
            'habit-tracking': true, // All users can track habits
            'premium-features': hasRole('premium') || hasRole('admin'),
            'admin-dashboard': hasRole('admin'),
            'community-chat': true,
            'export-data': hasRole('premium') || hasRole('admin')
        };

        return featureAccess[feature] || false;
    }, [user, hasRole]);

    /**
     * Get user's membership level
     */
    const getMembershipLevel = useCallback(() => {
        if (!user) return 'free';

        if (hasRole('admin')) return 'admin';
        if (hasRole('premium')) return 'premium';
        return 'free';
    }, [user, hasRole]);

    /**
     * Validate session and refresh if needed
     */
    const validateSession = useCallback(async () => {
        const token = localStorage.getItem('mehfil_token');
        if (!token) {
            return false;
        }

        try {
            // Check if token is expired
            const payload = JSON.parse(atob(token.split('.')[1]));
            const isExpired = payload.exp * 1000 < Date.now();
            
            if (isExpired) {
                await logout();
                return false;
            }

            return true;
        } catch (error) {
            console.error('Session validation error:', error);
            await logout();
            return false;
        }
    }, [logout]);

    /**
     * Auto-logout after inactivity
     */
    const useAutoLogout = useCallback((timeoutMinutes = 60) => {
        useEffect(() => {
            if (!user) return;

            let inactivityTimer;

            const resetTimer = () => {
                clearTimeout(inactivityTimer);
                inactivityTimer = setTimeout(() => {
                    logout();
                }, timeoutMinutes * 60 * 1000);
            };

            const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
            
            events.forEach(event => {
                document.addEventListener(event, resetTimer);
            });

            resetTimer();

            return () => {
                clearTimeout(inactivityTimer);
                events.forEach(event => {
                    document.removeEventListener(event, resetTimer);
                });
            };
        }, [user, logout, timeoutMinutes]);
    }, [user, logout]);

    return {
        ...authState,
        login: enhancedLogin,
        signup: enhancedSignup,
        logout,
        forgotPassword,
        hasRole,
        canAccess,
        getMembershipLevel,
        validateSession,
        useAutoLogout
    };
}

/**
 * Hook for protecting routes that require authentication
 * @param {boolean} requireAuth - Whether authentication is required
 * @returns {Object} - Protection state and methods
 */
export function useAuthGuard(requireAuth = true) {
    const { isAuthenticated, loading, validateSession } = useAuth();

    useEffect(() => {
        if (requireAuth && !loading) {
            validateSession();
        }
    }, [requireAuth, loading, validateSession]);

    return {
        isAuthenticated,
        loading,
        requiresAuth: requireAuth,
        canAccess: requireAuth ? isAuthenticated : true
    };
}

/**
 * Hook for managing user permissions
 * @returns {Object} - Permission methods
 */
export function usePermissions() {
    const { user, hasRole, canAccess } = useAuth();

    const permissions = {
        // Mood tracking permissions
        canViewMoodHistory: canAccess('mood-tracking'),
        canExportMoodData: canAccess('export-data'),
        
        // Habit tracking permissions
        canCreateHabits: canAccess('habit-tracking'),
        canViewHabitAnalytics: canAccess('premium-features'),
        
        // Social features
        canMessageUsers: canAccess('community-chat'),
        canCreateGroups: hasRole('premium') || hasRole('admin'),
        
        // Admin permissions
        canViewAdminDashboard: canAccess('admin-dashboard'),
        canManageUsers: hasRole('admin')
    };

    return {
        user,
        permissions,
        hasRole,
        canAccess
    };
}

// Utility functions
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function isValidPassword(password) {
    return password.length >= 6;
}