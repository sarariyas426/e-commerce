
import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../api";
import "./Login.css";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
const destination = location.state?.from || "/dashboard";
 

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify(formData),
      });
      login(data.user, data.token);
      navigate(destination, { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-image login-image">
        <div className="auth-image-overlay">
          <Link to="/" className="auth-brand">
            B. <span>BREW HAVEN</span>
          </Link>

          <div className="auth-image-content">
            <span className="auth-eyebrow">
              WELCOME BACK TO YOUR HAPPY PLACE
            </span>

            <h1>
              Good Coffee.
              <br />
              Good Company.
              <br />
              <i>Good Moments.</i>
            </h1>

            <p>
              Your favourite corner of comfort is just a sip away.
            </p>
          </div>

          <span className="auth-image-bottom">
            EST. WITH LOVE · BREW HAVEN COFFEEHOUSE
          </span>
        </div>
      </div>

      <div className="auth-form-side">
        <Link to="/" className="auth-mobile-brand">
          B. BREW HAVEN
        </Link>

        <div className="auth-form-container">
          <span className="auth-eyebrow">
            YOUR TABLE IS WAITING
          </span>

          <h2>
            Welcome <i>Back.</i>
          </h2>

          <p className="auth-description">
            Sign in to continue your Brew Haven experience.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="auth-input-group">
              <label>Email Address</label>

              <input
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    email: e.target.value,
                  })
                }
                required
              />
            </div>

            <div className="auth-input-group">
              <label>Password</label>

              <input
                type="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    password: e.target.value,
                  })
                }
                required
              />
            </div>

            {error && <p className="auth-error" role="alert">{error}</p>}

            <div className="auth-options">
              <label className="remember-option">
                <input type="checkbox" />
                Remember me
              </label>

              <span className="forgot-password">
                Forgot password?
              </span>
            </div>

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? "SIGNING IN..." : <>SIGN IN <span>→</span></>}
            </button>
          </form>

          <div className="auth-divider">
            <span>OR</span>
          </div>

          <p className="auth-switch">
            New to Brew Haven?

            <Link
              to="/register"
              state={{ from: destination }}
            >
              Create an account
            </Link>
          </p>

          <Link to="/" className="back-home">
            ← Back to homepage
          </Link>
        </div>

        <p className="auth-copyright">
          © 2026 BREW HAVEN COFFEEHOUSE. ALL RIGHTS RESERVED.
        </p>
      </div>
    </div>
  );
}

export default Login;
