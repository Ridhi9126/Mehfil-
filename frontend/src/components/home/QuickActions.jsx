import React from 'react';
import {
    Plus,
    BookOpen,
    TrendingUp,
    Users,
    MessageCircle,
    Target
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import "../../styles/components/home.css";

function QuickActions() {
    const navigate = useNavigate();

    const actions = [
        {
            id: 'mood',
            icon: TrendingUp,
            label: 'Log Mood',
            description: 'How are you feeling?',
            color: '#667eea',
            action: () => navigate('/dashboard/self-help')
        },
        {
            id: 'journal',
            icon: BookOpen,
            label: 'Write Journal',
            description: 'Reflect on your day',
            color: '#fc8181',
            action: () => navigate('/dashboard/self-help')
        },
        {
            id: 'habit',
            icon: Target,
            label: 'Add Habit',
            description: 'Track new goal',
            color: '#68d391',
            action: () => navigate('/dashboard/self-help')
        },

        {
            id: 'goal',
            icon: Plus,
            label: 'Set Goal',
            description: 'Plan your growth',
            color: '#b794f4',
            action: () => navigate('/dashboard/self-help')
        }
    ];

    return (
        <div className="quick-actions-grid">
            {actions.map(action => {
                const IconComponent = action.icon;

                return (
                    <button
                        key={action.id}
                        className="quick-action-card"
                        onClick={action.action}
                        style={{ '--action-color': action.color }}
                    >
                        <div
                            className="action-icon"
                            style={{ backgroundColor: action.color }}
                        >
                            <IconComponent size={20} color="white" />
                        </div>
                        <div className="action-content">
                            <span className="action-label">{action.label}</span>
                            <span className="action-description">{action.description}</span>
                        </div>
                    </button>
                );
            })}
        </div>
    );
}

export default QuickActions;