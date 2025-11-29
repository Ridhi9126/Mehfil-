import React, { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import Login from "../components/auth/Login";
import Signup from "../components/auth/Signup";
import ForgotPassword from "../components/auth/ForgotPassword";

function LoginPage() {
    const [currentView, setCurrentView] = useState("login");
    const { login, signup } = useAuth();
    const navigate = useNavigate();

    const handleLogin = async (email, password) => {
        try {
            const user = await login(email, password);
            navigate("/dashboard");
        } catch (err) {
            alert("Login failed");
        }
    };

    const handleSignup = async (data) => {
        try {
            const user = await signup(data);
            if (user) navigate("/dashboard");
        } catch (err) {
            alert("Signup failed");
        }
    };

    return (
        <>
            {currentView === "login" && (
                <Login
                    onLogin={handleLogin}
                    onSwitchToSignup={() => setCurrentView("signup")}
                    onForgotPassword={() => setCurrentView("forgot")}
                />
            )}

            {currentView === "signup" && (
                <Signup
                    onSignup={handleSignup}
                    onSwitchToLogin={() => setCurrentView("login")}
                />
            )}

            {currentView === "forgot" && (
                <ForgotPassword onBackToLogin={() => setCurrentView("login")} />
            )}
        </>
    );
}

export default LoginPage;
