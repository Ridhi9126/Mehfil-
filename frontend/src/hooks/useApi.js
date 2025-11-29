import { useState, useEffect, useCallback } from 'react';
import { useApp } from '../contexts/AppContext';

/**
 * Custom hook for making API calls with loading and error states
 * @param {Function} apiFunction - The API function to call
 * @param {boolean} immediate - Whether to call the API immediately
 * @returns {Object} - { data, loading, error, execute, setData }
 */
export function useApi(apiFunction, immediate = false) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(immediate);
    const [error, setError] = useState(null);
    const { showError } = useApp();

    const execute = useCallback(async (...args) => {
        try {
            setLoading(true);
            setError(null);
            const result = await apiFunction(...args);
            setData(result.data);
            return result;
        } catch (err) {
            const errorMessage = err.response?.data?.error || err.message || 'An error occurred';
            setError(errorMessage);
            showError(errorMessage);
            throw err;
        } finally {
            setLoading(false);
        }
    }, [apiFunction, showError]);

    useEffect(() => {
        if (immediate) {
            execute();
        }
    }, [execute, immediate]);

    const reset = useCallback(() => {
        setData(null);
        setError(null);
        setLoading(false);
    }, []);

    return {
        data,
        loading,
        error,
        execute,
        setData,
        reset
    };
}

/**
 * Hook for API calls that return paginated data
 * @param {Function} apiFunction - The API function to call
 * @param {Object} initialParams - Initial parameters for the API call
 * @returns {Object} - Pagination state and controls
 */
export function usePaginatedApi(apiFunction, initialParams = {}) {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [params, setParams] = useState(initialParams);
    const { showError } = useApp();

    const loadData = useCallback(async (pageNum = 1, merge = true) => {
        try {
            setLoading(true);
            setError(null);
            
            const response = await apiFunction({
                page: pageNum,
                limit: 20,
                ...params
            });

            const newData = response.data.data || response.data;
            
            if (merge && pageNum > 1) {
                setData(prev => [...prev, ...newData]);
            } else {
                setData(newData);
            }

            // Check if there's more data
            const totalItems = response.data.total || newData.length;
            const itemsPerPage = response.data.limit || 20;
            setHasMore(pageNum * itemsPerPage < totalItems);
            setPage(pageNum);

            return response;
        } catch (err) {
            const errorMessage = err.response?.data?.error || err.message || 'Failed to load data';
            setError(errorMessage);
            showError(errorMessage);
            throw err;
        } finally {
            setLoading(false);
        }
    }, [apiFunction, params, showError]);

    const loadMore = useCallback(() => {
        if (!loading && hasMore) {
            return loadData(page + 1, true);
        }
    }, [loadData, loading, hasMore, page]);

    const refresh = useCallback(() => {
        return loadData(1, false);
    }, [loadData]);

    const updateParams = useCallback((newParams) => {
        setParams(prev => ({ ...prev, ...newParams }));
    }, []);

    const reset = useCallback(() => {
        setData([]);
        setError(null);
        setPage(1);
        setHasMore(true);
        setParams(initialParams);
    }, [initialParams]);

    // Load initial data
    useEffect(() => {
        refresh();
    }, [refresh]);

    return {
        data,
        loading,
        error,
        hasMore,
        page,
        loadMore,
        refresh,
        updateParams,
        reset,
        setData
    };
}

/**
 * Hook for optimistic updates
 * @param {Function} apiFunction - The API function to call
 * @param {Function} optimisticUpdate - Function to update local state optimistically
 * @returns {Object} - Optimistic update controls
 */
export function useOptimisticUpdate(apiFunction, optimisticUpdate) {
    const [updating, setUpdating] = useState(false);
    const [error, setError] = useState(null);
    const { showError, showSuccess } = useApp();

    const execute = useCallback(async (data, successMessage = null) => {
        let rollbackData = null;
        
        try {
            setUpdating(true);
            setError(null);

            // Perform optimistic update
            if (optimisticUpdate) {
                rollbackData = optimisticUpdate(data);
            }

            // Call API
            const result = await apiFunction(data);

            // Show success message
            if (successMessage) {
                showSuccess(successMessage);
            }

            return result;
        } catch (err) {
            // Rollback optimistic update on error
            if (rollbackData && optimisticUpdate) {
                optimisticUpdate(rollbackData);
            }

            const errorMessage = err.response?.data?.error || err.message || 'Update failed';
            setError(errorMessage);
            showError(errorMessage);
            throw err;
        } finally {
            setUpdating(false);
        }
    }, [apiFunction, optimisticUpdate, showError, showSuccess]);

    return {
        updating,
        error,
        execute
    };
}

/**
 * Hook for API calls with retry logic
 * @param {Function} apiFunction - The API function to call
 * @param {number} maxRetries - Maximum number of retry attempts
 * @returns {Object} - Retry-enabled API controls
 */
export function useApiWithRetry(apiFunction, maxRetries = 3) {
    const [retryCount, setRetryCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const { showError } = useApp();

    const execute = useCallback(async (...args) => {
        let attempts = 0;
        
        while (attempts <= maxRetries) {
            try {
                setLoading(true);
                setError(null);
                setRetryCount(attempts);

                const result = await apiFunction(...args);
                setRetryCount(0);
                return result;
            } catch (err) {
                attempts++;
                setRetryCount(attempts);

                if (attempts > maxRetries) {
                    const errorMessage = err.response?.data?.error || err.message || 'Request failed after retries';
                    setError(errorMessage);
                    showError(errorMessage);
                    throw err;
                }

                // Exponential backoff
                await new Promise(resolve => 
                    setTimeout(resolve, Math.pow(2, attempts) * 1000)
                );
            } finally {
                if (attempts > maxRetries) {
                    setLoading(false);
                }
            }
        }
    }, [apiFunction, maxRetries, showError]);

    return {
        loading,
        error,
        retryCount,
        execute
    };
}