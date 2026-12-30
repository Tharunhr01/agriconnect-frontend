import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./CustomerRegister.css";
import { API_URL } from "../config";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
};

function CustomerRegister() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState(initialForm);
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
            role: "customer",
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Customer registration failed."
        );
      }

      alert(
        "🎉 Registration successful! You can now login."
      );

      setFormData(initialForm);

      navigate("/customer-login");
    } catch (error) {
      console.error("Customer registration error:", error);

      alert(
        error.message ||
          "Unable to register. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="customer-register-page">

      <nav className="customer-register-navbar">

        <Link
          to="/"
          className="customer-register-logo"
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

      <main className="customer-register-container">

        <div className="customer-register-card">

          <div className="customer-register-icon">
            🛒
          </div>

          <span className="customer-register-label">
            CUSTOMER REGISTRATION
          </span>

          <h1>
            Create Your Account
          </h1>

          <p className="customer-register-description">
            Create your customer account and buy
            fresh agricultural products directly
            from local farmers.
          </p>

          <form
            className="customer-register-form"
            onSubmit={handleRegister}
          >

            <div className="customer-form-group">

              <label htmlFor="name">
                Full Name <span>*</span>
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

            <div className="customer-form-group">

              <label htmlFor="email">
                Email Address <span>*</span>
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

            <div className="customer-form-group">

              <label htmlFor="phone">
                Phone Number <span>*</span>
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

            <div className="customer-form-group">

              <label htmlFor="password">
                Password <span>*</span>
              </label>

              <div className="customer-password-wrapper">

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
                  className="customer-password-toggle"
                  onClick={() =>
                    setShowPassword(
                      (previous) => !previous
                    )
                  }
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>

              </div>

              <small>
                Minimum 6 characters
              </small>

            </div>

            <div className="customer-form-group">

              <label htmlFor="confirmPassword">
                Confirm Password <span>*</span>
              </label>

              <div className="customer-password-wrapper">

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
                  className="customer-password-toggle"
                  onClick={() =>
                    setShowConfirmPassword(
                      (previous) => !previous
                    )
                  }
                >
                  {showConfirmPassword
                    ? "🙈"
                    : "👁️"}
                </button>

              </div>

            </div>

            <button
              type="submit"
              className="customer-register-button"
              disabled={loading}
            >
              {loading
                ? "Creating Account..."
                : "🛒 Create Customer Account"}
            </button>

          </form>

          <div className="customer-register-footer">

            <p>
              Already have an account?

              <Link to="/customer-login">
                Login as Customer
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

export default CustomerRegister;