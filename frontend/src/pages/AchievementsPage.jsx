import React, { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useApp } from "../contexts/AppContext";

export default function AchievementsPage() {
    const { user } = useAuth();
    const { userData } = useApp();

    const [badges, setBadges] = useState([]);

    useEffect(() => {
        if (!user) return;

        const stats = userData?.stats || user.stats || {};
        const habits = user.habits || [];
        const goals = user.goalsList || [];

        let earned = [];

        // ⭐ STREAK BADGES
        if (stats.streak >= 1) earned.push({ label: "1 Day Mood Streak", emoji: "🟡" });
        if (stats.streak >= 3) earned.push({ label: "3 Day Mood Streak", emoji: "🟣" });
        if (stats.streak >= 7) earned.push({ label: "7 Day Mood Streak", emoji: "🔵" });
        if (stats.streak >= 30) earned.push({ label: "30 Day Mood Streak", emoji: "🔥" });

        // ⭐ HABIT BADGES
        const habitTotal = habits.reduce((sum, h) => sum + (h.completedDates?.length || 0), 0);
        if (habitTotal >= 3) earned.push({ label: "Completed 3 Habits", emoji: "⭐" });
        if (habitTotal >= 7) earned.push({ label: "Completed 7 Habits", emoji: "🌟" });
        if (habitTotal >= 30) earned.push({ label: "Completed 30 Habits", emoji: "💥" });

        // ⭐ GOAL BADGES
        const goalsDone = goals.filter(g => g.completed).length;
        if (goalsDone >= 1) earned.push({ label: "Completed 1 Goal", emoji: "🎯" });
        if (goalsDone >= 5) earned.push({ label: "Completed 5 Goals", emoji: "🏆" });
        if (goalsDone >= 10) earned.push({ label: "Completed 10 Goals", emoji: "👑" });

        setBadges(earned);
    }, [user, userData]);

    if (!user) return <h2 style={{ padding: 20 }}>User not logged in</h2>;

    return (
        <div style={{ padding: 20 }}>
            <h2>Achievements</h2>
            <p>Your journey, your milestones 🌟</p>

            {badges.length === 0 ? (
                <p style={{ marginTop: 20 }}>No achievements yet. Keep going!</p>
            ) : (
                <div style={{
                    marginTop: 20,
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
                    gap: 20
                }}>
                    {badges.map((b, i) => (
                        <div key={i} style={{
                            padding: 20,
                            background: "#fff",
                            borderRadius: 12,
                            border: "1px solid #ddd",
                            textAlign: "center",
                            boxShadow: "0 2px 6px rgba(0,0,0,0.06)"
                        }}>
                            <div style={{ fontSize: 32 }}>{b.emoji}</div>
                            <div style={{ marginTop: 12, fontWeight: 600 }}>{b.label}</div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
