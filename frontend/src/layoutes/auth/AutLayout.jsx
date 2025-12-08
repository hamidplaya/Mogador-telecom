//AutLayout.jsx
import { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Login from "../../pages/Authentication/Login.JSX";
import { Route_Dashboard } from "../../router";
import "./auth.css";

export default function AutLayout() {
    const { user, isChecking } = useAuth();

    const [theme, setTheme] = useState(() => {
        return localStorage.getItem("auth_theme") || "gradient";
    });

    useEffect(() => {
        localStorage.setItem("auth_theme", theme);
    }, [theme]);

    if (isChecking)
        return (
            <div className="auth-loading-screen">
                <div className="spinner"></div>
                <p>Checking authentication...</p>
            </div>
        );

    if (user) {
        return <Navigate to={Route_Dashboard} replace />;
    }

    return (
        <>
            <div className="theme-switcher">
                <button onClick={() => setTheme("default")}>Default</button>
                <button onClick={() => setTheme("gradient")}>Gradient</button>
                <button onClick={() => setTheme("image")}>Image</button>
                <button onClick={() => setTheme("glass")}>Glass</button>
            </div>

            <div className={`auth-container theme-${theme}`}>
                <div className="login-card">
                    <h4 className="text-center mb-4">Login Form</h4>
                    <Login />
                </div>
            </div>
        </>
    );
}
