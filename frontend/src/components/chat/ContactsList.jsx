import React, { useState } from 'react';
import { Search, UserPlus, X, Users, MessageCircle } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import '../../styles/components/chat.css';

function ContactsList({ 
    conversations, 
    activeConversation, 
    onSelectConversation, 
    onStartNewChat,
    onClose 
}) {
    const { user } = useApp();
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState('chats');

    // Sample contacts data
    const sampleContacts = [
        {
            id: '5',
            name: 'Sanjay Gupta',
            avatar: '',
            isOnline: true,
            mutualInterests: ['Meditation', 'Yoga'],
            lastActive: new Date(Date.now() - 1800000).toISOString()
        },
        {
            id: '6',
            name: 'Neha Singh',
            avatar: '',
            isOnline: false,
            mutualInterests: ['Reading', 'Writing'],
            lastActive: new Date(Date.now() - 7200000).toISOString()
        },
        {
            id: '7',
            name: 'Amit Verma',
            avatar: '',
            isOnline: true,
            mutualInterests: ['Exercise', 'Nutrition'],
            lastActive: new Date(Date.now() - 1200000).toISOString()
        }
    ];

    const filteredConversations = conversations.filter(conv =>
        conv.participant.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const filteredContacts = sampleContacts.filter(contact =>
        contact.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const formatTime = (timestamp) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;

        if (diff < 60000) return 'Now';
        if (diff < 3600000) return `${Math.floor(diff / 60000)}m`;
        if (diff < 86400000) return `${Math.floor(diff / 3600000)}h`;
        if (diff < 604800000) return `${Math.floor(diff / 86400000)}d`;
        
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    const truncateText = (text, maxLength = 35) => {
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + '...';
    };

    return (
        <div className="contacts-list">
            {/* Header */}
            <div className="contacts-header">
                <div className="header-content">
                    <h3>Messages</h3>
                    <button 
                        className="new-chat-btn"
                        onClick={() => setActiveTab('contacts')}
                        title="New chat"
                    >
                        <UserPlus size={20} />
                    </button>
                </div>
                <button 
                    className="close-contacts-btn"
                    onClick={onClose}
                >
                    <X size={20} />
                </button>
            </div>

            {/* Search */}
            <div className="contacts-search">
                <Search size={18} />
                <input
                    type="text"
                    placeholder="Search messages and people..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {/* Tabs */}
            <div className="contacts-tabs">
                <button
                    className={`tab-btn ${activeTab === 'chats' ? 'active' : ''}`}
                    onClick={() => setActiveTab('chats')}
                >
                    <MessageCircle size={16} />
                    Chats
                </button>
                <button
                    className={`tab-btn ${activeTab === 'contacts' ? 'active' : ''}`}
                    onClick={() => setActiveTab('contacts')}
                >
                    <Users size={16} />
                    Contacts
                </button>
            </div>

            {/* Content */}
            <div className="contacts-content">
                {activeTab === 'chats' ? (
                    <>
                        {filteredConversations.length === 0 ? (
                            <div className="empty-state">
                                <MessageCircle size={48} />
                                <p>No conversations yet</p>
                                <small>Start a conversation to see it here</small>
                            </div>
                        ) : (
                            <div className="conversations-list">
                                {filteredConversations.map(conversation => (
                                    <div
                                        key={conversation.id}
                                        className={`conversation-item ${
                                            activeConversation?.id === conversation.id ? 'active' : ''
                                        }`}
                                        onClick={() => onSelectConversation(conversation)}
                                    >
                                        <div className="conversation-avatar">
                                            {conversation.participant.name.charAt(0).toUpperCase()}
                                            {conversation.participant.isOnline && (
                                                <div className="online-indicator"></div>
                                            )}
                                        </div>

                                        <div className="conversation-content">
                                            <div className="conversation-header">
                                                <span className="participant-name">
                                                    {conversation.participant.name}
                                                </span>
                                                <span className="last-message-time">
                                                    {formatTime(conversation.lastMessage.timestamp)}
                                                </span>
                                            </div>

                                            <div className="conversation-preview">
                                                <p className="last-message">
                                                    {truncateText(conversation.lastMessage.text)}
                                                </p>
                                                {conversation.unreadCount > 0 && (
                                                    <div className="unread-badge">
                                                        {conversation.unreadCount}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                ) : (
                    <>
                        <div className="contacts-section">
                            <h4>Suggested Connections</h4>
                            {filteredContacts.length === 0 ? (
                                <div className="empty-state">
                                    <Users size={48} />
                                    <p>No contacts found</p>
                                    <small>Try adjusting your search</small>
                                </div>
                            ) : (
                                <div className="contacts-grid">
                                    {filteredContacts.map(contact => (
                                        <div
                                            key={contact.id}
                                            className="contact-card"
                                            onClick={() => onStartNewChat(contact)}
                                        >
                                            <div className="contact-avatar">
                                                {contact.name.charAt(0).toUpperCase()}
                                                {contact.isOnline && (
                                                    <div className="online-indicator"></div>
                                                )}
                                            </div>

                                            <div className="contact-info">
                                                <span className="contact-name">
                                                    {contact.name}
                                                </span>
                                                <div className="mutual-interests">
                                                    {contact.mutualInterests.slice(0, 2).map(interest => (
                                                        <span key={interest} className="interest-tag">
                                                            {interest}
                                                        </span>
                                                    ))}
                                                    {contact.mutualInterests.length > 2 && (
                                                        <span className="more-interests">
                                                            +{contact.mutualInterests.length - 2}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <button className="start-chat-btn">
                                                <MessageCircle size={16} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="community-section">
                            <h4>Communities</h4>
                            <div className="communities-list">
                                <div className="community-item">
                                    <div className="community-avatar">📚</div>
                                    <div className="community-info">
                                        <span className="community-name">Book Lovers</span>
                                        <span className="member-count">245 members</span>
                                    </div>
                                </div>
                                <div className="community-item">
                                    <div className="community-avatar">🧘</div>
                                    <div className="community-info">
                                        <span className="community-name">Mindfulness Group</span>
                                        <span className="member-count">156 members</span>
                                    </div>
                                </div>
                                <div className="community-item">
                                    <div className="community-avatar">💪</div>
                                    <div className="community-info">
                                        <span className="community-name">Fitness Enthusiasts</span>
                                        <span className="member-count">189 members</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

export default ContactsList;