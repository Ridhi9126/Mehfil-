import React from "react";
import { useApp } from "../contexts/AppContext";

import ConnectionSuggestions from "../components/home/ConnectionsSuggestions";
import DailyAffirmation from "../components/home/DailyAffirmation";
import QuickActions from "../components/home/QuickActions";

import "../styles/components/home.css";

function HomePage() {
    const { user } = useApp();

    return (
        <div className="home-page" style={{ padding: 20 }}>
            <h2>Welcome back, {user?.name || "Friend"} 👋</h2>

            {/* Daily Affirmation */}
            <section style={{ marginTop: 16 }}>
                <DailyAffirmation />
            </section>

            {/* Quick Actions */}
            <section style={{ marginTop: 16 }}>
                <QuickActions />
            </section>

            {/* Connection Suggestions */}
            <section style={{ marginTop: 16 }}>
                <ConnectionSuggestions />
            </section>
        </div>
    );
}

export default HomePage;
