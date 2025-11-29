import React, { useState, useEffect } from 'react';
import { Users, UserPlus, Search, Filter, MessageCircle, MoreVertical } from 'lucide-react';
import { usersAPI, chatAPI } from '../../services/api';
import { useApp } from '../../contexts/AppContext';
import '../../styles/components/profile.css';

function FriendsList() {
    const { showSuccess, showError } = useApp();
    const [connections, setConnections] = useState([]);
    const [suggestions, setSuggestions] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [activeFilter, setActiveFilter] = useState('all');

    useEffect(() => {
        loadFriendsData();
    }, []);

    const loadFriendsData = async () => {
        try {
            setLoading(true);
            const [connectionsResponse, suggestionsResponse] = await Promise.all([
                usersAPI.getConnections(),
                usersAPI.getSuggestions()
            ]);

            setConnections(connectionsResponse.data.connections);
            setSuggestions(suggestionsResponse.data.suggestions);
        } catch (error) {
            showError('Failed to load friends data');
            console.error('Friends load error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddFriend = async (userId) => {
        try {
            await usersAPI.addConnection(userId);
            showSuccess('Connection request sent!');
            loadFriendsData(); // Refresh the list
        } catch (error) {
            showError('Failed to send connection request');
        }
    };

    const handleStartChat = async (userId) => {
        try {
            const response = await chatAPI.startConversation(userId);
            showSuccess('Conversation started!');
            // In a real app, you might navigate to the chat
            console.log('Chat started:', response.data);
        } catch (error) {
            showError('Failed to start conversation');
        }
    };

    const filteredConnections = connections.filter(connection =>
        connection.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
        (activeFilter === 'all' || 
         (activeFilter === 'recent' && isRecentConnection(connection.connectedSince)))
    );

    const isRecentConnection = (dateString) => {
        const connectionDate = new Date(dateString);
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return connectionDate > weekAgo;
    };

    if (loading) {
        return (
            <div className="friends-list loading">
                <div className="loading-spinner">Loading friends...</div>
            </div>
        );
    }

    return (
        <div className="friends-list">
            {/* Header */}
            <div className="friends-header">
                <div className="friends-title">
                    <Users size={24} />
                    <h3>Your Connections</h3>
                    <span className="friends-count">{connections.length} friends</span>
                </div>
                
                <div className="friends-actions">
                    <div className="search-box">
                        <Search size={16} />
                        <input
                            type="text"
                            placeholder="Search friends..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    
                    <div className="filter-group">
                        <Filter size={16} />
                        <select
                            value={activeFilter}
                            onChange={(e) => setActiveFilter(e.target.value)}
                        >
                            <option value="all">All Friends</option>
                            <option value="recent">Recent</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Connections List */}
            <div className="connections-section">
                <h4>Your Connections</h4>
                
                {filteredConnections.length === 0 ? (
                    <div className="empty-state">
                        <Users size={48} />
                        <p>No connections found</p>
                        <small>
                            {connections.length === 0 
                                ? "Start connecting with people to build your network"
                                : "Try adjusting your search or filters"
                            }
                        </small>
                    </div>
                ) : (
                    <div className="connections-grid">
                        {filteredConnections.map(connection => (
                            <div key={connection.id} className="connection-card">
                                <div className="connection-header">
                                    <div className="connection-avatar">
                                        {connection.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="connection-info">
                                        <h5>{connection.name}</h5>
                                        <div className="connection-meta">
                                            <span>{connection.commonInterests.length} common interests</span>
                                            <span>Connected {formatConnectionDate(connection.connectedSince)}</span>
                                        </div>
                                    </div>
                                    <div className="connection-actions">
                                        <button
                                            className="action-btn chat-btn"
                                            onClick={() => handleStartChat(connection.id)}
                                            title="Start chat"
                                        >
                                            <MessageCircle size={16} />
                                        </button>
                                        <button className="action-btn more-btn">
                                            <MoreVertical size={16} />
                                        </button>
                                    </div>
                                </div>
                                
                                {connection.commonInterests.length > 0 && (
                                    <div className="common-interests">
                                        <label>Common Interests:</label>
                                        <div className="interests-tags">
                                            {connection.commonInterests.map((interest, index) => (
                                                <span key={index} className="interest-tag small">
                                                    {interest}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Suggestions Section */}
            {suggestions.length > 0 && (
                <div className="suggestions-section">
                    <h4>People You May Know</h4>
                    <div className="suggestions-grid">
                        {suggestions.slice(0, 6).map(suggestion => (
                            <div key={suggestion.id} className="suggestion-card">
                                <div className="suggestion-avatar">
                                    {suggestion.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="suggestion-info">
                                    <h5>{suggestion.name}</h5>
                                    <p>{suggestion.age} • {suggestion.role}</p>
                                    <div className="match-score">
                                        <div 
                                            className="score-bar"
                                            style={{ width: `${suggestion.matchScore}%` }}
                                        ></div>
                                        <span>{suggestion.matchScore}% match</span>
                                    </div>
                                    {suggestion.commonInterests.length > 0 && (
                                        <div className="suggestion-interests">
                                            {suggestion.commonInterests.slice(0, 2).map(interest => (
                                                <span key={interest} className="interest-tag micro">
                                                    {interest}
                                                </span>
                                            ))}
                                            {suggestion.commonInterests.length > 2 && (
                                                <span className="more-count">
                                                    +{suggestion.commonInterests.length - 2}
                                                </span>
                                            )}
                                        </div>
                                    )}
                                </div>
                                <button
                                    className="add-friend-btn"
                                    onClick={() => handleAddFriend(suggestion.id)}
                                >
                                    <UserPlus size={16} />
                                    Connect
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Friends Statistics */}
            <div className="friends-stats">
                <div className="stat-card">
                    <div className="stat-value">{connections.length}</div>
                    <div className="stat-label">Total Connections</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">
                        {connections.filter(c => isRecentConnection(c.connectedSince)).length}
                    </div>
                    <div className="stat-label">New This Week</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">
                        {Math.round(connections.reduce((acc, conn) => 
                            acc + conn.commonInterests.length, 0) / Math.max(connections.length, 1)
                        )}
                    </div>
                    <div className="stat-label">Avg Common Interests</div>
                </div>
            </div>
        </div>
    );
}

// Helper function to format connection date
function formatConnectionDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return `${Math.floor(diffDays / 30)} months ago`;
}

export default FriendsList;