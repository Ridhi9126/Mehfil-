import React, { createContext, useContext, useState, useEffect } from "react";
import { authAPI } from "../services/api";  // fixed import ✔

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load saved user on startup
  useEffect(() => {
    const savedUser = localStorage.getItem("mehfil_user");
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem("mehfil_user");
      }
    }
    setLoading(false);
  }, []);

  // LOGIN (FIXED)
  const login = async (email, password) => {
    try {
      const res = await authAPI.login(email, password);  // ✔ pass both
      const userData = res.data.user;

      localStorage.setItem("mehfil_user", JSON.stringify(userData));
      setUser(userData);

      return userData;
    } catch (err) {
      throw new Error(err.response?.data?.error || "Login failed");
    }
  };



  // SIGNUP
  const signup = async (userData) => {
    try {
      const res = await authAPI.signup(userData);

      console.log("🔍 FRONTEND SIGNUP RESPONSE:", res.data);

      const newUser = res.data.user;

      if (!newUser) {
        throw new Error("Backend did not return user object");
      }

      localStorage.setItem("mehfil_user", JSON.stringify(newUser));
      setUser(newUser);

      return newUser;
    } catch (err) {
      throw new Error(err.response?.data?.error || "Signup failed");
    }
  };



  // LOGOUT
  const logout = () => {
    localStorage.removeItem("mehfil_user");
    setUser(null);
    authAPI.logout().catch(() => { });
  };

  const value = {
    user,
    loading,
    login,
    signup,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
