
import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../api";
import "./Register.css";

function Register() {
  const navigate = useNavigate();
  const location = useLocation();

  const { login } = useAuth();

  
const destination = location.state?.from || "/dashboard";
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const data = await apiRequest("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          password: formData.password,
        }),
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
      <div className="auth-image register-image">
        <div className="auth-image-overlay">
          <Link to="/" className="auth-brand">
            B. <span>BREW HAVEN</span>
          </Link>

          <div className="auth-image-content">
            <span className="auth-eyebrow">
              A NEW CHAPTER BEGINS HERE
            </span>

            <h1>
              Come for the
              <br />
              Coffee.
              <br />
              <i>Stay for the Moments.</i>
            </h1>

            <p>
              Become part of our little coffee-loving community.
            </p>
          </div>

          <span className="auth-image-bottom">
            EST. WITH LOVE · BREW HAVEN COFFEEHOUSE
          </span>
        </div>
      </div>

      <div className="auth-form-side register-form-side">
        <Link to="/" className="auth-mobile-brand">
          B. BREW HAVEN
        </Link>

        <div className="auth-form-container">
          <span className="auth-eyebrow">
            JOIN OUR COFFEE COMMUNITY
          </span>

          <h2>
            Create <i>Account.</i>
          </h2>

          <p className="auth-description">
            Your favourite coffee moments start right here.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="auth-input-group">
              <label>Full Name</label>

              <input
                type="text"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    name: e.target.value,
                  })
                }
                required
              />
            </div>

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
              <label>Phone Number</label>

              <input
                type="tel"
                placeholder="Enter your phone number"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    phone: e.target.value,
                  })
                }
                required
              />
            </div>

            <div className="auth-input-group">
              <label>Password</label>

              <input
                type="password"
                placeholder="Create a password"
                minLength="6"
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

            <div className="auth-input-group">
              <label>Confirm Password</label>

              <input
                type="password"
                placeholder="Confirm your password"
                minLength="6"
                value={formData.confirmPassword}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    confirmPassword: e.target.value,
                  })
                }
                required
              />
            </div>

            {error && <p className="auth-error" role="alert">{error}</p>}

            <button type="submit" className="auth-submit" disabled={loading}>
              {loading ? "CREATING ACCOUNT..." : <>CREATE ACCOUNT <span>→</span></>}
            </button>
          </form>

          <div className="auth-divider">
            <span>OR</span>
          </div>

          <p className="auth-switch">
            Already part of Brew Haven?

            <Link
              to="/login"
              state={{ from: destination }}
            >
              Sign in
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

export default Register;
