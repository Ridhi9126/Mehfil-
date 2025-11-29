import React, { useState } from 'react';
import { User, Mail, Calendar, Target, Heart, ArrowLeft, Lock } from 'lucide-react';
import '../../styles/components/auth.css';

function Signup({ onSignup, onSwitchToLogin }) {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        gender: "",
        age: "",
        role: "",
        interests: [],
        password: "",
        confirmPassword: ""
    });

    const [currentInterest, setCurrentInterest] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const interestOptions = [
        "Reading", "Writing", "Music", "Art", "Sports",
        "Cooking", "Travel", "Photography", "Gaming",
        "Meditation", "Yoga", "Movies", "Dancing"
    ];

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const addInterest = () => {
        if (currentInterest && !formData.interests.includes(currentInterest)) {
            setFormData(prev => ({
                ...prev,
                interests: [...prev.interests, currentInterest]
            }));
        }
        setCurrentInterest("");
    };

    const removeInterest = (value) => {
        setFormData(prev => ({
            ...prev,
            interests: prev.interests.filter(i => i !== value)
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (formData.password.length < 5) {
            return setError("Password must be at least 5 characters.");
        }

        if (formData.password !== formData.confirmPassword) {
            return setError("Passwords do not match.");
        }

        if (!formData.interests.length) {
            return setError("Please add at least one interest.");
        }

        try {
            setLoading(true);
            await onSignup(formData);
        } catch (err) {
            setError(err.message || "Signup failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card signup-card">

                <div className="auth-header">
                    <button className="back-button" onClick={onSwitchToLogin}>
                        <ArrowLeft size={20} />
                    </button>

                    <User size={48} className="auth-icon" />
                    <h2>Create Account</h2>
                    <p>Join the Mehfil community 💜</p>
                </div>

                {error && <div className="error-message">{error}</div>}

                <form className="auth-form" onSubmit={handleSubmit}>

                    {/* NAME + EMAIL */}
                    <div className="form-row">
                        <div className="input-group">
                            <User className="input-icon" size={20} />
                            <input
                                type="text"
                                placeholder="Full Name"
                                value={formData.name}
                                onChange={(e) => handleChange("name", e.target.value)}
                                required
                            />
                        </div>

                        <div className="input-group">
                            <Mail className="input-icon" size={20} />
                            <input
                                type="email"
                                placeholder="Email"
                                value={formData.email}
                                onChange={(e) => handleChange("email", e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    {/* GENDER + AGE */}
                    <div className="form-row">
                        <div className="input-group">
                            <select
                                value={formData.gender}
                                onChange={(e) => handleChange("gender", e.target.value)}
                                required
                            >
                                <option value="">Select Gender</option>
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                                <option value="other">Other</option>
                            </select>
                        </div>

                        <div className="input-group">
                            <Calendar className="input-icon" size={20} />
                            <input
                                type="number"
                                placeholder="Age"
                                min="13"
                                max="120"
                                value={formData.age}
                                onChange={(e) => handleChange("age", e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    {/* ROLE */}
                    <div className="input-group">
                        <Target className="input-icon" size={20} />
                        <input
                            type="text"
                            placeholder="Role / About you"
                            value={formData.role}
                            onChange={(e) => handleChange("role", e.target.value)}
                            required
                        />
                    </div>

                    {/* PASSWORDS */}
                    <div className="form-row">
                        <div className="input-group">
                            <Lock className="input-icon" size={20} />
                            <input
                                type="password"
                                placeholder="Password"
                                value={formData.password}
                                onChange={(e) => handleChange("password", e.target.value)}
                                required
                            />
                        </div>

                        <div className="input-group">
                            <Lock className="input-icon" size={20} />
                            <input
                                type="password"
                                placeholder="Confirm Password"
                                value={formData.confirmPassword}
                                onChange={(e) => handleChange("confirmPassword", e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    {/* INTERESTS */}
                    <div className="interests-section">
                        <label className="section-label">
                            <Heart size={16} />
                            Interests
                        </label>

                        <div className="interest-input-group">
                            <input
                                type="text"
                                placeholder="Add interest"
                                value={currentInterest}
                                onChange={(e) => setCurrentInterest(e.target.value)}
                            />

                            <button
                                type="button"
                                onClick={addInterest}
                                disabled={!currentInterest}
                                className="add-interest-btn"
                            >
                                Add
                            </button>
                        </div>

                        <div className="selected-interests">
                            {formData.interests.map((i, idx) => (
                                <span className="interest-tag" key={idx}>
                                    {i}
                                    <button type="button" onClick={() => removeInterest(i)}>×</button>
                                </span>
                            ))}
                        </div>

                        <div className="interest-suggestions">
                            {interestOptions.map((i) => (
                                <button
                                    key={i}
                                    type="button"
                                    className={`suggestion-tag ${formData.interests.includes(i) ? "selected" : ""}`}
                                    onClick={() =>
                                        !formData.interests.includes(i) &&
                                        handleChange("interests", [...formData.interests, i])
                                    }
                                >
                                    {i}
                                </button>
                            ))}
                        </div>
                    </div>

                    <button type="submit" className="auth-button primary" disabled={loading}>
                        {loading ? "Creating..." : "Create Account"}
                    </button>
                </form>

                <div className="auth-footer">
                    <span>Already have an account? </span>
                    <button className="auth-link" onClick={onSwitchToLogin}>
                        Sign In
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Signup;
