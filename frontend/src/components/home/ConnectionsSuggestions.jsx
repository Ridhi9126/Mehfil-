import React from "react";
import { usersAPI } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import "../../styles/components/home.css";

export default function ConnectionSuggestions({ suggestions = [], onRefresh }) {
    const { user } = useAuth();

    const handleConnect = async (targetEmail) => {
        try {
            console.log("📤 SENDING:", { userEmail: user.email, targetEmail });

            const res = await usersAPI.connect(user.email, targetEmail);

            console.log("✔ CONNECT RESPONSE:", res.data);

            alert("Connected!");

            // SAFETY → only call if exists
            if (typeof onRefresh === "function") {
                onRefresh();
            }

        } catch (err) {
            console.error("❌ CONNECT ERROR:", err);
            alert("Failed to connect");
        }
    };

    return (
        <div className="suggestions-card">
            <h3>Connection Suggestions</h3>

            {suggestions.length === 0 && (
                <p className="empty-text">No suggestions available.</p>
            )}

            <div className="suggestions-list">
                {suggestions.map((item, index) => (
                    <div className="suggestion-item" key={index}>

                        <div className="avatar-circle">
                            {item.name.charAt(0).toUpperCase()}
                        </div>

                        <div className="suggestion-info">
                            <p className="suggestion-name">{item.name}</p>
                        </div>

                        <button
                            className="connect-btn"
                            onClick={() => handleConnect(item.email)}
                        >
                            Connect
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
