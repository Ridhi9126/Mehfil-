import React, { useState, useEffect } from 'react';
import { User, Mail, Calendar, MapPin, Edit3, Users, Trophy, BarChart3 } from 'lucide-react';
import { usersAPI } from '../../services/api';
import { useApp } from '../../contexts/AppContext';
import EditProfile from './EditProfile';
import FriendsList from './FriendsList';
import MoodAnalytics from './MoodAnalytics';
import '../../styles/components/profile.css';

function UserProfile() {
    const { user, showError } = useApp();
    const [profile, setProfile] = useState(null);
    const [stats, setStats] = useState(null);
    const [activeTab, setActiveTab] = useState('profile');
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadProfileData();
    }, []);

    const loadProfileData = async () => {
        try {
            setLoading(true);
            const [profileResponse, statsResponse] = await Promise.all([
                usersAPI.getProfile(),
                usersAPI.getStats()
            ]);

            setProfile(profileResponse.data);
            setStats(statsResponse.data.stats);
        } catch (error) {
            showError('Failed to load profile data');
            console.error('Profile load error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleProfileUpdate = (updatedProfile) => {
        setProfile(prev => ({
            ...prev,
            profile: { ...prev.profile, ...updatedProfile }
        }));
        setIsEditing(false);
    };

    const tabs = [
        { id: 'profile', label: 'Profile', icon: User },
        { id: 'friends', label: 'Friends', icon: Users },
        { id: 'analytics', label: 'Analytics', icon: BarChart3 },
        { id: 'achievements', label: 'Achievements', icon: Trophy }
    ];

    if (loading) {
        return (
            <div className="profile-page loading">
                <div className="loading-spinner">Loading profile...</div>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="profile-page error">
                <p>Failed to load profile</p>
            </div>
        );
    }

    const { user: userData, profile: profileData } = profile;

    return (
        <div className="profile-page">
            {/* Profile Header */}
            <div className="profile-header">
                <div className="profile-cover">
                    <div className="cover-gradient"></div>
                    <div className="profile-info">
                        <div className="avatar-section">
                            <div className="profile-avatar">
                                {userData.name ? userData.name.charAt(0).toUpperCase() : 'U'}
                            </div>
                            <div className="profile-main-info">
                                <h1>{userData.name}</h1>
                                <p className="profile-role">{userData.role}</p>
                                <p className="profile-bio">
                                    {profileData.bio || 'Welcome to my Mehfil profile!'}
                                </p>
                            </div>
                        </div>
                        
                        <div className="profile-actions">
                            <button
                                className="edit-profile-btn"
                                onClick={() => setIsEditing(true)}
                            >
                                <Edit3 size={16} />
                                Edit Profile
                            </button>
                        </div>
                    </div>
                </div>

                {/* Quick Stats */}
                {stats && (
                    <div className="profile-quick-stats">
                        <div className="stat-item">
                            <div className="stat-value">{stats.mood?.currentStreak || 0}</div>
                            <div className="stat-label">Day Streak</div>
                        </div>
                        <div className="stat-item">
                            <div className="stat-value">{stats.habits?.totalHabits || 0}</div>
                            <div className="stat-label">Habits</div>
                        </div>
                        <div className="stat-item">
                            <div className="stat-value">{stats.social?.connections || 0}</div>
                            <div className="stat-label">Friends</div>
                        </div>
                        <div className="stat-item">
                            <div className="stat-value">{stats.achievements?.unlocked || 0}</div>
                            <div className="stat-label">Achievements</div>
                        </div>
                    </div>
                )}
            </div>

            {/* Navigation Tabs */}
            <div className="profile-navigation">
                {tabs.map(tab => {
                    const IconComponent = tab.icon;
                    return (
                        <button
                            key={tab.id}
                            className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab.id)}
                        >
                            <IconComponent size={18} />
                            <span>{tab.label}</span>
                        </button>
                    );
                })}
            </div>

            {/* Tab Content */}
            <div className="profile-content">
                {activeTab === 'profile' && (
                    <div className="tab-panel">
                        {isEditing ? (
                            <EditProfile
                                profile={profile}
                                onSave={handleProfileUpdate}
                                onCancel={() => setIsEditing(false)}
                            />
                        ) : (
                            <div className="profile-details">
                                <div className="details-section">
                                    <h3>Personal Information</h3>
                                    <div className="details-grid">
                                        <div className="detail-item">
                                            <User size={18} />
                                            <div className="detail-content">
                                                <label>Full Name</label>
                                                <span>{userData.name}</span>
                                            </div>
                                        </div>
                                        <div className="detail-item">
                                            <Mail size={18} />
                                            <div className="detail-content">
                                                <label>Email</label>
                                                <span>{userData.email}</span>
                                            </div>
                                        </div>
                                        <div className="detail-item">
                                            <Calendar size={18} />
                                            <div className="detail-content">
                                                <label>Age</label>
                                                <span>{userData.age} years</span>
                                            </div>
                                        </div>
                                        <div className="detail-item">
                                            <div className="detail-content">
                                                <label>Gender</label>
                                                <span className="capitalize">{userData.gender}</span>
                                            </div>
                                        </div>
                                        {profileData.location && (
                                            <div className="detail-item">
                                                <MapPin size={18} />
                                                <div className="detail-content">
                                                    <label>Location</label>
                                                    <span>{profileData.location}</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="details-section">
                                    <h3>Interests & Goals</h3>
                                    <div className="interests-container">
                                        {userData.interests.map((interest, index) => (
                                            <span key={index} className="interest-tag">
                                                {interest}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                {profileData.bio && (
                                    <div className="details-section">
                                        <h3>About Me</h3>
                                        <p className="bio-text">{profileData.bio}</p>
                                    </div>
                                )}

                                <div className="details-section">
                                    <h3>Account Information</h3>
                                    <div className="account-info">
                                        <div className="info-item">
                                            <label>Member Since</label>
                                            <span>
                                                {new Date(userData.createdAt).toLocaleDateString('en-US', {
                                                    year: 'numeric',
                                                    month: 'long',
                                                    day: 'numeric'
                                                })}
                                            </span>
                                        </div>
                                        <div className="info-item">
                                            <label>Theme Preference</label>
                                            <span className="capitalize">{profileData.theme || 'light'}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === 'friends' && (
                    <div className="tab-panel">
                        <FriendsList />
                    </div>
                )}

                {activeTab === 'analytics' && (
                    <div className="tab-panel">
                        <MoodAnalytics />
                    </div>
                )}

                {activeTab === 'achievements' && (
                    <div className="tab-panel">
                        <div className="achievements-preview">
                            <h3>Your Achievements</h3>
                            <p>View and manage your achievements in the dedicated achievements section.</p>
                            <button 
                                className="view-all-btn"
                                onClick={() => window.location.href = '/dashboard/achievements'}
                            >
                                View All Achievements
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default UserProfile;