import React, { useState } from "react";
import { useApp } from "../../contexts/AppContext";

export default function Journal({ user }) {
    const { showError } = useApp();
    const [text, setText] = useState("");
    const [saving, setSaving] = useState(false);

    const saveJournal = async () => {
        try {
            setSaving(true);
            // For now we store locally or call a backend endpoint if available
            // If you later add a POST /api/journal endpoint, replace with it.
            alert("Journal saved (local demo)");
            setText("");
        } catch (err) {
            console.error(err);
            showError?.("Failed to save journal");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div style={{ padding: 12, border: "1px solid #eee", borderRadius: 8 }}>
            <h3 style={{ marginTop: 0 }}>Write a short journal</h3>
            <textarea value={text} onChange={e => setText(e.target.value)} rows={8} style={{ width: "100%" }} />
            <div style={{ marginTop: 8 }}>
                <button onClick={saveJournal} disabled={saving} style={{ padding: "8px 12px" }}>
                    {saving ? "Saving..." : "Save Journal"}
                </button>
            </div>
        </div>
    );
}
