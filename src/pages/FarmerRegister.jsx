import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./FarmerRegister.css";
import { API_URL } from "../config";

const INITIAL_FORM = {
  name: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
};

function FarmerRegister() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const validateForm = () => {
    const name = formData.name.trim();
    const email = formData.email.trim();
    const phone = formData.phone.trim();

    if (!name || !email || !phone || !formData.password) {
      alert("Please fill in all required fields.");
      return false;
    }

    if (!/^[A-Za-z\s.]+$/.test(name)) {
      alert("Please enter a valid name.");
      return false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      alert("Please enter a valid email address.");
      return false;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
      alert("Please enter a valid 10-digit phone number.");
      return false;
    }

    if (formData.password.length < 6) {
      alert("Password must contain at least 6 characters.");
      return false;
    }

    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match.");
      return false;
    }

    return true;
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/api/auth/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: formData.name.trim(),
            email: formData.email.trim().toLowerCase(),
            phone: formData.phone.trim(),
            password: formData.password,
            role: "farmer",
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Registration failed."
        );
      }

      alert(
        "🎉 Registration successful! You can now login."
      );

      setFormData(INITIAL_FORM);

      navigate("/farmer-login");
    } catch (error) {
      console.error("Farmer registration error:", error);

      alert(
        error.message ||
          "Unable to register. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="farmer-register-page">

      {/* =========================
          NAVBAR
      ========================== */}

      <nav className="farmer-register-navbar">

        <Link
          to="/"
          className="farmer-register-logo"
        >
          🌱 Agri<span>Connect</span>
        </Link>

        <Link
          to="/login"
          className="back-login-link"
        >
          ← Back to Login
        </Link>

      </nav>

      {/* =========================
          MAIN CONTENT
      ========================== */}

      <main className="farmer-register-container">

        <div className="farmer-register-card">

          {/* ICON */}

          <div className="register-icon">
            👨‍🌾
          </div>

          {/* TITLE */}

          <span className="register-label">
            FARMER REGISTRATION
          </span>

          <h1>
            Join AgriConnect
          </h1>

          <p className="register-description">
            Create your farmer account and start
            selling fresh products directly to
            customers.
          </p>

          {/* =========================
              REGISTRATION FORM
          ========================== */}

          <form
            className="farmer-register-form"
            onSubmit={handleRegister}
          >

            {/* NAME */}

            <div className="form-group">

              <label htmlFor="name">
                Full Name
                <span>*</span>
              </label>

              <input
                id="name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                autoComplete="name"
                disabled={loading}
              />

            </div>

            {/* EMAIL */}

            <div className="form-group">

              <label htmlFor="email">
                Email Address
                <span>*</span>
              </label>

              <input
                id="email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                autoComplete="email"
                disabled={loading}
              />

            </div>

            {/* PHONE */}

            <div className="form-group">

              <label htmlFor="phone">
                Phone Number
                <span>*</span>
              </label>

              <input
                id="phone"
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter 10-digit phone number"
                inputMode="numeric"
                maxLength="10"
                autoComplete="tel"
                disabled={loading}
              />

            </div>

            {/* PASSWORD */}

            <div className="form-group">

              <label htmlFor="password">
                Password
                <span>*</span>
              </label>

              <div className="password-input-wrapper">

                <input
                  id="password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Create a password"
                  autoComplete="new-password"
                  disabled={loading}
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowPassword(
                      (previous) => !previous
                    )
                  }
                  disabled={loading}
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>

              </div>

              <small className="input-hint">
                Minimum 6 characters
              </small>

            </div>

            {/* CONFIRM PASSWORD */}

            <div className="form-group">

              <label htmlFor="confirmPassword">
                Confirm Password
                <span>*</span>
              </label>

              <div className="password-input-wrapper">

                <input
                  id="confirmPassword"
                  type={
                    showConfirmPassword
                      ? "text"
                      : "password"
                  }
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm your password"
                  autoComplete="new-password"
                  disabled={loading}
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowConfirmPassword(
                      (previous) => !previous
                    )
                  }
                  disabled={loading}
                  aria-label={
                    showConfirmPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >
                  {showConfirmPassword
                    ? "🙈"
                    : "👁️"}
                </button>

              </div>

            </div>

            {/* REGISTER BUTTON */}

            <button
              type="submit"
              className="farmer-register-button"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="button-spinner"></span>
                  Creating Account...
                </>
              ) : (
                <>
                  🌾 Create Farmer Account
                </>
              )}
            </button>

          </form>

          {/* =========================
              FOOTER
          ========================== */}

          <div className="register-footer">

            <p>
              Already have an account?
              <Link to="/farmer-login">
                Login as Farmer
              </Link>
            </p>

            <Link
              to="/"
              className="register-home-link"
            >
              ← Back to AgriConnect
            </Link>

          </div>

        </div>

      </main>

    </div>
  );
}

export default FarmerRegister;