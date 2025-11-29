import React, { useState } from "react";
import { usersAPI } from "../services/api";

export default function UserPage() {
    const [data, setData] = useState({
        name: "",
        email: "",
        gender: "",
        age: "",
        role: "",
        interests: ""
    });

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    function updateField(e) {
        setData({ ...data, [e.target.name]: e.target.value });
    }

    async function handleCreate() {
        setMessage("");
        setLoading(true);

        try {
            const payload = {
                name: data.name,
                email: data.email,
                gender: data.gender,
                age: parseInt(data.age),
                role: data.role,
                interests: data.interests
                    .split(",")
                    .map((i) => i.trim())
            };

            await usersAPI.create(payload);

            setMessage("✅ User created successfully!");
        } catch (err) {
            console.error(err);
            setMessage("❌ Error creating user");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div style={{ padding: "20px", maxWidth: "400px", margin: "0 auto" }}>
            <h2>Create User</h2>

            <input
                name="name"
                placeholder="Name"
                value={data.name}
                onChange={updateField}
            /><br />

            <input
                name="email"
                placeholder="Email"
                value={data.email}
                onChange={updateField}
            /><br />

            <input
                name="gender"
                placeholder="Gender"
                value={data.gender}
                onChange={updateField}
            /><br />

            <input
                name="age"
                placeholder="Age"
                type="number"
                value={data.age}
                onChange={updateField}
            /><br />

            <input
                name="role"
                placeholder="Role"
                value={data.role}
                onChange={updateField}
            /><br />

            <input
                name="interests"
                placeholder="Interests (comma separated)"
                value={data.interests}
                onChange={updateField}
            /><br /><br />

            <button onClick={handleCreate} disabled={loading}>
                {loading ? "Creating..." : "Create User"}
            </button>

            {message && (
                <p style={{ marginTop: "10px" }}>
                    {message}
                </p>
            )}
        </div>
    );
}
