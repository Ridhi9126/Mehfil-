import React from 'react';
import {
    Home,
    Heart,
    Trophy,
    User,
    MessageCircle,
    X
} from 'lucide-react';
import '../../styles/components/dashboard.css';

function Navigation({ currentPath, onNavigate, mobileOpen, onMobileClose }) {
    const navItems = [
        {
            id: 'home',
            path: '/dashboard',
            label: 'Home',
            icon: Home,
            description: 'Your daily overview'
        },
        {
            id: 'selfhelp',
            path: '/dashboard/self-help',
            label: 'Self Help',
            icon: Heart,
            description: 'Track your growth'
        },
        {
            id: 'achievements',
            path: '/dashboard/achievements',
            label: 'Achievements',
            icon: Trophy,
            description: 'Your progress badges'
        },
        {
            id: 'profile',
            path: '/dashboard/profile',
            label: 'Profile',
            icon: User,
            description: 'Your personal space'
        },

    ];

    const isActive = (path) => {
        if (path === '/dashboard') {
            return currentPath === '/dashboard';
        }
        return currentPath.startsWith(path);
    };

    return (
        <>
            {/* Mobile Overlay */}
            {mobileOpen && (
                <div
                    className="mobile-overlay"
                    onClick={onMobileClose}
                />
            )}

            {/* Navigation Sidebar */}
            <nav className={`navigation-sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
                <div className="sidebar-header">
                    <h3>Navigation</h3>
                    <button
                        className="close-mobile-btn"
                        onClick={onMobileClose}
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="nav-items">
                    {navItems.map(item => {
                        const IconComponent = item.icon;
                        const active = isActive(item.path);

                        return (
                            <button
                                key={item.id}
                                className={`nav-item ${active ? 'active' : ''}`}
                                onClick={() => onNavigate(item.path)}
                            >
                                <div className="nav-icon">
                                    <IconComponent size={20} />
                                </div>
                                <div className="nav-content">
                                    <span className="nav-label">{item.label}</span>
                                    <span className="nav-description">{item.description}</span>
                                </div>
                                {active && <div className="nav-indicator" />}
                            </button>
                        );
                    })}
                </div>
            </nav>
        </>
    );
}

export default Navigation;