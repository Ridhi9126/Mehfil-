import { useState, useEffect, useCallback } from 'react';
import { moodAPI } from '../services/api';
import { useApp } from '../contexts/AppContext';

export function useMoodData() {
    const { showSuccess, showError, user } = useApp();
    
    // State for mood data
    const [moodData, setMoodData] = useState({
        entries: [],
        stats: {
            averageMood: 0,
            entriesCount: 0,
            streak: 0,
            insight: '',
            recentMoods: []
        },
        history: [],
        loading: false,
        error: null
    });

    // State for mood patterns and insights
    const [moodPatterns, setMoodPatterns] = useState({
        weeklyAverage: 0,
        monthlyAverage: 0,
        bestDay: null,
        worstDay: null,
        trend: 'stable',
        volatility: 0,
        patterns: []
    });

    // Load mood statistics
    const loadMoodStats = useCallback(async (days = 7) => {
        try {
            setMoodData(prev => ({ ...prev, loading: true, error: null }));
            
            const response = await moodAPI.getStats(days);
            const stats = response.data;
            
            setMoodData(prev => ({
                ...prev,
                stats: {
                    averageMood: stats.averageMood || 0,
                    entriesCount: stats.entriesCount || 0,
                    streak: stats.streak || 0,
                    insight: stats.insight || '',
                    recentMoods: stats.recentMoods || []
                }
            }));

            return stats;
        } catch (error) {
            const errorMessage = error.response?.data?.error || 'Failed to load mood statistics';
            setMoodData(prev => ({ ...prev, error: errorMessage }));
            showError(errorMessage);
            throw error;
        } finally {
            setMoodData(prev => ({ ...prev, loading: false }));
        }
    }, [showError]);

    // Load mood history
    const loadMoodHistory = useCallback(async (limit = 50) => {
        try {
            setMoodData(prev => ({ ...prev, loading: true, error: null }));
            
            const response = await moodAPI.getHistory(limit);
            const history = response.data.moods || [];
            
            setMoodData(prev => ({
                ...prev,
                history,
                entries: history // Keep both for backward compatibility
            }));

            // Analyze patterns when we have history
            if (history.length > 0) {
                analyzeMoodPatterns(history);
            }

            return history;
        } catch (error) {
            const errorMessage = error.response?.data?.error || 'Failed to load mood history';
            setMoodData(prev => ({ ...prev, error: errorMessage }));
            showError(errorMessage);
            throw error;
        } finally {
            setMoodData(prev => ({ ...prev, loading: false }));
        }
    }, [showError]);

    // Add a new mood entry
    const addMoodEntry = useCallback(async (moodData) => {
        try {
            setMoodData(prev => ({ ...prev, loading: true, error: null }));
            
            const response = await moodAPI.addEntry(moodData);
            
            showSuccess('Mood logged successfully!');
            
            // Reload stats and history to reflect the new entry
            await Promise.all([
                loadMoodStats(),
                loadMoodHistory()
            ]);

            return response.data;
        } catch (error) {
            const errorMessage = error.response?.data?.error || 'Failed to log mood';
            setMoodData(prev => ({ ...prev, error: errorMessage }));
            showError(errorMessage);
            throw error;
        } finally {
            setMoodData(prev => ({ ...prev, loading: false }));
        }
    }, [showSuccess, showError, loadMoodStats, loadMoodHistory]);

    // Analyze mood patterns from history data
    const analyzeMoodPatterns = useCallback((moodEntries) => {
        if (!moodEntries || moodEntries.length === 0) return;

        try {
            const entries = moodEntries.slice(0, 30); // Analyze last 30 entries
            
            // Calculate averages
            const weeklyEntries = entries.slice(0, 7);
            const monthlyEntries = entries.slice(0, 30);
            
            const weeklyAverage = weeklyEntries.length > 0 
                ? weeklyEntries.reduce((sum, entry) => sum + entry.score, 0) / weeklyEntries.length
                : 0;
                
            const monthlyAverage = monthlyEntries.length > 0
                ? monthlyEntries.reduce((sum, entry) => sum + entry.score, 0) / monthlyEntries.length
                : 0;

            // Find best and worst days
            const bestDay = entries.reduce((best, entry) => 
                entry.score > best.score ? entry : best, entries[0]);
                
            const worstDay = entries.reduce((worst, entry) => 
                entry.score < worst.score ? entry : worst, entries[0]);

            // Calculate volatility (standard deviation)
            const scores = entries.map(entry => entry.score);
            const mean = scores.reduce((sum, score) => sum + score, 0) / scores.length;
            const variance = scores.reduce((sum, score) => sum + Math.pow(score - mean, 2), 0) / scores.length;
            const volatility = Math.sqrt(variance);

            // Determine trend
            const firstHalf = entries.slice(0, Math.floor(entries.length / 2));
            const secondHalf = entries.slice(Math.floor(entries.length / 2));
            
            const firstHalfAvg = firstHalf.reduce((sum, entry) => sum + entry.score, 0) / firstHalf.length;
            const secondHalfAvg = secondHalf.reduce((sum, entry) => sum + entry.score, 0) / secondHalf.length;
            
            let trend = 'stable';
            if (secondHalfAvg - firstHalfAvg > 0.5) trend = 'improving';
            else if (firstHalfAvg - secondHalfAvg > 0.5) trend = 'declining';

            // Detect patterns (simple implementation)
            const patterns = detectMoodPatterns(entries);

            setMoodPatterns({
                weeklyAverage: Math.round(weeklyAverage * 10) / 10,
                monthlyAverage: Math.round(monthlyAverage * 10) / 10,
                bestDay,
                worstDay,
                trend,
                volatility: Math.round(volatility * 10) / 10,
                patterns
            });

        } catch (error) {
            console.error('Error analyzing mood patterns:', error);
        }
    }, []);

    // Detect recurring mood patterns
    const detectMoodPatterns = (entries) => {
        const patterns = [];
        
        // Simple pattern detection - you can expand this
        if (entries.length >= 7) {
            const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            const dayAverages = {};
            
            entries.forEach(entry => {
                const date = new Date(entry.date);
                const dayName = weekdays[date.getDay()];
                
                if (!dayAverages[dayName]) {
                    dayAverages[dayName] = { total: 0, count: 0 };
                }
                
                dayAverages[dayName].total += entry.score;
                dayAverages[dayName].count += 1;
            });
            
            // Find significant day patterns
            Object.entries(dayAverages).forEach(([day, data]) => {
                const average = data.total / data.count;
                if (data.count >= 3) { // Need at least 3 data points
                    if (average >= 7.5) {
                        patterns.push({
                            type: 'high_mood_day',
                            description: `You tend to feel better on ${day}s`,
                            confidence: Math.min(data.count / 10, 1) // Simple confidence calculation
                        });
                    } else if (average <= 4.5) {
                        patterns.push({
                            type: 'low_mood_day',
                            description: `You often feel lower on ${day}s`,
                            confidence: Math.min(data.count / 10, 1)
                        });
                    }
                }
            });
        }
        
        return patterns;
    };

    // Get mood entries for a specific date range
    const getMoodEntriesByDateRange = useCallback((startDate, endDate) => {
        return moodData.entries.filter(entry => {
            const entryDate = new Date(entry.date);
            return entryDate >= new Date(startDate) && entryDate <= new Date(endDate);
        });
    }, [moodData.entries]);

    // Get recent mood entries (last N days)
    const getRecentMoodEntries = useCallback((days = 7) => {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - days);
        
        return moodData.entries.filter(entry => {
            const entryDate = new Date(entry.date);
            return entryDate >= cutoffDate;
        });
    }, [moodData.entries]);

    // Calculate current streak
    const calculateCurrentStreak = useCallback(() => {
        if (moodData.entries.length === 0) return 0;
        
        const sortedEntries = [...moodData.entries].sort((a, b) => 
            new Date(b.date) - new Date(a.date)
        );
        
        let streak = 0;
        let currentDate = new Date();
        
        for (let i = 0; i < sortedEntries.length; i++) {
            const entryDate = new Date(sortedEntries[i].date);
            const diffTime = currentDate - entryDate;
            const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
            
            if (diffDays === streak) {
                streak++;
            } else {
                break;
            }
        }
        
        return streak;
    }, [moodData.entries]);

    // Get mood insights based on patterns
    const getMoodInsights = useCallback(() => {
        const insights = [];
        
        if (moodPatterns.weeklyAverage >= 8) {
            insights.push({
                type: 'positive',
                message: 'You\'ve been maintaining excellent mood levels! Keep up the great work.',
                suggestion: 'Consider sharing what\'s working well with your connections.'
            });
        } else if (moodPatterns.weeklyAverage <= 5) {
            insights.push({
                type: 'concern',
                message: 'Your mood has been lower than usual recently.',
                suggestion: 'Try some self-care activities or reach out to your support network.'
            });
        }
        
        if (moodPatterns.trend === 'improving') {
            insights.push({
                type: 'improvement',
                message: 'Your mood is showing positive improvement!',
                suggestion: 'Reflect on what positive changes you\'ve made recently.'
            });
        } else if (moodPatterns.trend === 'declining') {
            insights.push({
                type: 'warning',
                message: 'Your mood trend has been declining.',
                suggestion: 'Consider trying different coping strategies or seeking support.'
            });
        }
        
        // Add pattern-based insights
        moodPatterns.patterns.forEach(pattern => {
            if (pattern.type === 'high_mood_day') {
                insights.push({
                    type: 'pattern',
                    message: pattern.description,
                    suggestion: 'Plan enjoyable activities for these days to maintain positive momentum.'
                });
            } else if (pattern.type === 'low_mood_day') {
                insights.push({
                    type: 'pattern',
                    message: pattern.description,
                    suggestion: 'Prepare self-care routines or schedule support for these challenging days.'
                });
            }
        });
        
        return insights;
    }, [moodPatterns]);

    // Export mood data (for download)
    const exportMoodData = useCallback(async (format = 'csv') => {
        try {
            const data = moodData.entries.map(entry => ({
                Date: entry.date,
                'Mood Score': entry.score,
                Notes: entry.notes || '',
                'Logged At': new Date(entry.timestamp || entry.date).toISOString()
            }));
            
            if (format === 'csv') {
                const headers = ['Date', 'Mood Score', 'Notes', 'Logged At'];
                const csvContent = [
                    headers.join(','),
                    ...data.map(row => 
                        headers.map(header => 
                            `"${String(row[header] || '').replace(/"/g, '""')}"`
                        ).join(',')
                    )
                ].join('\n');
                
                const blob = new Blob([csvContent], { type: 'text/csv' });
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `mehfil-mood-data-${new Date().toISOString().split('T')[0]}.csv`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(url);
                
                showSuccess('Mood data exported successfully!');
            }
            
            return data;
        } catch (error) {
            const errorMessage = 'Failed to export mood data';
            showError(errorMessage);
            throw error;
        }
    }, [moodData.entries, showSuccess, showError]);

    // Initialize mood data when component mounts
    useEffect(() => {
        if (user) {
            loadMoodStats();
            loadMoodHistory();
        }
    }, [user, loadMoodStats, loadMoodHistory]);

    // Refresh mood data
    const refreshMoodData = useCallback(async () => {
        await Promise.all([
            loadMoodStats(),
            loadMoodHistory()
        ]);
    }, [loadMoodStats, loadMoodHistory]);

    return {
        // State
        moodData: {
            ...moodData,
            streak: calculateCurrentStreak()
        },
        moodPatterns,
        
        // Actions
        addMoodEntry,
        loadMoodStats,
        loadMoodHistory,
        refreshMoodData,
        exportMoodData,
        
        // Utilities
        getMoodEntriesByDateRange,
        getRecentMoodEntries,
        getMoodInsights,
        calculateCurrentStreak,
        
        // Derived state
        hasMoodData: moodData.entries.length > 0,
        isLoading: moodData.loading,
        error: moodData.error
    };
}

export default useMoodData;