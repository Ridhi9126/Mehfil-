import React, { useState, useRef, useEffect } from "react";
import {
    Send,
    Paperclip,
    Smile,
    MoreVertical,
    Video,
    Phone,
    Info,
} from "lucide-react";

import ContactsList from "./ContactsList";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";

import { useApp } from "../../contexts/AppContext";
import "../../styles/components/chat.css";

function ChatWindow() {
    const { user } = useApp();

    const [activeConversation, setActiveConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [showContacts, setShowContacts] = useState(false);
    const [loading, setLoading] = useState(false);

    const [typing, setTyping] = useState(false);

    const messagesEndRef = useRef(null);

    /* ----------------------------------------
       SAMPLE CONVERSATIONS
    ---------------------------------------- */
    const sampleConversations = [
        {
            id: "1",
            participant: {
                id: "2",
                name: "Priya Sharma",
                isOnline: true,
                lastSeen: new Date().toISOString(),
            },
            lastMessage: {
                text: "How was your meditation today?",
                timestamp: new Date(Date.now() - 300000).toISOString(),
                isRead: true,
            },
            unreadCount: 0,
        },
        {
            id: "2",
            participant: {
                id: "3",
                name: "Rahul Kumar",
                isOnline: false,
                lastSeen: new Date(Date.now() - 3600000).toISOString(),
            },
            lastMessage: {
                text: "Let's connect for the morning walk!",
                timestamp: new Date(Date.now() - 1800000).toISOString(),
                isRead: false,
            },
            unreadCount: 2,
        },
    ];

    /* ----------------------------------------
       SAMPLE MSG DATA
    ---------------------------------------- */
    const sampleMessages = {
        "1": [
            {
                id: "1",
                senderId: "2",
                text: "Hey there! How are you feeling today?",
                timestamp: new Date(Date.now() - 3600000).toISOString(),
            },
            {
                id: "2",
                senderId: "current-user",
                text: "I'm doing great! Just meditated!",
                timestamp: new Date(Date.now() - 3500000).toISOString(),
            },
        ],
        "2": [
            {
                id: "1",
                senderId: "3",
                text: "Good morning! Walk today?",
                timestamp: new Date(Date.now() - 7200000).toISOString(),
            },
            {
                id: "2",
                senderId: "current-user",
                text: "Yes! What time?",
                timestamp: new Date(Date.now() - 7000000).toISOString(),
            },
        ],
    };

    /* ----------------------------------------
       Load messages when a convo is selected
    ---------------------------------------- */
    useEffect(() => {
        if (!activeConversation) return;

        setLoading(true);

        setTimeout(() => {
            setMessages(sampleMessages[activeConversation.id] || []);
            setLoading(false);
        }, 400);
    }, [activeConversation]);

    /* ----------------------------------------
       Scroll to bottom when messages update
    ---------------------------------------- */
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    /* ----------------------------------------
       SEND A MESSAGE
    ---------------------------------------- */
    const handleSendMessage = (text) => {
        if (!text.trim() || !activeConversation) return;

        const newMessage = {
            id: Date.now().toString(),
            senderId: "current-user",
            text: text.trim(),
            timestamp: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, newMessage]);

        // Simulate receiver typing
        setTyping(true);

        setTimeout(() => {
            const replies = [
                "That's interesting!",
                "Tell me more.",
                "How did that make you feel?",
                "Oh wow, really?",
            ];

            const reply = replies[Math.floor(Math.random() * replies.length)];

            const replyMessage = {
                id: (Date.now() + 1).toString(),
                senderId: activeConversation.participant.id,
                text: reply,
                timestamp: new Date().toISOString(),
            };

            setMessages((prev) => [...prev, replyMessage]);
            setTyping(false);
        }, 1300);
    };

    /* ----------------------------------------
       Helper: format last seen text
    ---------------------------------------- */
    function formatLastSeen(timestamp) {
        const now = new Date();
        const lastSeen = new Date(timestamp);
        const diff = now - lastSeen;

        const mins = Math.floor(diff / 60000);
        const hrs = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (mins < 1) return "just now";
        if (mins < 60) return `${mins}m ago`;
        if (hrs < 24) return `${hrs}h ago`;
        return `${days}d ago`;
    }

    /* ----------------------------------------
       MAIN UI RETURN
    ---------------------------------------- */
    return (
        <div className="chat-window">
            <div className="chat-container">
                {/* CONTACTS LIST */}
                <div className={`contacts-sidebar ${showContacts ? "mobile-open" : ""}`}>
                    <ContactsList
                        conversations={sampleConversations}
                        activeConversation={activeConversation}
                        onSelectConversation={(c) => {
                            setActiveConversation(c);
                            setShowContacts(false);
                        }}
                        onClose={() => setShowContacts(false)}
                    />
                </div>

                {/* MAIN CHAT AREA */}
                <div className="chat-main">
                    {activeConversation ? (
                        <>
                            {/* HEADER */}
                            <div className="chat-header">
                                <button
                                    className="mobile-menu-btn"
                                    onClick={() => setShowContacts(true)}
                                >
                                    {activeConversation.participant.name.charAt(0)}
                                </button>

                                <div className="participant-info">
                                    <h3>{activeConversation.participant.name}</h3>
                                    <span className="participant-status">
                                        {activeConversation.participant.isOnline
                                            ? "Online"
                                            : `Last seen ${formatLastSeen(
                                                activeConversation.participant.lastSeen
                                            )}`}
                                    </span>
                                </div>

                                <div className="chat-actions">
                                    <button className="action-btn">
                                        <Phone size={20} />
                                    </button>
                                    <button className="action-btn">
                                        <Video size={20} />
                                    </button>
                                    <button className="action-btn">
                                        <MoreVertical size={20} />
                                    </button>
                                </div>
                            </div>

                            {/* MESSAGES LIST */}
                            <div className="messages-area">
                                {loading ? (
                                    <div className="loading-messages">
                                        <div className="loading-spinner"></div>
                                        <span>Loading messages...</span>
                                    </div>
                                ) : (
                                    <>
                                        <MessageList
                                            messages={messages}
                                            currentUserId="current-user"
                                        />

                                        {typing && (
                                            <div className="typing-indicator">
                                                {activeConversation.participant.name} is typing
                                                <span className="typing-dots">
                                                    <span className="dot"></span>
                                                    <span className="dot"></span>
                                                    <span className="dot"></span>
                                                </span>
                                            </div>
                                        )}
                                    </>
                                )}

                                <div ref={messagesEndRef} />
                            </div>

                            {/* INPUT BOX */}
                            <MessageInput onSendMessage={handleSendMessage} />
                        </>
                    ) : (
                        <div className="no-chat-selected">
                            <div className="welcome-message">
                                <div className="welcome-icon">💬</div>
                                <h3>Welcome to Mehfil Chat</h3>
                                <p>Select a conversation or start a new one</p>
                                <button
                                    className="start-chat-btn"
                                    onClick={() => setShowContacts(true)}
                                >
                                    Start New Chat
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {showContacts && (
                <div className="mobile-overlay" onClick={() => setShowContacts(false)} />
            )}
        </div>
    );
}

export default ChatWindow;
