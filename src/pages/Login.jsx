import React from "react";
import { Link } from "react-router-dom";
import "./Login.css";

function Login() {
  return (
    <div className="login-selection-page">

      <div className="login-selection-box">

        <div className="login-selection-logo">
          🌱
        </div>

        <h1>Welcome to AgriConnect</h1>

        <p className="login-selection-subtitle">
          Choose your account type to continue
        </p>

        {/* Farmer Login */}
        <Link
          to="/farmer-login"
          className="account-button"
        >
          <span className="account-icon">👨‍🌾</span>

          <span className="account-text">
            <strong>Farmer Login</strong>
            <small>Sell your farm products</small>
          </span>

          <span className="account-arrow">→</span>
        </Link>

        {/* Customer Login */}
        <Link
          to="/customer-login"
          className="account-button"
        >
          <span className="account-icon">🛒</span>

          <span className="account-text">
            <strong>Customer Login</strong>
            <small>Buy fresh farm products</small>
          </span>

          <span className="account-arrow">→</span>
        </Link>

        <Link
          to="/"
          className="back-home"
        >
          ← Back to AgriConnect
        </Link>

      </div>

    </div>
  );
}

export default Login;