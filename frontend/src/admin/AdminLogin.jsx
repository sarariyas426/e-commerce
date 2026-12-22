import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../api";
import "./AdminLogin.css";

function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const data = await apiRequest("/admin/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      // Store admin authentication details
      localStorage.setItem("adminToken", data.token);
      localStorage.setItem("adminData", JSON.stringify(data.admin));

      // Navigate to Admin Dashboard
      navigate("/admin");

    } catch (error) {
      console.error("Admin Login Error:", error);
      setError(error.message || "Unable to connect to server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <div className="admin-login-logo">☕</div>

        <span className="admin-login-label">BREW HAVEN</span>
        <h1>Admin Login</h1>
        <p>Welcome back! Please login to your dashboard.</p>

        <form onSubmit={handleLogin}>
          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter admin email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && (
            <div className="admin-login-error">
              {error}
            </div>
          )}

          <button type="submit" disabled={loading}>
            {loading
              ? "Logging in..."
              : "Login to Dashboard →"}
          </button>
        </form>

        <div className="admin-login-footer">
          © 2026 Brew Haven. Admin Panel.
        </div>
      </div>
    </div>
  );
}

export default AdminLogin;