import React, { useEffect, useState } from 'react';
import { X, Trophy, Star, Share2, Award } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import '../../styles/components/achievements.css';

function AchievementPopup() {
    const { modals, closeModal, showSuccess } = useApp();
    const [achievement, setAchievement] = useState(null);
    const [showShare, setShowShare] = useState(false);
    const [isClosing, setIsClosing] = useState(false);

    useEffect(() => {
        if (modals.achievement) {
            setAchievement(modals.achievement);
            setIsClosing(false);
            
            // Auto-close after 5 seconds
            const timer = setTimeout(() => {
                handleClose();
            }, 5000);

            return () => clearTimeout(timer);
        }
    }, [modals.achievement]);

    const handleClose = () => {
        setIsClosing(true);
        setTimeout(() => {
            closeModal('achievement');
            setAchievement(null);
            setShowShare(false);
        }, 300);
    };

    const handleShare = async () => {
        if (!achievement) return;

        const shareText = `🎉 I just unlocked the "${achievement.name}" achievement on Mehfil! ${achievement.description}`;
        
        if (navigator.share) {
            try {
                await navigator.share({
                    title: 'Mehfil Achievement Unlocked!',
                    text: shareText,
                    url: window.location.origin,
                });
                showSuccess('Achievement shared!');
            } catch (error) {
                if (error.name !== 'AbortError') {
                    // Fallback to clipboard
                    await handleCopyToClipboard(shareText);
                }
            }
        } else {
            await handleCopyToClipboard(shareText);
        }
    };

    const handleCopyToClipboard = async (text) => {
        try {
            await navigator.clipboard.writeText(text);
            showSuccess('Achievement copied to clipboard!');
            setShowShare(false);
        } catch (error) {
            console.error('Failed to copy to clipboard:', error);
            showSuccess('Failed to share achievement');
        }
    };

    const getAchievementIcon = (category) => {
        switch (category) {
            case 'mood':
                return '😊';
            case 'habits':
                return '💪';
            case 'social':
                return '👥';
            case 'journal':
                return '📝';
            default:
                return '🎯';
        }
    };

    const getRarityColor = (points) => {
        if (points >= 50) return '#f6ad55'; // Gold - Rare
        if (points >= 25) return '#a0aec0'; // Silver - Uncommon
        return '#e2e8f0'; // Bronze - Common
    };

    if (!modals.achievement || !achievement) return null;

    return (
        <div className={`achievement-popup-overlay ${isClosing ? 'closing' : ''}`}>
            <div className="achievement-popup">
                {/* Confetti Effect */}
                <div className="confetti">
                    {[...Array(50)].map((_, i) => (
                        <div
                            key={i}
                            className="confetti-piece"
                            style={{
                                '--delay': Math.random() * 2 + 's',
                                '--rotation': Math.random() * 360 + 'deg',
                                '--x': (Math.random() - 0.5) * 100 + 'vw',
                                '--y': (Math.random() - 0.5) * 100 + 'vh',
                                '--color': `hsl(${Math.random() * 360}, 100%, 50%)`
                            }}
                        />
                    ))}
                </div>

                <div className="popup-content">
                    <button 
                        className="close-btn"
                        onClick={handleClose}
                    >
                        <X size={20} />
                    </button>

                    <div className="achievement-header">
                        <div className="trophy-icon">
                            <Trophy size={48} color={getRarityColor(achievement.points)} />
                            <div className="sparkle-effect">
                                {[...Array(8)].map((_, i) => (
                                    <div
                                        key={i}
                                        className="sparkle"
                                        style={{
                                            '--sparkle-delay': i * 0.1 + 's',
                                            '--sparkle-rotation': i * 45 + 'deg'
                                        }}
                                    />
                                ))}
                            </div>
                        </div>
                        
                        <h2>Achievement Unlocked!</h2>
                        <div className="celebration-text">🎉 Congratulations! 🎉</div>
                    </div>

                    <div className="achievement-details">
                        <div className="achievement-badge">
                            <span className="badge-icon">
                                {getAchievementIcon(achievement.category)}
                            </span>
                            <div className="badge-content">
                                <h3 className="achievement-name">{achievement.name}</h3>
                                <p className="achievement-description">
                                    {achievement.description}
                                </p>
                            </div>
                        </div>

                        <div className="achievement-meta">
                            <div className="meta-item">
                                <Award size={16} />
                                <span>{achievement.points} Points</span>
                            </div>
                            <div className="meta-item">
                                <Star size={16} />
                                <span className="category-tag">
                                    {achievement.category.charAt(0).toUpperCase() + achievement.category.slice(1)}
                                </span>
                            </div>
                        </div>

                        {achievement.badge && (
                            <div className="badge-unlocked">
                                <div className="badge-display">
                                    <span className="badge-emoji">{achievement.badge}</span>
                                </div>
                                <p>New badge added to your collection!</p>
                            </div>
                        )}
                    </div>

                    <div className="popup-actions">
                        <button
                            className="share-btn"
                            onClick={handleShare}
                        >
                            <Share2 size={16} />
                            Share Achievement
                        </button>
                        <button
                            className="continue-btn"
                            onClick={handleClose}
                        >
                            Continue
                        </button>
                    </div>

                    {showShare && (
                        <div className="share-options">
                            <p>Share your achievement with friends!</p>
                            <div className="share-buttons">
                                <button className="share-option">Twitter</button>
                                <button className="share-option">Facebook</button>
                                <button className="share-option">Copy Link</button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default AchievementPopup;