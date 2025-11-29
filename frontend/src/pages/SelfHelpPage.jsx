import React, { useEffect, useState } from "react";
import { affirmationsAPI, moodAPI, habitsAPI } from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import { useApp } from "../contexts/AppContext";

import MoodTracker from "../components/self-help/MoodTracker";
import Journal from "../components/self-help/Journal";
import HabitTracker from "../components/self-help/HabitTracker"; // ✔ correct file
import GoalForm from "../components/self-help/GoalForm";
import "../styles/components/home.css";

import "../styles/components/home.css"; // reuse existing styles

const TABS = [
    { id: "mood", label: "Mood" },
    { id: "journal", label: "Journal" },
    { id: "habit", label: "Add Habit" },
    { id: "goals", label: "Set Goals" },
];

export default function SelfHelpPage() {
    const { user } = useAuth();
    const { showError } = useApp();
    const [active, setActive] = useState("mood");
    const [affirmation, setAffirmation] = useState("");
    const [loadingAff, setLoadingAff] = useState(true);

    useEffect(() => {
        loadAffirmation();
    }, []);

    const loadAffirmation = async () => {
        try {
            setLoadingAff(true);
            const res = await affirmationsAPI.getDaily();
            setAffirmation(res.data.affirmation || "");
        } catch (err) {
            console.error("Affirmation load error", err);
            showError?.("Failed to load affirmation");
        } finally {
            setLoadingAff(false);
        }
    };

    // safe guard: if user missing, show friendly note (but don't crash)
    if (!user) {
        return (
            <div className="selfhelp-page" style={{ padding: 24 }}>
                <h2>User not logged in</h2>
                <p>Please login to access self-help tools.</p>
            </div>
        );
    }

    return (
        <div className="selfhelp-page" style={{ padding: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                <div>
                    <h2>Self Help</h2>
                    <p style={{ margin: 0, color: "#666" }}>
                        {loadingAff ? "Loading affirmation..." : affirmation || "Be kind to yourself today."}
                    </p>
                </div>
                <div>
                    <button onClick={loadAffirmation} style={{ padding: "6px 10px", cursor: "pointer" }}>
                        Refresh
                    </button>
                </div>
            </div>

            {/* Tabs */}
            <div style={{ borderBottom: "1px solid #e6e6e6", marginBottom: 16 }}>
                {TABS.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActive(tab.id)}
                        style={{
                            padding: "10px 16px",
                            marginRight: 8,
                            border: "none",
                            borderBottom: active === tab.id ? "3px solid #4f46e5" : "3px solid transparent",
                            background: "transparent",
                            cursor: "pointer",
                            fontWeight: active === tab.id ? 600 : 500,
                        }}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Tab content */}
            <div style={{ minHeight: 240 }}>
                {active === "mood" && <MoodTracker />}
                {active === "journal" && <Journal />}
                {active === "habit" && <HabitTracker />}
                {active === "goals" && <GoalForm />}
            </div>
        </div>
    );
}
