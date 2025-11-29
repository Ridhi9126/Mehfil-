/**
 * Unified Storage Service
 * Provides consistent interface for localStorage, sessionStorage, and in-memory storage
 * with fallback mechanisms and error handling
 */

class StorageService {
    constructor() {
        this.supported = this.checkStorageSupport();
        this.memoryStorage = new Map();
        this.prefix = 'mehfil_';
    }

    /**
     * Check if storage is supported
     */
    checkStorageSupport() {
        try {
            const testKey = '__storage_test__';
            localStorage.setItem(testKey, testKey);
            localStorage.removeItem(testKey);
            return true;
        } catch (error) {
            console.warn('localStorage not supported, using in-memory storage');
            return false;
    }
    }

    /**
     * Get item from storage with fallback
     */
    get(key, options = {}) {
        const {
            useSessionStorage = false,
            parseJSON = true,
            defaultValue = null
        } = options;

        const storageKey = this.prefix + key;

        try {
            let value;

            if (this.supported) {
                const storage = useSessionStorage ? sessionStorage : localStorage;
                value = storage.getItem(storageKey);
            } else {
                value = this.memoryStorage.get(storageKey);
            }

            if (value === null || value === undefined) {
                return defaultValue;
            }

            if (parseJSON) {
                try {
                    return JSON.parse(value);
                } catch {
                    return value; // Return as string if not valid JSON
                }
            }

            return value;
        } catch (error) {
            console.error(`Error reading from storage (key: ${key}):`, error);
            return defaultValue;
        }
    }

    /**
     * Set item in storage
     */
    set(key, value, options = {}) {
        const {
            useSessionStorage = false,
            stringifyJSON = true
        } = options;

        const storageKey = this.prefix + key;

        try {
            const valueToStore = stringifyJSON ? JSON.stringify(value) : value;

            if (this.supported) {
                const storage = useSessionStorage ? sessionStorage : localStorage;
                storage.setItem(storageKey, valueToStore);
            } else {
                this.memoryStorage.set(storageKey, valueToStore);
            }

            return true;
        } catch (error) {
            console.error(`Error writing to storage (key: ${key}):`, error);
            
            // Fallback to memory storage if persistent storage fails
            try {
                const valueToStore = stringifyJSON ? JSON.stringify(value) : value;
                this.memoryStorage.set(storageKey, valueToStore);
                return true;
            } catch (fallbackError) {
                console.error('Fallback storage also failed:', fallbackError);
                return false;
            }
        }
    }

    /**
     * Remove item from storage
     */
    remove(key, options = {}) {
        const { useSessionStorage = false } = options;
        const storageKey = this.prefix + key;

        try {
            if (this.supported) {
                const storage = useSessionStorage ? sessionStorage : localStorage;
                storage.removeItem(storageKey);
            } else {
                this.memoryStorage.delete(storageKey);
            }

            return true;
        } catch (error) {
            console.error(`Error removing from storage (key: ${key}):`, error);
            return false;
        }
    }

    /**
     * Clear all app-specific storage
     */
    clear(options = {}) {
        const { useSessionStorage = false, includeMemory = true } = options;

        try {
            if (this.supported) {
                const storage = useSessionStorage ? sessionStorage : localStorage;
                
                // Only remove items with our prefix
                const keysToRemove = [];
                for (let i = 0; i < storage.length; i++) {
                    const key = storage.key(i);
                    if (key.startsWith(this.prefix)) {
                        keysToRemove.push(key);
                    }
                }
                
                keysToRemove.forEach(key => storage.removeItem(key));
            }

            if (includeMemory) {
                // Clear only memory storage items with our prefix
                for (const key of this.memoryStorage.keys()) {
                    if (key.startsWith(this.prefix)) {
                        this.memoryStorage.delete(key);
                    }
                }
            }

            return true;
        } catch (error) {
            console.error('Error clearing storage:', error);
            return false;
        }
    }

    /**
     * Get multiple items at once
     */
    getMultiple(keys, options = {}) {
        const results = {};
        
        keys.forEach(key => {
            results[key] = this.get(key, options);
        });
        
        return results;
    }

    /**
     * Set multiple items at once
     */
    setMultiple(items, options = {}) {
        const results = {};
        
        Object.entries(items).forEach(([key, value]) => {
            results[key] = this.set(key, value, options);
        });
        
        return results;
    }

    /**
     * Check if key exists in storage
     */
    has(key, options = {}) {
        const { useSessionStorage = false } = options;
        const storageKey = this.prefix + key;

        try {
            if (this.supported) {
                const storage = useSessionStorage ? sessionStorage : localStorage;
                return storage.getItem(storageKey) !== null;
            } else {
                return this.memoryStorage.has(storageKey);
            }
        } catch (error) {
            console.error(`Error checking storage (key: ${key}):`, error);
            return false;
        }
    }

    /**
     * Get all keys with app prefix
     */
    keys(options = {}) {
        const { useSessionStorage = false, stripPrefix = true } = options;

        try {
            let keys = [];

            if (this.supported) {
                const storage = useSessionStorage ? sessionStorage : localStorage;
                
                for (let i = 0; i < storage.length; i++) {
                    const key = storage.key(i);
                    if (key.startsWith(this.prefix)) {
                        keys.push(stripPrefix ? key.slice(this.prefix.length) : key);
                    }
                }
            } else {
                for (const key of this.memoryStorage.keys()) {
                    if (key.startsWith(this.prefix)) {
                        keys.push(stripPrefix ? key.slice(this.prefix.length) : key);
                    }
                }
            }

            return keys;
        } catch (error) {
            console.error('Error getting storage keys:', error);
            return [];
        }
    }

    /**
     * Get storage size (approximate)
     */
    getSize(options = {}) {
        const { useSessionStorage = false } = options;

        try {
            if (this.supported) {
                const storage = useSessionStorage ? sessionStorage : localStorage;
                let size = 0;
                
                for (let i = 0; i < storage.length; i++) {
                    const key = storage.key(i);
                    if (key.startsWith(this.prefix)) {
                        const value = storage.getItem(key);
                        size += key.length + (value ? value.length : 0);
                    }
                }
                
                return size;
            } else {
                let size = 0;
                
                for (const [key, value] of this.memoryStorage.entries()) {
                    if (key.startsWith(this.prefix)) {
                        size += key.length + (value ? value.length : 0);
                    }
                }
                
                return size;
            }
        } catch (error) {
            console.error('Error calculating storage size:', error);
            return 0;
        }
    }

    /**
     * Subscribe to storage changes (cross-tab synchronization)
     */
    subscribe(callback) {
        if (!this.supported) {
            console.warn('Storage subscriptions not supported in this environment');
            return () => {}; // No-op unsubscribe
        }

        const handleStorageChange = (event) => {
            if (event.key && event.key.startsWith(this.prefix)) {
                const key = event.key.slice(this.prefix.length);
                const newValue = event.newValue ? JSON.parse(event.newValue) : null;
                const oldValue = event.oldValue ? JSON.parse(event.oldValue) : null;
                
                callback({
                    key,
                    newValue,
                    oldValue,
                    storageArea: event.storageArea === localStorage ? 'local' : 'session'
                });
            }
        };

        window.addEventListener('storage', handleStorageChange);
        
        // Return unsubscribe function
        return () => {
            window.removeEventListener('storage', handleStorageChange);
        };
    }

    /**
     * Migrate data from old keys to new keys
     */
    migrate(oldKey, newKey, options = {}) {
        const { deleteOld = true } = options;

        const value = this.get(oldKey);
        if (value !== null) {
            this.set(newKey, value);
            if (deleteOld) {
                this.remove(oldKey);
            }
            return true;
        }
        return false;
    }

    /**
     * Export all app data as JSON
     */
    exportData(options = {}) {
        const { useSessionStorage = false } = options;
        const data = {};
        const keys = this.keys({ useSessionStorage, stripPrefix: true });

        keys.forEach(key => {
            data[key] = this.get(key, { useSessionStorage });
        });

        return data;
    }

    /**
     * Import data from JSON
     */
    importData(data, options = {}) {
        const { useSessionStorage = false, merge = true } = options;

        if (!merge) {
            this.clear({ useSessionStorage });
        }

        return this.setMultiple(data, { useSessionStorage });
    }

    /**
     * Set with expiration time
     */
    setWithExpiry(key, value, ttl, options = {}) {
        const now = new Date();
        const item = {
            value: value,
            expiry: now.getTime() + ttl
        };

        return this.set(key, item, options);
    }

    /**
     * Get with expiration check
     */
    getWithExpiry(key, options = {}) {
        const item = this.get(key, options);
        
        if (!item) {
            return null;
        }

        const now = new Date();
        if (now.getTime() > item.expiry) {
            this.remove(key, options);
            return null;
        }

        return item.value;
    }

    /**
     * Get storage statistics
     */
    getStats() {
        const localKeys = this.keys({ useSessionStorage: false });
        const sessionKeys = this.keys({ useSessionStorage: true });
        const memoryKeys = Array.from(this.memoryStorage.keys())
            .filter(key => key.startsWith(this.prefix))
            .map(key => key.slice(this.prefix.length));

        return {
            local: {
                count: localKeys.length,
                size: this.getSize({ useSessionStorage: false }),
                keys: localKeys
            },
            session: {
                count: sessionKeys.length,
                size: this.getSize({ useSessionStorage: true }),
                keys: sessionKeys
            },
            memory: {
                count: memoryKeys.length,
                keys: memoryKeys
            },
            supported: this.supported
        };
    }
}

// Create and export singleton instance
export const storage = new StorageService();
export default storage;