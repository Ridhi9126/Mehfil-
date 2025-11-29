import React, { useState } from "react";
import { moodAPI } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import { useApp } from "../../contexts/AppContext";

export default function MoodTracker() {
    const { user } = useAuth();
    const { showError, showSuccess } = useApp();

    const [selectedMood, setSelectedMood] = useState(null);
    const [loading, setLoading] = useState(false);

    const moods = [
        { emoji: "😄", score: 5, label: "Very Happy" },
        { emoji: "🙂", score: 4, label: "Happy" },
        { emoji: "😐", score: 3, label: "Neutral" },
        { emoji: "☹️", score: 2, label: "Sad" },
        { emoji: "😢", score: 1, label: "Very Sad" }
    ];

    const submitMood = async () => {
        if (!selectedMood)
            return showError("Please select a mood");

        try {
            setLoading(true);

            const today = new Date().toISOString().split("T")[0];

            await moodAPI.addMood({
                email: user.email,
                date: today,
                score: selectedMood.score,
                notes: selectedMood.label
            });

            showSuccess(`Mood saved: ${selectedMood.label} ${selectedMood.emoji}`);

            // reset UI
            setSelectedMood(null);

        } catch (err) {
            console.error(err);
            showError("Failed to save mood");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: 10 }}>
            <h3>Your Mood Today</h3>

            {/* Mood options */}
            <div style={{
                display: "flex",
                gap: 12,
                marginTop: 10,
                marginBottom: 20
            }}>
                {moods.map((m, i) => (
                    <button
                        key={i}
                        onClick={() => setSelectedMood(m)}
                        style={{
                            fontSize: 32,
                            padding: 10,
                            borderRadius: "10px",
                            border: selectedMood?.emoji === m.emoji ? "2px solid #4f46e5" : "1px solid #ddd",
                            background: "white",
                            cursor: "pointer"
                        }}
                    >
                        {m.emoji}
                    </button>
                ))}
            </div>

            {/* Save button */}
            <button
                disabled={loading}
                onClick={submitMood}
                style={{
                    padding: "10px 20px",
                    background: "#4f46e5",
                    color: "white",
                    borderRadius: "8px",
                    border: "none",
                    cursor: "pointer",
                    opacity: loading ? 0.6 : 1
                }}
            >
                {loading ? "Saving..." : "Save Mood"}
            </button>
        </div>
    );
}
