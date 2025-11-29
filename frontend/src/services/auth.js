import { authAPI } from "../../services/api";
import { storage } from './storage.js';

class AuthService {
    constructor() {
        this.currentUser = null;
        this.isAuthenticated = false;
        this.authListeners = new Set();

        // Initialize auth state from storage
        this.initializeAuthState();
    }

    /**
     * Initialize authentication state from localStorage
     */
    initializeAuthState() {
        const token = storage.get('mehfil_token');
        const userData = storage.get('mehfil_user');

        if (token && userData) {
            this.currentUser = userData;
            this.isAuthenticated = true;

            // Verify token is still valid
            this.verifyToken(token).catch(() => {
                this.clearAuth();
            });
        }
    }

    /**
     * Verify token validity with backend
     */
    async verifyToken(token) {
        try {
            await authAPI.verifyToken(token);
            return true;
        } catch (error) {
            console.error('Token verification failed:', error);
            throw error;
        }
    }

    /**
     * Login user with email and password
     */
    async login(email, password) {
        try {
            const response = await authAPI.login({ email, password });
            const { user, token } = response.data;

            this.setAuth(user, token);
            this.notifyAuthListeners();

            return response.data;
        } catch (error) {
            this.clearAuth();
            throw this.handleAuthError(error);
        }
    }

    /**
     * Sign up new user
     */
    async signup(userData) {
        try {
            const response = await authAPI.signup(userData);
            const { user, token } = response.data;

            this.setAuth(user, token);
            this.notifyAuthListeners();

            return response.data;
        } catch (error) {
            this.clearAuth();
            throw this.handleAuthError(error);
        }
    }

    /**
     * Logout user
     */
    async logout() {
        try {
            // Call logout API if token exists
            const token = storage.get('mehfil_token');
            if (token) {
                await authAPI.logout();
            }
        } catch (error) {
            console.error('Logout API call failed:', error);
            // Continue with local logout even if API call fails
        } finally {
            this.clearAuth();
            this.notifyAuthListeners();
        }
    }

    /**
     * Forgot password flow
     */
    async forgotPassword(email, securityAnswer) {
        try {
            const response = await authAPI.forgotPassword({ email, securityAnswer });
            return response.data;
        } catch (error) {
            throw this.handleAuthError(error);
        }
    }

    /**
     * Set authentication state
     */
    setAuth(user, token) {
        this.currentUser = user;
        this.isAuthenticated = true;

        // Store in localStorage
        storage.set('mehfil_token', token);
        storage.set('mehfil_user', user);

        // Set default Authorization header for future API calls
        this.setAuthHeader(token);
    }

    /**
     * Clear authentication state
     */
    clearAuth() {
        this.currentUser = null;
        this.isAuthenticated = false;

        // Remove from localStorage
        storage.remove('mehfil_token');
        storage.remove('mehfil_user');

        // Clear Authorization header
        this.clearAuthHeader();
    }

    /**
     * Set Authorization header for API calls
     */
    setAuthHeader(token) {
        // This will be used by the API service
        if (token) {
            storage.set('auth_token', token);
        }
    }

    /**
     * Clear Authorization header
     */
    clearAuthHeader() {
        storage.remove('auth_token');
    }

    /**
     * Get current authentication token
     */
    getToken() {
        return storage.get('mehfil_token');
    }

    /**
     * Get current user
     */
    getUser() {
        return this.currentUser;
    }

    /**
     * Check if user is authenticated
     */
    getIsAuthenticated() {
        return this.isAuthenticated;
    }

    /**
     * Update user profile
     */
    updateUserProfile(updatedUser) {
        this.currentUser = { ...this.currentUser, ...updatedUser };
        storage.set('mehfil_user', this.currentUser);
        this.notifyAuthListeners();
    }

    /**
     * Add authentication state listener
     */
    addAuthListener(callback) {
        this.authListeners.add(callback);

        // Return unsubscribe function
        return () => {
            this.authListeners.delete(callback);
        };
    }

    /**
     * Notify all auth listeners of state change
     */
    notifyAuthListeners() {
        this.authListeners.forEach(callback => {
            try {
                callback({
                    isAuthenticated: this.isAuthenticated,
                    user: this.currentUser
                });
            } catch (error) {
                console.error('Auth listener error:', error);
            }
        });
    }

    /**
     * Handle authentication errors
     */
    handleAuthError(error) {
        // Extract meaningful error message from response
        if (error.response) {
            const { data } = error.response;

            if (data.error) {
                return new Error(data.error);
            }

            if (data.details && Array.isArray(data.details)) {
                const errorMessages = data.details.map(detail => detail.msg).join(', ');
                return new Error(errorMessages);
            }
        }

        // Network or other errors
        if (error.message === 'Network Error') {
            return new Error('Unable to connect to server. Please check your internet connection.');
        }

        return new Error('Authentication failed. Please try again.');
    }

    /**
     * Check if user has specific role or permission
     */
    hasRole(role) {
        return this.currentUser?.role === role;
    }

    /**
     * Check if user has specific interest
     */
    hasInterest(interest) {
        return this.currentUser?.interests?.includes(interest);
    }

    /**
     * Validate password strength
     */
    validatePassword(password) {
        const requirements = {
            minLength: password.length >= 6,
            hasUpperCase: /[A-Z]/.test(password),
            hasLowerCase: /[a-z]/.test(password),
            hasNumber: /\d/.test(password)
        };

        const isValid = Object.values(requirements).every(Boolean);
        const strength = Object.values(requirements).filter(Boolean).length;

        return {
            isValid,
            strength,
            requirements
        };
    }

    /**
     * Validate email format
     */
    validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    /**
     * Refresh token (if implementing token refresh)
     */
    async refreshToken() {
        try {
            // This would call your refresh token endpoint
            // const response = await authAPI.refreshToken();
            // const { token } = response.data;
            // this.setAuth(this.currentUser, token);
            // return token;
            throw new Error('Token refresh not implemented');
        } catch (error) {
            this.clearAuth();
            throw error;
        }
    }

    /**
     * Auto-login on app start
     */
    async autoLogin() {
        const token = storage.get('mehfil_token');
        const user = storage.get('mehfil_user');

        if (token && user) {
            try {
                await this.verifyToken(token);
                this.setAuth(user, token);
                return true;
            } catch (error) {
                this.clearAuth();
                return false;
            }
        }
        return false;
    }

    /**
     * Get user session info
     */
    getSessionInfo() {
        return {
            isAuthenticated: this.isAuthenticated,
            user: this.currentUser,
            token: this.getToken(),
            loginTime: storage.get('login_time')
        };
    }
}

// Create and export singleton instance
export const authService = new AuthService();
export default authService;