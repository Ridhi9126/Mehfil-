import React, { useState, useEffect } from 'react';
import { Trophy, Lock, Award, Filter, Search, Download } from 'lucide-react';
import { achievementsAPI } from '../../services/api';
import { useApp } from '../../contexts/AppContext';
import '../../styles/components/achievements.css';

function Badges() {
    const { showError, showSuccess } = useApp();
    const [badges, setBadges] = useState([]);
    const [filteredBadges, setFilteredBadges] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filter, setFilter] = useState('all');
    const [sortBy, setSortBy] = useState('rarity');

    useEffect(() => {
        loadBadges();
    }, []);

    useEffect(() => {
        filterAndSortBadges();
    }, [badges, searchTerm, filter, sortBy]);

    const loadBadges = async () => {
        try {
            setLoading(true);
            const response = await achievementsAPI.getAll();
            const achievements = response.data.achievements;
            
            // Convert achievements to badges format
            const badgesData = achievements.map(achievement => ({
                id: achievement.id,
                name: achievement.name,
                description: achievement.description,
                category: achievement.category,
                points: achievement.points,
                unlocked: achievement.unlocked,
                badge: achievement.badge || getDefaultBadge(achievement.category),
                unlockedAt: achievement.unlocked ? new Date().toISOString() : null,
                rarity: getRarity(achievement.points),
                progress: achievement.progress || 0,
                requirement: achievement.requirement || 1
            }));

            setBadges(badgesData);
        } catch (error) {
            showError('Failed to load badges');
            console.error('Badges load error:', error);
        } finally {
            setLoading(false);
        }
    };

    const getDefaultBadge = (category) => {
        const badges = {
            mood: '😊',
            habits: '💪',
            social: '👥',
            journal: '📝',
            general: '🎯'
        };
        return badges[category] || '⭐';
    };

    const getRarity = (points) => {
        if (points >= 50) return 'legendary';
        if (points >= 25) return 'epic';
        if (points >= 15) return 'rare';
        return 'common';
    };

    const filterAndSortBadges = () => {
        let filtered = badges.filter(badge => {
            const matchesSearch = searchTerm === '' || 
                badge.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                badge.description.toLowerCase().includes(searchTerm.toLowerCase());
            
            const matchesFilter = filter === 'all' || 
                (filter === 'unlocked' && badge.unlocked) ||
                (filter === 'locked' && !badge.unlocked) ||
                badge.category === filter;

            return matchesSearch && matchesFilter;
        });

        // Sort badges
        filtered.sort((a, b) => {
            switch (sortBy) {
                case 'rarity':
                    const rarityOrder = { legendary: 4, epic: 3, rare: 2, common: 1 };
                    return rarityOrder[b.rarity] - rarityOrder[a.rarity];
                case 'points':
                    return b.points - a.points;
                case 'name':
                    return a.name.localeCompare(b.name);
                case 'date':
                    if (!a.unlockedAt && !b.unlockedAt) return 0;
                    if (!a.unlockedAt) return 1;
                    if (!b.unlockedAt) return -1;
                    return new Date(b.unlockedAt) - new Date(a.unlockedAt);
                default:
                    return 0;
            }
        });

        setFilteredBadges(filtered);
    };

    const getRarityColor = (rarity) => {
        const colors = {
            common: '#a0aec0',
            rare: '#48bb78',
            epic: '#667eea',
            legendary: '#f6ad55'
        };
        return colors[rarity] || '#a0aec0';
    };

    const getRarityLabel = (rarity) => {
        const labels = {
            common: 'Common',
            rare: 'Rare',
            epic: 'Epic',
            legendary: 'Legendary'
        };
        return labels[rarity] || 'Common';
    };

    const exportBadges = () => {
        const unlockedBadges = badges.filter(badge => badge.unlocked);
        const data = {
            totalBadges: badges.length,
            unlockedBadges: unlockedBadges.length,
            completionPercentage: ((unlockedBadges.length / badges.length) * 100).toFixed(1),
            badges: unlockedBadges.map(badge => ({
                name: badge.name,
                description: badge.description,
                category: badge.category,
                points: badge.points,
                rarity: badge.rarity,
                unlockedAt: badge.unlockedAt
            }))
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'mehfil-badges.json';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        showSuccess('Badges exported successfully!');
    };

    const categories = [
        { id: 'all', label: 'All Badges', icon: '🏆' },
        { id: 'unlocked', label: 'Unlocked', icon: '🔓' },
        { id: 'locked', label: 'Locked', icon: '🔒' },
        { id: 'mood', label: 'Mood', icon: '😊' },
        { id: 'habits', label: 'Habits', icon: '💪' },
        { id: 'social', label: 'Social', icon: '👥' },
        { id: 'journal', label: 'Journal', icon: '📝' }
    ];

    if (loading) {
        return (
            <div className="badges-container loading">
                <div className="loading-spinner">Loading badges...</div>
            </div>
        );
    }

    return (
        <div className="badges-container">
            <div className="badges-header">
                <div className="header-content">
                    <h2>Your Badges</h2>
                    <p>Collect badges by completing achievements and reaching milestones</p>
                </div>
                
                <div className="header-stats">
                    <div className="stat-card">
                        <Trophy size={24} />
                        <div className="stat-info">
                            <span className="stat-value">
                                {badges.filter(b => b.unlocked).length}/{badges.length}
                            </span>
                            <span className="stat-label">Badges Collected</span>
                        </div>
                    </div>
                    
                    <button 
                        className="export-btn"
                        onClick={exportBadges}
                        disabled={badges.filter(b => b.unlocked).length === 0}
                    >
                        <Download size={16} />
                        Export
                    </button>
                </div>
            </div>

            {/* Filters and Search */}
            <div className="badges-controls">
                <div className="search-box">
                    <Search size={16} />
                    <input
                        type="text"
                        placeholder="Search badges..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>

                <div className="filter-group">
                    <div className="filter-item">
                        <Filter size={14} />
                        <select
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                        >
                            {categories.map(category => (
                                <option key={category.id} value={category.id}>
                                    {category.icon} {category.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="filter-item">
                        <span>Sort by:</span>
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                        >
                            <option value="rarity">Rarity</option>
                            <option value="points">Points</option>
                            <option value="name">Name</option>
                            <option value="date">Date Unlocked</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Badges Grid */}
            <div className="badges-grid">
                {filteredBadges.length === 0 ? (
                    <div className="no-badges">
                        <Trophy size={48} />
                        <h3>No badges found</h3>
                        <p>Try adjusting your search or filters</p>
                    </div>
                ) : (
                    filteredBadges.map(badge => (
                        <div
                            key={badge.id}
                            className={`badge-card ${badge.unlocked ? 'unlocked' : 'locked'} ${badge.rarity}`}
                        >
                            <div className="badge-header">
                                <div 
                                    className="badge-icon"
                                    style={{ 
                                        backgroundColor: getRarityColor(badge.rarity) + '20',
                                        borderColor: getRarityColor(badge.rarity)
                                    }}
                                >
                                    {badge.unlocked ? (
                                        <span className="badge-emoji">{badge.badge}</span>
                                    ) : (
                                        <Lock size={20} />
                                    )}
                                </div>
                                
                                <div className="badge-rarity">
                                    <span 
                                        className="rarity-dot"
                                        style={{ backgroundColor: getRarityColor(badge.rarity) }}
                                    />
                                    {getRarityLabel(badge.rarity)}
                                </div>
                            </div>

                            <div className="badge-content">
                                <h4 className="badge-name">{badge.name}</h4>
                                <p className="badge-description">{badge.description}</p>
                                
                                <div className="badge-meta">
                                    <div className="meta-item">
                                        <Award size={14} />
                                        <span>{badge.points} pts</span>
                                    </div>
                                    <div className="meta-item">
                                        <span className="category">{badge.category}</span>
                                    </div>
                                </div>

                                {!badge.unlocked && (
                                    <div className="progress-section">
                                        <div className="progress-bar">
                                            <div 
                                                className="progress-fill"
                                                style={{ 
                                                    width: `${(badge.progress / badge.requirement) * 100}%` 
                                                }}
                                            />
                                        </div>
                                        <span className="progress-text">
                                            {badge.progress}/{badge.requirement}
                                        </span>
                                    </div>
                                )}

                                {badge.unlocked && badge.unlockedAt && (
                                    <div className="unlocked-date">
                                        Unlocked {new Date(badge.unlockedAt).toLocaleDateString()}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Rarity Legend */}
            <div className="rarity-legend">
                <h4>Rarity Levels</h4>
                <div className="legend-items">
                    <div className="legend-item">
                        <span 
                            className="legend-color"
                            style={{ backgroundColor: getRarityColor('legendary') }}
                        />
                        <span>Legendary (50+ pts)</span>
                    </div>
                    <div className="legend-item">
                        <span 
                            className="legend-color"
                            style={{ backgroundColor: getRarityColor('epic') }}
                        />
                        <span>Epic (25-49 pts)</span>
                    </div>
                    <div className="legend-item">
                        <span 
                            className="legend-color"
                            style={{ backgroundColor: getRarityColor('rare') }}
                        />
                        <span>Rare (15-24 pts)</span>
                    </div>
                    <div className="legend-item">
                        <span 
                            className="legend-color"
                            style={{ backgroundColor: getRarityColor('common') }}
                        />
                        <span>Common (1-14 pts)</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Badges;s