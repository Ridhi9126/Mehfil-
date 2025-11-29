// Validation utilities

import { VALIDATION_RULES, ERROR_MESSAGES } from './constants.js';

/**
 * Validate email address
 */
export const validateEmail = (email) => {
    if (!email) {
        return { isValid: false, error: 'Email is required' };
    }
    
    if (!VALIDATION_RULES.EMAIL.PATTERN.test(email)) {
        return { isValid: false, error: 'Please enter a valid email address' };
    }
    
    return { isValid: true };
};

/**
 * Validate password
 */
export const validatePassword = (password) => {
    if (!password) {
        return { isValid: false, error: 'Password is required' };
    }
    
    if (password.length < VALIDATION_RULES.PASSWORD.MIN_LENGTH) {
        return { 
            isValid: false, 
            error: `Password must be at least ${VALIDATION_RULES.PASSWORD.MIN_LENGTH} characters long` 
        };
    }
    
    if (!VALIDATION_RULES.PASSWORD.PATTERN.test(password)) {
        return { 
            isValid: false, 
            error: 'Password must contain at least one uppercase letter, one lowercase letter, and one number' 
        };
    }
    
    return { isValid: true };
};

/**
 * Validate name
 */
export const validateName = (name) => {
    if (!name) {
        return { isValid: false, error: 'Name is required' };
    }
    
    if (name.length < VALIDATION_RULES.NAME.MIN_LENGTH) {
        return { 
            isValid: false, 
            error: `Name must be at least ${VALIDATION_RULES.NAME.MIN_LENGTH} characters long` 
        };
    }
    
    if (name.length > VALIDATION_RULES.NAME.MAX_LENGTH) {
        return { 
            isValid: false, 
            error: `Name cannot exceed ${VALIDATION_RULES.NAME.MAX_LENGTH} characters` 
        };
    }
    
    if (!VALIDATION_RULES.NAME.PATTERN.test(name)) {
        return { 
            isValid: false, 
            error: 'Name can only contain letters, spaces, hyphens, apostrophes, and periods' 
        };
    }
    
    return { isValid: true };
};

/**
 * Validate age
 */
export const validateAge = (age) => {
    if (!age && age !== 0) {
        return { isValid: false, error: 'Age is required' };
    }
    
    const ageNum = parseInt(age);
    if (isNaN(ageNum)) {
        return { isValid: false, error: 'Age must be a valid number' };
    }
    
    if (ageNum < VALIDATION_RULES.AGE.MIN) {
        return { 
            isValid: false, 
            error: `You must be at least ${VALIDATION_RULES.AGE.MIN} years old to use this app` 
        };
    }
    
    if (ageNum > VALIDATION_RULES.AGE.MAX) {
        return { 
            isValid: false, 
            error: `Age cannot exceed ${VALIDATION_RULES.AGE.MAX} years` 
        };
    }
    
    return { isValid: true };
};

/**
 * Validate mood score
 */
export const validateMoodScore = (score) => {
    if (score === null || score === undefined) {
        return { isValid: false, error: 'Mood score is required' };
    }
    
    const scoreNum = parseInt(score);
    if (isNaN(scoreNum)) {
        return { isValid: false, error: 'Mood score must be a number' };
    }
    
    if (scoreNum < VALIDATION_RULES.MOOD_SCORE.MIN || scoreNum > VALIDATION_RULES.MOOD_SCORE.MAX) {
        return { 
            isValid: false, 
            error: `Mood score must be between ${VALIDATION_RULES.MOOD_SCORE.MIN} and ${VALIDATION_RULES.MOOD_SCORE.MAX}` 
        };
    }
    
    return { isValid: true };
};

/**
 * Validate habit name
 */
export const validateHabitName = (name) => {
    if (!name) {
        return { isValid: false, error: 'Habit name is required' };
    }
    
    if (name.length < VALIDATION_RULES.HABIT_NAME.MIN_LENGTH) {
        return { 
            isValid: false, 
            error: `Habit name must be at least ${VALIDATION_RULES.HABIT_NAME.MIN_LENGTH} characters long` 
        };
    }
    
    if (name.length > VALIDATION_RULES.HABIT_NAME.MAX_LENGTH) {
        return { 
            isValid: false, 
            error: `Habit name cannot exceed ${VALIDATION_RULES.HABIT_NAME.MAX_LENGTH} characters` 
        };
    }
    
    if (!VALIDATION_RULES.HABIT_NAME.PATTERN.test(name)) {
        return { 
            isValid: false, 
            error: 'Habit name can only contain letters, numbers, spaces, hyphens, and underscores' 
        };
    }
    
    return { isValid: true };
};

/**
 * Validate interest
 */
export const validateInterest = (interest) => {
    if (!interest) {
        return { isValid: false, error: 'Interest is required' };
    }
    
    if (interest.length < VALIDATION_RULES.INTEREST.MIN_LENGTH) {
        return { 
            isValid: false, 
            error: `Interest must be at least ${VALIDATION_RULES.INTEREST.MIN_LENGTH} characters long` 
        };
    }
    
    if (interest.length > VALIDATION_RULES.INTEREST.MAX_LENGTH) {
        return { 
            isValid: false, 
            error: `Interest cannot exceed ${VALIDATION_RULES.INTEREST.MAX_LENGTH} characters` 
        };
    }
    
    if (!VALIDATION_RULES.INTEREST.PATTERN.test(interest)) {
        return { 
            isValid: false, 
            error: 'Interest can only contain letters, numbers, spaces, and hyphens' 
        };
    }
    
    return { isValid: true };
};

/**
 * Validate bio
 */
export const validateBio = (bio) => {
    if (!bio) {
        return { isValid: true }; // Bio is optional
    }
    
    if (bio.length > VALIDATION_RULES.BIO.MAX_LENGTH) {
        return { 
            isValid: false, 
            error: `Bio cannot exceed ${VALIDATION_RULES.BIO.MAX_LENGTH} characters` 
        };
    }
    
    return { isValid: true };
};

/**
 * Validate message text
 */
export const validateMessage = (message) => {
    if (!message) {
        return { isValid: false, error: 'Message cannot be empty' };
    }
    
    if (message.length > VALIDATION_RULES.MESSAGE.MAX_LENGTH) {
        return { 
            isValid: false, 
            error: `Message cannot exceed ${VALIDATION_RULES.MESSAGE.MAX_LENGTH} characters` 
        };
    }
    
    return { isValid: true };
};

/**
 * Validate affirmation text
 */
export const validateAffirmation = (affirmation) => {
    if (!affirmation) {
        return { isValid: false, error: 'Affirmation cannot be empty' };
    }
    
    if (affirmation.length > VALIDATION_RULES.AFFIRMATION.MAX_LENGTH) {
        return { 
            isValid: false, 
            error: `Affirmation cannot exceed ${VALIDATION_RULES.AFFIRMATION.MAX_LENGTH} characters` 
        };
    }
    
    return { isValid: true };
};

/**
 * Validate date string (YYYY-MM-DD format)
 */
export const validateDate = (dateString) => {
    if (!dateString) {
        return { isValid: false, error: 'Date is required' };
    }
    
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
        return { isValid: false, error: 'Invalid date format' };
    }
    
    // Check if date is in the future
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (date > today) {
        return { isValid: false, error: 'Date cannot be in the future' };
    }
    
    return { isValid: true };
};

/**
 * Validate URL
 */
export const validateURL = (url) => {
    if (!url) {
        return { isValid: true }; // URL is optional
    }
    
    try {
        new URL(url);
        return { isValid: true };
    } catch {
        return { isValid: false, error: 'Please enter a valid URL' };
    }
};

/**
 * Validate phone number (basic validation)
 */
export const validatePhone = (phone) => {
    if (!phone) {
        return { isValid: true }; // Phone is optional
    }
    
    // Basic phone validation - adjust based on requirements
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    if (!phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''))) {
        return { isValid: false, error: 'Please enter a valid phone number' };
    }
    
    return { isValid: true };
};

/**
 * Validate file
 */
export const validateFile = (file, options = {}) => {
    const {
        maxSize = 5 * 1024 * 1024, // 5MB default
        allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
        allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp']
    } = options;
    
    if (!file) {
        return { isValid: false, error: 'File is required' };
    }
    
    // Check file size
    if (file.size > maxSize) {
        const maxSizeMB = maxSize / (1024 * 1024);
        return { 
            isValid: false, 
            error: `File size must be less than ${maxSizeMB}MB` 
        };
    }
    
    // Check file type
    if (allowedTypes.length > 0 && !allowedTypes.includes(file.type)) {
        return { 
            isValid: false, 
            error: `File type not allowed. Allowed types: ${allowedTypes.join(', ')}` 
        };
    }
    
    // Check file extension
    if (allowedExtensions.length > 0) {
        const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
        if (!allowedExtensions.includes(fileExtension)) {
            return { 
                isValid: false, 
                error: `File extension not allowed. Allowed extensions: ${allowedExtensions.join(', ')}` 
            };
        }
    }
    
    return { isValid: true };
};

/**
 * Validate signup form data
 */
export const validateSignupData = (data) => {
    const errors = {};
    
    // Validate name
    const nameValidation = validateName(data.name);
    if (!nameValidation.isValid) {
        errors.name = nameValidation.error;
    }
    
    // Validate email
    const emailValidation = validateEmail(data.email);
    if (!emailValidation.isValid) {
        errors.email = emailValidation.error;
    }
    
    // Validate password
    const passwordValidation = validatePassword(data.password);
    if (!passwordValidation.isValid) {
        errors.password = passwordValidation.error;
    }
    
    // Validate confirm password
    if (data.password !== data.confirmPassword) {
        errors.confirmPassword = 'Passwords do not match';
    }
    
    // Validate age
    const ageValidation = validateAge(data.age);
    if (!ageValidation.isValid) {
        errors.age = ageValidation.error;
    }
    
    // Validate gender
    if (!data.gender) {
        errors.gender = 'Gender is required';
    }
    
    // Validate role
    if (!data.role || data.role.trim().length === 0) {
        errors.role = 'Role/Goals are required';
    }
    
    // Validate interests
    if (!data.interests || data.interests.length === 0) {
        errors.interests = 'Please select at least one interest';
    } else if (data.interests.length > 10) {
        errors.interests = 'You can select up to 10 interests only';
    }
    
    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
};

/**
 * Validate login data
 */
export const validateLoginData = (data) => {
    const errors = {};
    
    // Validate email
    const emailValidation = validateEmail(data.email);
    if (!emailValidation.isValid) {
        errors.email = emailValidation.error;
    }
    
    // Validate password
    if (!data.password) {
        errors.password = 'Password is required';
    }
    
    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
};

/**
 * Validate mood entry data
 */
export const validateMoodEntry = (data) => {
    const errors = {};
    
    // Validate score
    const scoreValidation = validateMoodScore(data.score);
    if (!scoreValidation.isValid) {
        errors.score = scoreValidation.error;
    }
    
    // Validate date if provided
    if (data.date) {
        const dateValidation = validateDate(data.date);
        if (!dateValidation.isValid) {
            errors.date = dateValidation.error;
        }
    }
    
    // Validate notes length
    if (data.notes && data.notes.length > 500) {
        errors.notes = 'Notes cannot exceed 500 characters';
    }
    
    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
};

/**
 * Validate habit data
 */
export const validateHabitData = (data) => {
    const errors = {};
    
    // Validate name
    const nameValidation = validateHabitName(data.name);
    if (!nameValidation.isValid) {
        errors.name = nameValidation.error;
    }
    
    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
};

/**
 * Validate journal entry data
 */
export const validateJournalEntry = (data) => {
    const errors = {};
    
    // Validate title length
    if (data.title && data.title.length > 100) {
        errors.title = 'Title cannot exceed 100 characters';
    }
    
    // Validate content
    if (!data.content || data.content.trim().length === 0) {
        errors.content = 'Journal content is required';
    }
    
    // Validate mood score
    const scoreValidation = validateMoodScore(data.mood);
    if (!scoreValidation.isValid) {
        errors.mood = scoreValidation.error;
    }
    
    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
};

/**
 * Validate profile update data
 */
export const validateProfileUpdate = (data) => {
    const errors = {};
    
    // Validate name if provided
    if (data.name) {
        const nameValidation = validateName(data.name);
        if (!nameValidation.isValid) {
            errors.name = nameValidation.error;
        }
    }
    
    // Validate age if provided
    if (data.age !== undefined) {
        const ageValidation = validateAge(data.age);
        if (!ageValidation.isValid) {
            errors.age = ageValidation.error;
        }
    }
    
    // Validate bio if provided
    if (data.bio) {
        const bioValidation = validateBio(data.bio);
        if (!bioValidation.isValid) {
            errors.bio = bioValidation.error;
        }
    }
    
    // Validate interests if provided
    if (data.interests) {
        if (data.interests.length > 10) {
            errors.interests = 'You can select up to 10 interests only';
        }
        
        // Validate each interest
        for (const interest of data.interests) {
            const interestValidation = validateInterest(interest);
            if (!interestValidation.isValid) {
                errors.interests = 'One or more interests are invalid';
                break;
            }
        }
    }
    
    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
};

/**
 * Sanitize input string
 */
export const sanitizeInput = (input) => {
    if (typeof input !== 'string') return input;
    
    return input
        .trim()
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;')
        .replace(/\//g, '&#x2F;');
};

/**
 * Sanitize HTML content
 */
export const sanitizeHTML = (html) => {
    if (typeof html !== 'string') return html;
    
    // Basic HTML sanitization - in production, use a library like DOMPurify
    return html
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
        .replace(/on\w+="[^"]*"/g, '')
        .replace(/on\w+='[^']*'/g, '')
        .replace(/javascript:/gi, '')
        .replace(/vbscript:/gi, '');
};

/**
 * Escape regex special characters
 */
export const escapeRegex = (string) => {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
};

/**
 * Validate and sanitize search query
 */
export const sanitizeSearchQuery = (query) => {
    if (!query || typeof query !== 'string') return '';
    
    return query
        .trim()
        .substring(0, 100) // Limit length
        .replace(/[<>]/g, '') // Remove dangerous characters
        .replace(/\s+/g, ' '); // Normalize whitespace
};

/**
 * Check if value is within range
 */
export const isInRange = (value, min, max) => {
    const num = Number(value);
    return !isNaN(num) && num >= min && num <= max;
};

/**
 * Check if value is positive number
 */
export const isPositiveNumber = (value) => {
    const num = Number(value);
    return !isNaN(num) && num >= 0;
};

/**
 * Check if value is integer
 */
export const isInteger = (value) => {
    return Number.isInteger(Number(value));
};

/**
 * Check if value is boolean
 */
export const isBoolean = (value) => {
    return typeof value === 'boolean' || value === 'true' || value === 'false';
};

/**
 * Check if value is array
 */
export const isArray = (value) => {
    return Array.isArray(value);
};

/**
 * Check if value is object
 */
export const isObject = (value) => {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
};

/**
 * Check if value is function
 */
export const isFunction = (value) => {
    return typeof value === 'function';
};

/**
 * Check if value is promise
 */
export const isPromise = (value) => {
    return value && typeof value.then === 'function';
};

export default {
    // Individual validators
    validateEmail,
    validatePassword,
    validateName,
    validateAge,
    validateMoodScore,
    validateHabitName,
    validateInterest,
    validateBio,
    validateMessage,
    validateAffirmation,
    validateDate,
    validateURL,
    validatePhone,
    validateFile,
    
    // Form validators
    validateSignupData,
    validateLoginData,
    validateMoodEntry,
    validateHabitData,
    validateJournalEntry,
    validateProfileUpdate,
    
    // Sanitization
    sanitizeInput,
    sanitizeHTML,
    escapeRegex,
    sanitizeSearchQuery,
    
    // Type checkers
    isInRange,
    isPositiveNumber,
    isInteger,
    isBoolean,
    isArray,
    isObject,
    isFunction,
    isPromise
};