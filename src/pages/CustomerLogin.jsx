import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./CustomerLogin.css";
import { API_URL } from "../config";

function CustomerLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password) {
      alert("Please enter your email and password.");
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
            email: email.trim().toLowerCase(),
            password,
            role: "customer",
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Invalid email or password."
        );
      }

      localStorage.setItem(
        "agriUser",
        JSON.stringify(data.user)
      );

      alert("🛒 Customer login successful!");

      navigate("/customer-products");
    } catch (error) {
      console.error("Customer login error:", error);

      alert(
        error.message ||
          "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="customer-login-page">

      <nav className="customer-login-navbar">

        <Link
          to="/"
          className="customer-login-logo"
        >
          🌱 Agri<span>Connect</span>
        </Link>

        <Link
          to="/login"
          className="customer-back-link"
        >
          ← Back to Login
        </Link>

      </nav>

      <main className="customer-login-container">

        <div className="customer-login-card">

          <div className="customer-login-icon">
            🛒
          </div>

          <span className="customer-login-label">
            CUSTOMER LOGIN
          </span>

          <h1>
            Welcome Back!
          </h1>

          <p className="customer-login-description">
            Login to discover fresh agricultural
            products directly from local farmers.
          </p>

          <form
            className="customer-login-form"
            onSubmit={handleLogin}
          >

            <div className="customer-form-group">

              <label htmlFor="email">
                Email Address
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
                placeholder="Enter your email"
                autoComplete="email"
                disabled={loading}
              />

            </div>

            <div className="customer-form-group">

              <label htmlFor="password">
                Password
              </label>

              <div className="customer-password-wrapper">

                <input
                  id="password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  disabled={loading}
                />

                <button
                  type="button"
                  className="customer-password-toggle"
                  onClick={() =>
                    setShowPassword(
                      (previous) => !previous
                    )
                  }
                  disabled={loading}
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>

              </div>

            </div>

            <button
              type="submit"
              className="customer-login-button"
              disabled={loading}
            >
              {loading
                ? "Logging in..."
                : "🛒 Login as Customer"}
            </button>

          </form>

          <div className="customer-login-footer">

            <p>
              Don't have an account?

              <Link to="/customer-register">
                Register as Customer
              </Link>
            </p>

            <Link
              to="/"
              className="customer-home-link"
            >
              ← Back to AgriConnect
            </Link>

          </div>

        </div>

      </main>

    </div>
  );
}

export default CustomerLogin;