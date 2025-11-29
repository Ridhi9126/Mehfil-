import React from "react";
import { useAuth } from "../contexts/AuthContext";
import "../styles/components/profile.css";

export default function ProfilePage() {
    const { user } = useAuth();

    if (!user) return <p>Loading…</p>;

    // Normalize data (backend may return user.fullName or user.username)
    const fullName = user.name || user.fullName || user.username || "Unknown";
    const email = user.email || "Not provided";
    const age = user.age || "Not set";
    const gender = user.gender || "Not set";
    const interests = Array.isArray(user.interests)
        ? user.interests.join(", ")
        : user.interests || "Not provided";

    return (
        <div className="profile-container">

            {/* Header */}
            <div className="profile-header">
                <h1>Your Profile</h1>
                <p className="subtitle">Manage your personal information</p>
            </div>

            {/* Banner */}
            <div className="profile-banner">
                <div className="profile-avatar">
                    {fullName?.charAt(0).toUpperCase()}
                </div>
            </div>

            {/* Name + Role */}
            <h2 className="profile-name">{fullName}</h2>
            <p className="profile-role">{user.role || "User"}</p>

            {/* Personal Info */}
            <div className="profile-card">
                <h3>Personal Information</h3>

                <div className="info-grid">

                    <div className="info-item">
                        <span className="info-icon">👤</span>
                        <div>
                            <label>Full Name</label>
                            <p>{fullName}</p>
                        </div>
                    </div>

                    <div className="info-item">
                        <span className="info-icon">📧</span>
                        <div>
                            <label>Email</label>
                            <p>{email}</p>
                        </div>
                    </div>

                    <div className="info-item">
                        <span className="info-icon">📅</span>
                        <div>
                            <label>Age</label>
                            <p>{age}</p>
                        </div>
                    </div>

                    <div className="info-item">
                        <span className="info-icon">⚧</span>
                        <div>
                            <label>Gender</label>
                            <p>{gender}</p>
                        </div>
                    </div>

                    <div className="info-item">
                        <span className="info-icon">⭐</span>
                        <div>
                            <label>Interests</label>
                            <p>{interests}</p>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
