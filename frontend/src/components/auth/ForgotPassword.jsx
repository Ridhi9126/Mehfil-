import React, { useState } from 'react';
import { ArrowLeft, Mail, HelpCircle } from 'lucide-react';
import '../../styles/components/auth.css';

function ForgotPassword({ onSubmit, onBackToLogin }) {
    const [formData, setFormData] = useState({
        email: '',
        securityAnswer: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const result = await onSubmit(formData);
            setSuccess(result.message || 'Password reset instructions sent to your email');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <div className="auth-header">
                    <button
                        className="back-button"
                        onClick={onBackToLogin}
                        disabled={loading}
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <HelpCircle size={48} className="auth-icon" />
                    <h2>Reset Password</h2>
                    <p>Enter your details to reset your password</p>
                </div>

                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="success-message">
                        {success}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="input-group">
                        <Mail size={20} className="input-icon" />
                        <input
                            type="email"
                            placeholder="Email Address"
                            value={formData.email}
                            onChange={(e) => handleChange('email', e.target.value)}
                            required
                            disabled={loading}
                        />
                    </div>

                    <div className="input-group">
                        <HelpCircle size={20} className="input-icon" />
                        <input
                            type="text"
                            placeholder="What was your first pet's name?"
                            value={formData.securityAnswer}
                            onChange={(e) => handleChange('securityAnswer', e.target.value)}
                            required
                            disabled={loading}
                        />
                    </div>

                    <button
                        type="submit"
                        className="auth-button primary"
                        disabled={loading}
                    >
                        {loading ? 'Processing...' : 'Reset Password'}
                    </button>
                </form>

                <div className="auth-footer">
                    <button
                        type="button"
                        className="auth-link"
                        onClick={onBackToLogin}
                        disabled={loading}
                    >
                        Back to Login
                    </button>
                </div>
            </div>
        </div>
    );
}

export default ForgotPassword;