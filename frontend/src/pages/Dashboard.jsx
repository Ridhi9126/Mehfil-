import React, { useState, useEffect } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import Header from "../components/dashboard/Header";
import Navigation from "../components/dashboard/Navigation";
import "../styles/components/dashboard.css";

function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Redirect if user is not logged in
  useEffect(() => {
    if (!user) navigate("/login");
  }, [user, navigate]);

  if (!user) return <div>Loading...</div>; // prevents blank page

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="dashboard">
      <Header
        user={user}
        onLogout={handleLogout}
        onMobileMenuToggle={() => setMobileMenuOpen(!mobileMenuOpen)}
      />

      <div className="dashboard-content">
        {/* Fallback wrapper so Navigation cannot break Dashboard */}
        <div style={{ minWidth: 220 }}>
          <Navigation
            currentPath={location.pathname}
            onNavigate={(path) => {
              navigate(path);
              setMobileMenuOpen(false);
            }}
            mobileOpen={mobileMenuOpen}
            onMobileClose={() => setMobileMenuOpen(false)}
          />
        </div>

        <main className="main-content">
          <div className="content-wrapper">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

export default Dashboard;
