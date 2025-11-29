import React, { useState, useEffect } from "react";
import { Send, Search, Users, Plus, MoreVertical } from "lucide-react";
import { chatAPI } from "../services/api";
import { useApp } from "../contexts/AppContext";
import "../styles/components/chat.css";

function ChatPage() {
    const { showError } = useApp();

    const [conversations, setConversations] = useState([]);
    const [activeConversation, setActiveConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);

    useEffect(() => {
        loadConversations();
    }, []);

    const loadConversations = async () => {
        try {
            setLoading(true);
            const res = await chatAPI.getConversations();
            const list = res?.data?.conversations || [];
            setConversations(list);
            if (list.length > 0) setActiveConversation(list[0]);
        } catch (err) {
            console.error("Conversation error:", err);
            showError("Could not load conversations");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (activeConversation) {
            loadMessages(activeConversation.id);
        }
    }, [activeConversation]);

    const loadMessages = async (id) => {
        try {
            const res = await chatAPI.getMessages(id);
            setMessages(res?.data?.messages || []);
        } catch (err) {
            console.error("Messages error:", err);
            showError("Could not load messages");
        }
    };

    const sendMessage = async () => {
        if (!newMessage.trim() || !activeConversation) return;

        try {
            setSending(true);
            const res = await chatAPI.sendMessage(activeConversation.id, newMessage);
            const msg = res?.data?.message;

            if (msg) setMessages((prev) => [...prev, msg]);

            setNewMessage("");
        } catch (err) {
            console.error("Send message error:", err);
            showError("Failed to send message");
        } finally {
            setSending(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    if (loading) {
        return (
            <div className="chat-page loading">
                <div className="loading-spinner">Loading chats...</div>
            </div>
        );
    }

    return (
        <div className="chat-page">
            {/* same UI... unchanged */}
        </div>
    );
}

export default ChatPage;
