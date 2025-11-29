import React from 'react';
import { Calendar, Target, Users } from 'lucide-react';
import '../../styles/components/dashboard.css';

function WelcomeBanner({ user, affirmation }) {
    const currentTime = new Date();
    const hour = currentTime.getHours();

    let greeting = 'Welcome';
    if (hour < 12) greeting = 'Good Morning';
    else if (hour < 17) greeting = 'Good Afternoon';
    else greeting = 'Good Evening';

    const today = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    return (
        <div className="welcome-banner">
            <div className="welcome-content">
                <div className="greeting-section">
                    <h2>{greeting}, {user?.name || "Guest"}! 👋</h2>

                    <p className="welcome-message">
                        {affirmation || "Today is a new opportunity to grow and connect."}
                    </p>

                    <div className="date-info">
                        <Calendar size={16} />
                        <span>{today}</span>
                    </div>
                </div>

                <div className="quick-stats">

                    {/* ⭐ ACTIVE GOALS */}
                    <div className="stat-item">
                        <div className="stat-icon">
                            <Target size={20} />
                        </div>
                        <div className="stat-info">
                            <span className="stat-value">
                                {user?.goalsList?.filter(g => !g.completed).length || 0}
                            </span>
                            <span className="stat-label">Active Goals</span>
                        </div>
                    </div>

                    {/* ⭐ CONNECTIONS */}
                    <div className="stat-item">
                        <div className="stat-icon">
                            <Users size={20} />
                        </div>
                        <div className="stat-info">
                            <span className="stat-value">
                                {user?.stats?.connections || 0}
                            </span>
                            <span className="stat-label">Connections</span>
                        </div>
                    </div>

                    {/* ⭐ STREAK */}
                    <div className="stat-item">
                        <div className="stat-icon streak">
                            <div className="fire-emoji">🔥</div>
                        </div>
                        <div className="stat-info">
                            <span className="stat-value">
                                {user?.stats?.streak || 0}
                            </span>
                            <span className="stat-label">Day Streak</span>
                        </div>
                    </div>

                </div>
            </div>

            <div className="motivational-quote">
                <p>"Progress, not perfection, is what matters."</p>
            </div>
        </div>
    );
}

export default WelcomeBanner;
