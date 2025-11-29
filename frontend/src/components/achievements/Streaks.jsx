import React, { useState, useEffect } from 'react';
import { Flame, Calendar, Target, TrendingUp, Award, Clock, Zap } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import '../../styles/components/achievements.css';

function Streaks() {
    const { showError } = useApp();
    const [streaks, setStreaks] = useState({});
    const [loading, setLoading] = useState(true);
    const [selectedPeriod, setSelectedPeriod] = useState('current');

    useEffect(() => {
        loadStreakData();
    }, []);

    const loadStreakData = async () => {
        try {
            setLoading(true);
            // Mock data - in real app, this would come from an API
            const mockStreaks = {
                current: {
                    mood: 7,
                    journal: 5,
                    habits: 3,
                    login: 14,
                    longest: {
                        type: 'login',
                        count: 14,
                        period: 'January 2024'
                    }
                },
                weekly: {
                    mood: 5,
                    journal: 4,
                    habits: 3,
                    login: 7,
                    completion: 75
                },
                monthly: {
                    mood: 22,
                    journal: 18,
                    habits: 15,
                    login: 28,
                    completion: 68
                },
                history: [
                    { date: '2024-01-15', mood: true, journal: true, habits: true, login: true },
                    { date: '2024-01-14', mood: true, journal: true, habits: false, login: true },
                    { date: '2024-01-13', mood: true, journal: true, habits: true, login: true },
                    { date: '2024-01-12', mood: true, journal: false, habits: true, login: true },
                    { date: '2024-01-11', mood: true, journal: true, habits: true, login: true },
                    { date: '2024-01-10', mood: true, journal: true, habits: false, login: true },
                    { date: '2024-01-09', mood: true, journal: true, habits: true, login: true }
                ]
            };

            setStreaks(mockStreaks);
        } catch (error) {
            showError('Failed to load streak data');
            console.error('Streak data error:', error);
        } finally {
            setLoading(false);
        }
    };

    const getStreakLevel = (streakCount) => {
        if (streakCount >= 30) return { level: 'legendary', color: '#f6ad55', label: 'Fire Master' };
        if (streakCount >= 14) return { level: 'epic', color: '#667eea', label: 'Streak Champion' };
        if (streakCount >= 7) return { level: 'rare', color: '#48bb78', label: 'Consistent' };
        if (streakCount >= 3) return { level: 'common', color: '#a0aec0', label: 'Getting Started' };
        return { level: 'beginner', color: '#e2e8f0', label: 'Newcomer' };
    };

    const getStreakEmoji = (streakCount) => {
        if (streakCount >= 30) return '🔥';
        if (streakCount >= 14) return '⚡';
        if (streakCount >= 7) return '🌟';
        if (streakCount >= 3) return '💫';
        return '🌱';
    };

    const calculateConsistency = (streakData) => {
        if (!streakData.history || streakData.history.length === 0) return 0;
        
        const totalDays = streakData.history.length;
        const completedDays = streakData.history.filter(day => 
            day.mood && day.journal && day.habits && day.login
        ).length;
        
        return Math.round((completedDays / totalDays) * 100);
    };

    const renderCalendarView = () => {
        if (!streaks.history) return null;

        return (
            <div className="streak-calendar">
                <h4>Recent Activity</h4>
                <div className="calendar-grid">
                    {streaks.history.map((day, index) => (
                        <div
                            key={day.date}
                            className={`calendar-day ${
                                day.mood && day.journal && day.habits && day.login ? 'perfect' :
                                day.mood || day.journal || day.habits || day.login ? 'partial' : 'missed'
                            }`}
                            title={`${new Date(day.date).toLocaleDateString()} - ${
                                day.mood && day.journal && day.habits && day.login ? 'Perfect day' :
                                'Partial completion'
                            }`}
                        >
                            <span className="day-number">
                                {new Date(day.date).getDate()}
                            </span>
                            <div className="activity-dots">
                                {day.mood && <span className="dot mood" title="Mood logged" />}
                                {day.journal && <span className="dot journal" title="Journal entry" />}
                                {day.habits && <span className="dot habits" title="Habits completed" />}
                                {day.login && <span className="dot login" title="Daily login" />}
                            </div>
                        </div>
                    ))}
                </div>
                <div className="calendar-legend">
                    <div className="legend-item">
                        <span className="legend-color perfect" />
                        <span>Perfect Day</span>
                    </div>
                    <div className="legend-item">
                        <span className="legend-color partial" />
                        <span>Partial</span>
                    </div>
                    <div className="legend-item">
                        <span className="legend-color missed" />
                        <span>Missed</span>
                    </div>
                </div>
            </div>
        );
    };

    const getNextMilestone = (currentStreak, streakType) => {
        const milestones = [3, 7, 14, 30, 60, 90, 180, 365];
        const next = milestones.find(milestone => milestone > currentStreak);
        
        if (!next) return { milestone: 365, daysLeft: 0, achieved: true };
        
        return {
            milestone: next,
            daysLeft: next - currentStreak,
            achieved: false
        };
    };

    if (loading) {
        return (
            <div className="streaks-container loading">
                <div className="loading-spinner">Loading streaks...</div>
            </div>
        );
    }

    const currentStreaks = streaks[selectedPeriod] || {};
    const consistency = calculateConsistency(streaks);

    return (
        <div className="streaks-container">
            <div className="streaks-header">
                <div className="header-content">
                    <h2>Your Streaks</h2>
                    <p>Maintain your streaks to build consistent habits and earn rewards</p>
                </div>
                
                <div className="period-selector">
                    <button
                        className={`period-btn ${selectedPeriod === 'current' ? 'active' : ''}`}
                        onClick={() => setSelectedPeriod('current')}
                    >
                        <Flame size={16} />
                        Current
                    </button>
                    <button
                        className={`period-btn ${selectedPeriod === 'weekly' ? 'active' : ''}`}
                        onClick={() => setSelectedPeriod('weekly')}
                    >
                        <Calendar size={16} />
                        Weekly
                    </button>
                    <button
                        className={`period-btn ${selectedPeriod === 'monthly' ? 'active' : ''}`}
                        onClick={() => setSelectedPeriod('monthly')}
                    >
                        <TrendingUp size={16} />
                        Monthly
                    </button>
                </div>
            </div>

            {/* Current Streak Overview */}
            <div className="streak-overview">
                <div className="overview-card main-streak">
                    <div className="streak-icon">
                        <Flame size={32} color="#f6ad55" />
                        <div className="fire-effect">
                            <div className="flame"></div>
                            <div className="flame"></div>
                            <div className="flame"></div>
                        </div>
                    </div>
                    <div className="streak-info">
                        <div className="streak-count">
                            {currentStreaks.login || 0} days
                        </div>
                        <div className="streak-label">Current Login Streak</div>
                        <div className="streak-level">
                            {getStreakEmoji(currentStreaks.login || 0)} {getStreakLevel(currentStreaks.login || 0).label}
                        </div>
                    </div>
                </div>

                <div className="overview-stats">
                    <div className="stat-item">
                        <div className="stat-value">{consistency}%</div>
                        <div className="stat-label">Consistency</div>
                        <div className="stat-icon">
                            <Target size={20} />
                        </div>
                    </div>
                    
                    {currentStreaks.longest && (
                        <div className="stat-item">
                            <div className="stat-value">{currentStreaks.longest.count}</div>
                            <div className="stat-label">Longest Streak</div>
                            <div className="stat-icon">
                                <Award size={20} />
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Individual Streaks */}
            <div className="streaks-grid">
                <div className="streak-card mood">
                    <div className="streak-header">
                        <span className="streak-emoji">😊</span>
                        <h4>Mood Tracking</h4>
                    </div>
                    <div className="streak-count">
                        {currentStreaks.mood || 0} days
                    </div>
                    <div className="streak-progress">
                        <div className="progress-bar">
                            <div 
                                className="progress-fill"
                                style={{ 
                                    width: `${((currentStreaks.mood || 0) / 30) * 100}%`,
                                    backgroundColor: getStreakLevel(currentStreaks.mood || 0).color
                                }}
                            />
                        </div>
                        <div className="milestone-info">
                            <span>Next: {getNextMilestone(currentStreaks.mood || 0, 'mood').milestone} days</span>
                            <span>{getNextMilestone(currentStreaks.mood || 0, 'mood').daysLeft} to go</span>
                        </div>
                    </div>
                </div>

                <div className="streak-card journal">
                    <div className="streak-header">
                        <span className="streak-emoji">📝</span>
                        <h4>Journaling</h4>
                    </div>
                    <div className="streak-count">
                        {currentStreaks.journal || 0} days
                    </div>
                    <div className="streak-progress">
                        <div className="progress-bar">
                            <div 
                                className="progress-fill"
                                style={{ 
                                    width: `${((currentStreaks.journal || 0) / 30) * 100}%`,
                                    backgroundColor: getStreakLevel(currentStreaks.journal || 0).color
                                }}
                            />
                        </div>
                        <div className="milestone-info">
                            <span>Next: {getNextMilestone(currentStreaks.journal || 0, 'journal').milestone} days</span>
                            <span>{getNextMilestone(currentStreaks.journal || 0, 'journal').daysLeft} to go</span>
                        </div>
                    </div>
                </div>

                <div className="streak-card habits">
                    <div className="streak-header">
                        <span className="streak-emoji">💪</span>
                        <h4>Habit Completion</h4>
                    </div>
                    <div className="streak-count">
                        {currentStreaks.habits || 0} days
                    </div>
                    <div className="streak-progress">
                        <div className="progress-bar">
                            <div 
                                className="progress-fill"
                                style={{ 
                                    width: `${((currentStreaks.habits || 0) / 30) * 100}%`,
                                    backgroundColor: getStreakLevel(currentStreaks.habits || 0).color
                                }}
                            />
                        </div>
                        <div className="milestone-info">
                            <span>Next: {getNextMilestone(currentStreaks.habits || 0, 'habits').milestone} days</span>
                            <span>{getNextMilestone(currentStreaks.habits || 0, 'habits').daysLeft} to go</span>
                        </div>
                    </div>
                </div>

                <div className="streak-card login">
                    <div className="streak-header">
                        <span className="streak-emoji">🚀</span>
                        <h4>Daily Login</h4>
                    </div>
                    <div className="streak-count">
                        {currentStreaks.login || 0} days
                    </div>
                    <div className="streak-progress">
                        <div className="progress-bar">
                            <div 
                                className="progress-fill"
                                style={{ 
                                    width: `${((currentStreaks.login || 0) / 30) * 100}%`,
                                    backgroundColor: getStreakLevel(currentStreaks.login || 0).color
                                }}
                            />
                        </div>
                        <div className="milestone-info">
                            <span>Next: {getNextMilestone(currentStreaks.login || 0, 'login').milestone} days</span>
                            <span>{getNextMilestone(currentStreaks.login || 0, 'login').daysLeft} to go</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Calendar View */}
            {renderCalendarView()}

            {/* Streak Tips */}
            <div className="streak-tips">
                <h4>💡 Keep Your Streak Going</h4>
                <div className="tips-grid">
                    <div className="tip-card">
                        <Zap size={20} />
                        <h5>Set Reminders</h5>
                        <p>Enable notifications to remind you to complete your daily activities</p>
                    </div>
                    <div className="tip-card">
                        <Target size={20} />
                        <h5>Start Small</h5>
                        <p>Focus on one habit at a time to build consistency</p>
                    </div>
                    <div className="tip-card">
                        <Clock size={20} />
                        <h5>Be Consistent</h5>
                        <p>Try to complete your activities around the same time each day</p>
                    </div>
                    <div className="tip-card">
                        <Award size={20} />
                        <h5>Celebrate Milestones</h5>
                        <p>Reward yourself when you reach streak milestones</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Streaks;