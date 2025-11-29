import React from 'react';
import { Bell, Settings, LogOut, Sun, Moon, Menu } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import '../../styles/components/dashboard.css';

function Header({ onLogout, onMobileMenuToggle }) {
    const { theme, toggleTheme } = useTheme();
    const { user, notifications } = useAuth();  // <-- get user from AuthContext

    return (
        <header className="dashboard-header">
            <div className="header-left">
                <button className="mobile-menu-btn" onClick={onMobileMenuToggle}>
                    <Menu size={24} />
                </button>
                <div className="header-brand">
                    <h1>Mehfil</h1>
                    <span className="tagline">Mehfil mein aapka swagat hai</span>
                </div>
            </div>

            <div className="header-right">
                <div className="header-actions">



                    {/* User Profile */}
                    <div className="user-menu">
                        <div className="user-avatar">
                            {(user?.name?.charAt(0) || "U").toUpperCase()}
                        </div>
                        <div className="user-info">
                            <span className="user-name">{user?.name || "User"}</span>
                            <span className="user-role">{user?.role || "Not logged in"}</span>
                        </div>
                    </div>

                    {/* Logout */}
                    <button className="logout-btn" onClick={onLogout}>
                        <LogOut size={20} />
                    </button>
                </div>
            </div>
        </header>
    );
}

export default Header;
