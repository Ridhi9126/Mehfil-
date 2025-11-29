import React, { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useApp } from "../../contexts/AppContext";

export default function GoalForm() {
    const { user } = useAuth();
    const { showError } = useApp();

    const [goals, setGoals] = useState(user.goalsList || []);
    const [newGoal, setNewGoal] = useState("");

    const addGoal = () => {
        if (!newGoal.trim()) return showError("Enter a goal");
        const updated = [...goals, { title: newGoal, completed: false }];
        setGoals(updated);
        setNewGoal("");
    };

    const toggleGoal = (index) => {
        const updated = [...goals];
        updated[index].completed = !updated[index].completed;
        setGoals(updated);
    };

    return (
        <div style={{ maxWidth: 500 }}>
            <h3>Set Goals</h3>

            <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
                <input
                    value={newGoal}
                    onChange={(e) => setNewGoal(e.target.value)}
                    placeholder="Add new goal..."
                    style={{ flex: 1 }}
                />
                <button onClick={addGoal}>Add</button>
            </div>

            <div>
                {goals.length === 0 && <p>No goals yet</p>}

                {goals.map((g, i) => (
                    <div key={i} style={{
                        padding: 12,
                        border: "1px solid #ddd",
                        borderRadius: 10,
                        marginBottom: 10,
                        display: "flex",
                        justifyContent: "space-between",
                    }}>
                        <span style={{
                            textDecoration: g.completed ? "line-through" : "none",
                            opacity: g.completed ? 0.6 : 1
                        }}>
                            {g.title}
                        </span>
                        <button onClick={() => toggleGoal(i)}>
                            {g.completed ? "Undo" : "Done"}
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}
