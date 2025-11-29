import React from 'react';
import { RefreshCw, Heart } from 'lucide-react';
import "../../styles/components/home.css";

function DailyAffirmation({ affirmation, onRefresh }) {
    return (
        <div className="daily-affirmation-card">
            <div className="affirmation-header">
                <Heart size={20} className="affirmation-icon" />
                <h4>Daily Affirmation</h4>
                <button
                    className="refresh-btn"
                    onClick={onRefresh}
                    title="Get new affirmation"
                >
                    <RefreshCw size={16} />
                </button>
            </div>

            <div className="affirmation-content">
                <p className="affirmation-text">"{affirmation}"</p>
            </div>

            <div className="affirmation-footer">
                <small>Take a moment to reflect on this</small>
            </div>
        </div>
    );
}

export default DailyAffirmation;