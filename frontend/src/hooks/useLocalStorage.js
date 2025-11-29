import { useState, useEffect, useCallback } from 'react';

/**
 * Custom hook for managing state with localStorage persistence
 * @param {string} key - The localStorage key
 * @param {*} initialValue - The initial value
 * @param {Object} options - Configuration options
 * @returns {Array} - [value, setValue, removeValue]
 */
export function useLocalStorage(key, initialValue, options = {}) {
    const {
        serializer = JSON.stringify,
        deserializer = JSON.parse,
        syncAcrossTabs = false
    } = options;

    // Get initial value from localStorage or use initialValue
    const [storedValue, setStoredValue] = useState(() => {
        try {
            const item = window.localStorage.getItem(key);
            if (item !== null) {
                return deserializer(item);
            }
            return initialValue;
        } catch (error) {
            console.error(`Error reading localStorage key "${key}":`, error);
            return initialValue;
        }
    });

    // Update localStorage when state changes
    const setValue = useCallback((value) => {
        try {
            // Allow value to be a function so we have the same API as useState
            const valueToStore = value instanceof Function ? value(storedValue) : value;
            setStoredValue(valueToStore);
            
            // Save to localStorage
            if (valueToStore === undefined || valueToStore === null) {
                window.localStorage.removeItem(key);
            } else {
                window.localStorage.setItem(key, serializer(valueToStore));
            }
        } catch (error) {
            console.error(`Error setting localStorage key "${key}":`, error);
        }
    }, [key, serializer, storedValue]);

    // Remove value from localStorage and state
    const removeValue = useCallback(() => {
        try {
            setStoredValue(undefined);
            window.localStorage.removeItem(key);
        } catch (error) {
            console.error(`Error removing localStorage key "${key}":`, error);
        }
    }, [key]);

    // Sync across tabs
    useEffect(() => {
        if (!syncAcrossTabs) return;

        const handleStorageChange = (event) => {
            if (event.key === key && event.storageArea === window.localStorage) {
                try {
                    const newValue = event.newValue !== null 
                        ? deserializer(event.newValue) 
                        : initialValue;
                    setStoredValue(newValue);
                } catch (error) {
                    console.error(`Error syncing localStorage key "${key}":`, error);
                }
            }
        };

        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, [key, initialValue, deserializer, syncAcrossTabs]);

    return [storedValue, setValue, removeValue];
}

/**
 * Hook for managing JSON data in localStorage with schema validation
 * @param {string} key - The localStorage key
 * @param {*} initialValue - The initial value
 * @param {Object} schema - JSON schema for validation (optional)
 * @returns {Object} - Storage controls with validation
 */
export function useJsonStorage(key, initialValue, schema = null) {
    const [value, setValue, removeValue] = useLocalStorage(key, initialValue);
    const [error, setError] = useState(null);

    const validatedSetValue = useCallback((newValue) => {
        if (schema) {
            try {
                // Basic schema validation
                const validationError = validateAgainstSchema(newValue, schema);
                if (validationError) {
                    setError(validationError);
                    return;
                }
            } catch (err) {
                setError(`Validation error: ${err.message}`);
                return;
            }
        }
        
        setError(null);
        setValue(newValue);
    }, [schema, setValue]);

    const clearError = useCallback(() => {
        setError(null);
    }, []);

    return {
        value,
        setValue: validatedSetValue,
        removeValue,
        error,
        clearError
    };
}

/**
 * Hook for managing array data in localStorage
 * @param {string} key - The localStorage key
 * @param {Array} initialValue - The initial array value
 * @returns {Object} - Array manipulation methods
 */
export function useArrayStorage(key, initialValue = []) {
    const [array, setArray] = useLocalStorage(key, initialValue);

    const addItem = useCallback((item) => {
        setArray(prev => [...prev, item]);
    }, [setArray]);

    const removeItem = useCallback((index) => {
        setArray(prev => prev.filter((_, i) => i !== index));
    }, [setArray]);

    const updateItem = useCallback((index, newItem) => {
        setArray(prev => prev.map((item, i) => i === index ? newItem : item));
    }, [setArray]);

    const clearArray = useCallback(() => {
        setArray([]);
    }, [setArray]);

    const findItem = useCallback((predicate) => {
        return array.find(predicate);
    }, [array]);

    const filterItems = useCallback((predicate) => {
        return array.filter(predicate);
    }, [array]);

    return {
        array,
        setArray,
        addItem,
        removeItem,
        updateItem,
        clearArray,
        findItem,
        filterItems,
        length: array.length
    };
}

/**
 * Hook for managing object data in localStorage
 * @param {string} key - The localStorage key
 * @param {Object} initialValue - The initial object value
 * @returns {Object} - Object manipulation methods
 */
export function useObjectStorage(key, initialValue = {}) {
    const [object, setObject] = useLocalStorage(key, initialValue);

    const setProperty = useCallback((property, value) => {
        setObject(prev => ({ ...prev, [property]: value }));
    }, [setObject]);

    const removeProperty = useCallback((property) => {
        setObject(prev => {
            const newObject = { ...prev };
            delete newObject[property];
            return newObject;
        });
    }, [setObject]);

    const getProperty = useCallback((property) => {
        return object[property];
    }, [object]);

    const hasProperty = useCallback((property) => {
        return property in object;
    }, [object]);

    const clearObject = useCallback(() => {
        setObject({});
    }, [setObject]);

    return {
        object,
        setObject,
        setProperty,
        removeProperty,
        getProperty,
        hasProperty,
        clearObject,
        keys: Object.keys(object)
    };
}

/**
 * Hook for managing counter in localStorage
 * @param {string} key - The localStorage key
 * @param {number} initialValue - The initial counter value
 * @returns {Object} - Counter controls
 */
export function useCounterStorage(key, initialValue = 0) {
    const [count, setCount] = useLocalStorage(key, initialValue);

    const increment = useCallback((amount = 1) => {
        setCount(prev => prev + amount);
    }, [setCount]);

    const decrement = useCallback((amount = 1) => {
        setCount(prev => prev - amount);
    }, [setCount]);

    const reset = useCallback(() => {
        setCount(initialValue);
    }, [setCount, initialValue]);

    return {
        count,
        setCount,
        increment,
        decrement,
        reset
    };
}

/**
 * Hook for managing boolean flags in localStorage
 * @param {string} key - The localStorage key
 * @param {boolean} initialValue - The initial boolean value
 * @returns {Object} - Boolean controls
 */
export function useBooleanStorage(key, initialValue = false) {
    const [value, setValue] = useLocalStorage(key, initialValue);

    const setTrue = useCallback(() => {
        setValue(true);
    }, [setValue]);

    const setFalse = useCallback(() => {
        setValue(false);
    }, [setValue]);

    const toggle = useCallback(() => {
        setValue(prev => !prev);
    }, [setValue]);

    return {
        value,
        setValue,
        setTrue,
        setFalse,
        toggle
    };
}

// Utility function for schema validation
function validateAgainstSchema(data, schema) {
    // Basic validation - in a real app, you might use a library like ajv
    if (schema.type && typeof data !== schema.type) {
        return `Expected ${schema.type}, got ${typeof data}`;
    }

    if (schema.required && Array.isArray(schema.required)) {
        for (const field of schema.required) {
            if (data[field] === undefined) {
                return `Missing required field: ${field}`;
            }
        }
    }

    return null;
}

/**
 * Hook for managing user preferences in localStorage
 * @param {string} userId - The user ID for scoping preferences
 * @returns {Object} - User preferences management
 */
export function useUserPreferences(userId = 'default') {
    const key = `mehfil_preferences_${userId}`;
    
    const {
        object: preferences,
        setProperty: setPreference,
        getProperty: getPreference,
        hasProperty: hasPreference
    } = useObjectStorage(key, {
        theme: 'light',
        language: 'en',
        notifications: true,
        autoSave: true,
        fontSize: 'medium',
        reducedMotion: false
    });

    const setTheme = useCallback((theme) => {
        setPreference('theme', theme);
    }, [setPreference]);

    const setLanguage = useCallback((language) => {
        setPreference('language', language);
    }, [setPreference]);

    const toggleNotifications = useCallback(() => {
        setPreference('notifications', !preferences.notifications);
    }, [setPreference, preferences.notifications]);

    const resetPreferences = useCallback(() => {
        localStorage.removeItem(key);
        window.location.reload(); // Refresh to apply default preferences
    }, [key]);

    return {
        preferences,
        setPreference,
        getPreference,
        hasPreference,
        setTheme,
        setLanguage,
        toggleNotifications,
        resetPreferences
    };
}