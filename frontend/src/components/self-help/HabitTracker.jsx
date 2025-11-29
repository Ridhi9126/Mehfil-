import React, { useState, useEffect } from "react";
import { habitsAPI } from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import { useApp } from "../../contexts/AppContext";

export default function HabitTracker() {
    const { user } = useAuth();
    const { showError } = useApp();

    const [habits, setHabits] = useState([]);
    const [newHabit, setNewHabit] = useState("");

    useEffect(() => {
        loadHabits();
    }, []);

    const loadHabits = async () => {
        try {
            const res = await habitsAPI.list(user.email);
            setHabits(res.data.habits || []);
        } catch {
            showError("Failed to load habits");
        }
    };

    const addHabit = async () => {
        if (!newHabit.trim()) return;

        await habitsAPI.addHabit(user.email, newHabit);
        setNewHabit("");
        loadHabits();
    };

    const completeHabit = async (name) => {
        await habitsAPI.completeHabit(user.email, name);
        loadHabits();
    };

    return (
        <div>
            <h3>Daily Habits</h3>

            <div className="habit-add-box">
                <input
                    value={newHabit}
                    onChange={(e) => setNewHabit(e.target.value)}
                    className="habit-input"
                    placeholder="Add a habit..."
                />
                <button onClick={addHabit}>Add</button>
            </div>

            {habits.map((h, i) => {
                const streak = h.completedDates?.length || 0;
                return (
                    <div className="habit-list-item" key={i}>
                        <div className="habit-list-content">
                            <span className="habit-list-name">{h.name}</span>
                            <span className="habit-list-stats">Streak: {streak}</span>
                        </div>

                        <button className="complete-btn"
                            onClick={() => completeHabit(h.name)}>
                            ✔ Done
                        </button>
                    </div>
                );
            })}
        </div>
    );
}
