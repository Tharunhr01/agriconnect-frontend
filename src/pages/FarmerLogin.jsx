import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./FarmerLogin.css";

const API_URL = "http://localhost:5000";

function FarmerLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  // ==========================================
  // FARMER LOGIN
  // ==========================================

  const handleLogin = async (event) => {
    event.preventDefault();

    setError("");

    const cleanEmail = email.trim();

    if (!cleanEmail || !password) {
      setError(
        "Please enter email and password."
      );
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/api/auth/login`,
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            email: cleanEmail,
            password: password,
            role: "farmer",
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(
          data.message ||
            "Invalid farmer email or password."
        );

        return;
      }

      // ========================================
      // CHECK USER DATA
      // ========================================

      if (!data.user) {
        setError(
          "Login successful, but farmer information was not received."
        );

        return;
      }

      // ========================================
      // CREATE FARMER USER DATA
      // ========================================

      const farmerUser = {
        ...data.user,

        role: "farmer",

        id: String(
          data.user.id ||
            data.user._id ||
            ""
        ),
      };

      // ========================================
      // CHECK FARMER ID
      // ========================================

      if (!farmerUser.id) {
        setError(
          "Farmer ID was not received from the server."
        );

        return;
      }

      // ========================================
      // SAVE FARMER LOGIN
      // ========================================

      localStorage.setItem(
        "agriUser",
        JSON.stringify(farmerUser)
      );

      // ========================================
      // SUCCESS
      // ========================================

      alert(
        "Farmer login successful!"
      );

      navigate(
        "/farmer-dashboard"
      );
    } catch (error) {
      console.error(
        "Farmer login error:",
        error
      );

      setError(
        "Unable to connect to server. Please make sure the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // LOGOUT / CLEAR ERROR WHEN INPUT CHANGES
  // ==========================================

  const handleEmailChange = (event) => {
    setEmail(event.target.value);

    if (error) {
      setError("");
    }
  };

  const handlePasswordChange = (event) => {
    setPassword(event.target.value);

    if (error) {
      setError("");
    }
  };

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <div className="farmer-login-page">

      <div className="farmer-login-card">

        {/* ====================================
            FARMER ICON
        ==================================== */}

        <div className="farmer-login-icon">
          👨‍🌾
        </div>

        {/* ====================================
            TITLE
        ==================================== */}

        <h1>
          Farmer Login
        </h1>

        <p className="farmer-login-subtitle">
          Welcome back! Manage your farm
          products easily.
        </p>

        {/* ====================================
            ERROR MESSAGE
        ==================================== */}

        {error && (
          <div
            className="farmer-login-error"
            role="alert"
          >
            ❌ {error}
          </div>
        )}

        {/* ====================================
            LOGIN FORM
        ==================================== */}

        <form
          onSubmit={handleLogin}
        >

          {/* ==================================
              EMAIL
          ================================== */}

          <div className="farmer-input-group">

            <label htmlFor="farmer-email">
              Email Address
            </label>

            <input
              id="farmer-email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={
                handleEmailChange
              }
              autoComplete="email"
              required
            />

          </div>

          {/* ==================================
              PASSWORD
          ================================== */}

          <div className="farmer-input-group">

            <label htmlFor="farmer-password">
              Password
            </label>

            <div className="farmer-password-box">

              <input
                id="farmer-password"
                type={
                  showPassword
                    ? "text"
                    : "password"
                }
                placeholder="Enter your password"
                value={password}
                onChange={
                  handlePasswordChange
                }
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="farmer-show-password"
                onClick={() =>
                  setShowPassword(
                    (previous) =>
                      !previous
                  )
                }
                aria-label={
                  showPassword
                    ? "Hide password"
                    : "Show password"
                }
              >
                {showPassword
                  ? "🙈"
                  : "👁️"}
              </button>

            </div>

          </div>

          {/* ==================================
              LOGIN BUTTON
          ================================== */}

          <button
            type="submit"
            className="farmer-login-button"
            disabled={loading}
          >
            {loading
              ? "Logging in..."
              : "Login as Farmer"}
          </button>

        </form>

        {/* ====================================
            REGISTER
        ==================================== */}

        <div className="farmer-register-text">

          Don't have an account?{" "}

          <Link to="/farmer-register">
            Register as Farmer
          </Link>

        </div>

        {/* ====================================
            BACK TO LOGIN
        ==================================== */}

        <Link
          to="/login"
          className="farmer-back-link"
        >
          ← Back to AgriConnect
        </Link>

      </div>

    </div>
  );
}

export default FarmerLogin;