import React, { useState } from 'react';
import { Save, X, Camera, MapPin, User, Type } from 'lucide-react';
import { usersAPI } from '../../services/api';
import { useApp } from '../../contexts/AppContext';
import '../../styles/components/profile.css';

function EditProfile({ profile, onSave, onCancel }) {
    const { showSuccess, showError } = useApp();
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({
        name: profile.user.name,
        age: profile.user.age,
        location: profile.profile?.location || '',
        bio: profile.profile?.bio || '',
        theme: profile.profile?.theme || 'light'
    });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);

        try {
            await usersAPI.updateProfile(formData);
            showSuccess('Profile updated successfully!');
            onSave(formData);
        } catch (error) {
            showError('Failed to update profile');
        } finally {
            setSaving(false);
        }
    };

    const handleChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const themes = [
        { id: 'light', name: 'Light', color: '#ffffff' },
        { id: 'dark', name: 'Dark', color: '#1a202c' },
        { id: 'blue', name: 'Blue', color: '#667eea' },
        { id: 'green', name: 'Green', color: '#48bb78' },
        { id: 'purple', name: 'Purple', color: '#9f7aea' }
    ];

    return (
        <div className="edit-profile">
            <div className="edit-profile-header">
                <h3>Edit Profile</h3>
                <p>Update your personal information and preferences</p>
            </div>

            <form onSubmit={handleSubmit} className="edit-profile-form">
                {/* Basic Information */}
                <div className="form-section">
                    <h4>Basic Information</h4>
                    <div className="form-grid">
                        <div className="form-group">
                            <label htmlFor="name">
                                <User size={16} />
                                Full Name
                            </label>
                            <input
                                id="name"
                                type="text"
                                value={formData.name}
                                onChange={(e) => handleChange('name', e.target.value)}
                                placeholder="Enter your full name"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="age">Age</label>
                            <input
                                id="age"
                                type="number"
                                value={formData.age}
                                onChange={(e) => handleChange('age', parseInt(e.target.value))}
                                min="13"
                                max="120"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="location">
                                <MapPin size={16} />
                                Location
                            </label>
                            <input
                                id="location"
                                type="text"
                                value={formData.location}
                                onChange={(e) => handleChange('location', e.target.value)}
                                placeholder="City, Country"
                            />
                        </div>
                    </div>
                </div>

                {/* Bio */}
                <div className="form-section">
                    <h4>About Me</h4>
                    <div className="form-group">
                        <label htmlFor="bio">
                            <Type size={16} />
                            Bio
                        </label>
                        <textarea
                            id="bio"
                            value={formData.bio}
                            onChange={(e) => handleChange('bio', e.target.value)}
                            placeholder="Tell others about yourself..."
                            rows={4}
                            maxLength={500}
                        />
                        <div className="char-counter">
                            {formData.bio.length}/500 characters
                        </div>
                    </div>
                </div>

                {/* Theme Preferences */}
                <div className="form-section">
                    <h4>Theme Preferences</h4>
                    <div className="theme-selector">
                        {themes.map(theme => (
                            <label key={theme.id} className="theme-option">
                                <input
                                    type="radio"
                                    name="theme"
                                    value={theme.id}
                                    checked={formData.theme === theme.id}
                                    onChange={(e) => handleChange('theme', e.target.value)}
                                />
                                <div 
                                    className="theme-preview"
                                    style={{ backgroundColor: theme.color }}
                                >
                                    {formData.theme === theme.id && (
                                        <div className="theme-check">✓</div>
                                    )}
                                </div>
                                <span>{theme.name}</span>
                            </label>
                        ))}
                    </div>
                </div>

                {/* Avatar Upload (Placeholder) */}
                <div className="form-section">
                    <h4>Profile Picture</h4>
                    <div className="avatar-upload">
                        <div className="current-avatar">
                            <div className="avatar-preview">
                                {profile.user.name ? profile.user.name.charAt(0).toUpperCase() : 'U'}
                            </div>
                        </div>
                        <div className="upload-actions">
                            <button type="button" className="upload-btn">
                                <Camera size={16} />
                                Change Photo
                            </button>
                            <span className="upload-hint">
                                Recommended: 500x500px, JPG or PNG
                            </span>
                        </div>
                    </div>
                </div>

                {/* Form Actions */}
                <div className="form-actions">
                    <button
                        type="button"
                        className="cancel-btn"
                        onClick={onCancel}
                        disabled={saving}
                    >
                        <X size={16} />
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="save-btn"
                        disabled={saving}
                    >
                        <Save size={16} />
                        {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </form>

            {/* Unsaved Changes Warning */}
            <div className="edit-warning">
                <p>
                    <strong>Note:</strong> Some changes may require a page refresh to take effect.
                </p>
            </div>
        </div>
    );
}

export default EditProfile;