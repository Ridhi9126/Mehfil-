import React from 'react';
import { Check, CheckCheck, Clock } from 'lucide-react';
import '../../styles/components/chat.css';

function MessageList({ messages, currentUserId }) {
    const formatMessageTime = (timestamp) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;

        // If message is from today, show time only
        if (date.toDateString() === now.toDateString()) {
            return date.toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit',
                hour12: false 
            });
        }

        // If message is from yesterday, show "Yesterday"
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        if (date.toDateString() === yesterday.toDateString()) {
            return 'Yesterday ' + date.toLocaleTimeString('en-US', { 
                hour: '2-digit', 
                minute: '2-digit',
                hour12: false 
            });
        }

        // If message is from this week, show day name
        if (diff < 604800000) {
            return date.toLocaleDateString('en-US', { 
                weekday: 'short',
                hour: '2-digit',
                minute: '2-digit',
                hour12: false
            });
        }

        // Otherwise show full date
        return date.toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        });
    };

    const shouldShowTimestamp = (currentMessage, previousMessage, index) => {
        if (index === 0) return true;

        const currentTime = new Date(currentMessage.timestamp);
        const previousTime = new Date(previousMessage.timestamp);
        const timeDiff = currentTime - previousTime;

        // Show timestamp if messages are more than 5 minutes apart
        return timeDiff > 300000; // 5 minutes in milliseconds
    };

    const groupMessagesByDate = () => {
        const groups = [];
        let currentGroup = [];

        messages.forEach((message, index) => {
            if (index === 0) {
                currentGroup.push(message);
                return;
            }

            const currentTime = new Date(message.timestamp);
            const previousTime = new Date(messages[index - 1].timestamp);
            const timeDiff = currentTime - previousTime;

            // Group messages that are less than 5 minutes apart and from same sender
            if (timeDiff < 300000 && message.senderId === messages[index - 1].senderId) {
                currentGroup.push(message);
            } else {
                groups.push([...currentGroup]);
                currentGroup = [message];
            }
        });

        if (currentGroup.length > 0) {
            groups.push(currentGroup);
        }

        return groups;
    };

    const messageGroups = groupMessagesByDate();

    if (messages.length === 0) {
        return (
            <div className="empty-messages">
                <div className="empty-icon">💬</div>
                <h4>No messages yet</h4>
                <p>Start the conversation by sending a message!</p>
            </div>
        );
    }

    return (
        <div className="message-list">
            {messageGroups.map((group, groupIndex) => {
                const firstMessage = group[0];
                const isCurrentUser = firstMessage.senderId === currentUserId;
                const showTimestamp = shouldShowTimestamp(
                    firstMessage, 
                    messages[groupIndex > 0 ? groupIndex - 1 : 0], 
                    groupIndex
                );

                return (
                    <div key={groupIndex} className="message-group">
                        {/* Timestamp separator */}
                        {showTimestamp && (
                            <div className="timestamp-separator">
                                <span>{formatMessageTime(firstMessage.timestamp)}</span>
                            </div>
                        )}

                        {/* Message group */}
                        <div className={`message-group-container ${isCurrentUser ? 'outgoing' : 'incoming'}`}>
                            <div className="message-group-content">
                                {group.map((message, messageIndex) => (
                                    <div
                                        key={message.id}
                                        className={`message-bubble ${
                                            isCurrentUser ? 'sent' : 'received'
                                        } ${
                                            messageIndex === group.length - 1 ? 'last' : ''
                                        }`}
                                    >
                                        <div className="message-content">
                                            <p>{message.text}</p>
                                            <div className="message-meta">
                                                <span className="message-time">
                                                    {formatMessageTime(message.timestamp)}
                                                </span>
                                                {isCurrentUser && (
                                                    <div className="message-status">
                                                        {message.isRead ? (
                                                            <CheckCheck size={12} className="read" />
                                                        ) : (
                                                            <Check size={12} className="sent" />
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                );
            })}

            {/* Typing indicator (can be added later) */}
            {/* <div className="typing-indicator">
                <div className="typing-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
                <span>typing...</span>
            </div> */}
        </div>
    );
}

export default MessageList;