import React, { useState, useEffect } from "react";
import { affirmationsAPI, usersAPI } from "../services/api";
import { useApp } from "../contexts/AppContext";
import { useAuth } from "../contexts/AuthContext";

import WelcomeBanner from "../components/dashboard/WelcomeBanner";
import DailyAffirmation from "../components/home/DailyAffirmation";
import ConnectionSuggestions from "../components/home/ConnectionsSuggestions";
import ConnectionsList from "../components/home/ConnectionsList";
import QuickActions from "../components/home/QuickActions";

import "../styles/components/home.css";

function HomePage() {
    const { user } = useAuth();
    const { showError, setUserData } = useApp();

    const [affirmation, setAffirmation] = useState("");
    const [suggestions, setSuggestions] = useState([]);
    const [connections, setConnections] = useState([]);   // connected users objects
    const [loading, setLoading] = useState(true);

    // load when user becomes available
    useEffect(() => {
        if (user) loadHomeData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);

    const loadHomeData = async () => {
        if (!user) {
            console.warn("No user in HomePage — cannot load data.");
            return;
        }

        try {
            setLoading(true);

            // 1 — AFFIRMATION
            try {
                const affirmationRes = await affirmationsAPI.getDaily();
                setAffirmation(affirmationRes.data?.affirmation || "");
            } catch (err) {
                console.warn("Affirmation failed", err);
                setAffirmation("");
            }

            // 2 — SUGGESTIONS
            try {
                const suggestionsRes = await usersAPI.getSuggestions(user.email);
                setSuggestions(suggestionsRes.data?.suggestions || []);
            } catch (err) {
                console.warn("Suggestions failed", err);
                setSuggestions([]);
            }

            // 3 — CONNECTIONS (server should provide /connections?email=... returning { connections: [ {name,email,...} ] })
            let connList = [];
            try {
                const connectionsRes = await usersAPI.getConnections(user.email);
                connList = connectionsRes.data?.connections || [];
                setConnections(connList);
            } catch (err) {
                console.warn("Connections fetch failed", err);
                setConnections([]);
            }

            // 4 — Stats (update home dashboard stats)
            try {
                const statsRes = await usersAPI.getStats(user.email);
                setUserData(prev => ({
                    ...prev,
                    user,
                    stats: {
                        ...statsRes.data.stats,
                        // ensure connections count matches fetched list if available
                        connections: Array.isArray(connList) ? connList.length : (statsRes.data.stats?.connections ?? 0)
                    }
                }));
            } catch (err) {
                console.warn("Stats fetch failed", err);
            }

        } catch (err) {
            console.error("HOME ERROR:", err);
            showError?.("Failed to load homepage data.");
        } finally {
            setLoading(false);
        }
    };

    const refreshAffirmation = async () => {
        try {
            const res = await affirmationsAPI.getDaily();
            setAffirmation(res.data?.affirmation || "");
        } catch {
            showError?.("Failed to refresh affirmation");
        }
    };

    if (!user) {
        return (
            <div className="home-page">
                <h2>User not logged in</h2>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="home-page loading">
                <div className="loading-spinner">Loading Mehfil...</div>
            </div>
        );
    }

    return (
        <div className="home-page">
            <WelcomeBanner
                user={user}
                affirmation={affirmation}
                connections={connections}   // optional: banner can use this if needed
            />

            <div className="home-grid">
                <div className="home-main">
                    <section className="quick-actions-section">
                        <h3>Quick Actions</h3>
                        <QuickActions />
                    </section>


                </div>

                <div className="home-sidebar">
                    <DailyAffirmation
                        affirmation={affirmation}
                        onRefresh={refreshAffirmation}
                    />

                    <ConnectionSuggestions
                        suggestions={suggestions}
                        onRefresh={loadHomeData}   // will re-fetch suggestions & connections after connect
                    />

                    {/* Optional small connections list in sidebar (keeps main layout) */}
                    <ConnectionsList connections={connections} />
                </div>
            </div>
        </div>
    );
}

export default HomePage;
