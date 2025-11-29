import React from "react";
import "../../styles/components/home.css";

export default function ConnectionsList({ connections = [] }) {
    return (
        <div className="connections-card">
            <div className="connections-header">
                <h4>Your Connections</h4>
            </div>

            {connections.length === 0 ? (
                <p className="no-suggestions">No connections yet.</p>
            ) : (
                <ul className="connection-list">
                    {connections.map((c, index) => (
                        <li key={index} className="connection-item">
                            <div className="suggestion-avatar">
                                {c.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="connection-info">
                                <p className="connection-name">{c.name}</p>
                                <small>{c.email}</small>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
