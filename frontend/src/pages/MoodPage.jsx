import { useState } from "react";
import { moodAPI } from "../services/api";

export default function MoodPage() {
    const [date, setDate] = useState("");
    const [score, setScore] = useState("");
    const [notes, setNotes] = useState("");

    const [days, setDays] = useState("");
    const [average, setAverage] = useState(null);

    async function handleAddMood() {
        if (!date || !score) {
            alert("Please fill all fields");
            return;
        }

        try {
            await moodAPI.addMood({
                date,
                score: Number(score),
                notes
            });
            alert("Mood added!");
        } catch (err) {
            alert("Failed to add mood");
            console.error(err);
        }
    }

    async function handleAverage() {
        if (!days) {
            alert("Enter days");
            return;
        }

        try {
            const res = await moodAPI.getAverage(days);
            setAverage(res.data.average || "No data");
        } catch (err) {
            alert("Error fetching average mood");
        }
    }

    return (
        <div style={{ padding: "20px" }}>
            <h2>Mood Tracker</h2>

            <h3>Add Mood</h3>
            <input placeholder="Date" onChange={(e) => setDate(e.target.value)} /><br />
            <input placeholder="Score (1-10)" type="number" onChange={(e) => setScore(e.target.value)} /><br />
            <input placeholder="Notes (optional)" onChange={(e) => setNotes(e.target.value)} /><br />
            <button onClick={handleAddMood}>Add Mood</button>

            <h3>Average Mood</h3>
            <input placeholder="Days" type="number" onChange={(e) => setDays(e.target.value)} /><br />
            <button onClick={handleAverage}>Get Average</button>

            {average !== null && <p>Average Mood: {average}</p>}
        </div>
    );
}
