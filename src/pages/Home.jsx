import React from "react";
import { Link } from "react-router-dom";
import "./Home.css";

function Home() {
  return (
    <div className="home-page">

      {/* ================= NAVBAR ================= */}
      <nav className="navbar">
        <div className="nav-container">

          <Link to="/" className="logo">
            <span className="logo-icon">🌱</span>
            <span>Agri<span>Connect</span></span>
          </Link>

          <div className="nav-links">
            <a href="#home">Home</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#products">Products</a>
            <a href="#about">About</a>
          </div>

          <div className="nav-buttons">
            <Link to="/login" className="nav-login">
              Login
            </Link>

            <Link to="/farmer-register" className="nav-farmer">
              Join as Farmer
            </Link>
          </div>

        </div>
      </nav>


      {/* ================= HERO SECTION ================= */}
      <section className="hero" id="home">

        <div className="hero-container">

          <div className="hero-content">

            <div className="hero-badge">
              🌾 Direct From Local Farmers
            </div>

            <h1>
              Fresh From
              <br />
              <span>Farm to Your Table</span>
            </h1>

            <p>
              AgriConnect connects local farmers directly with customers.
              Buy fresh agricultural products at fair prices while supporting
              the farmers who grow them.
            </p>

            <div className="hero-buttons">

              <a href="#products" className="primary-button">
                Explore Products →
              </a>

              <Link to="/farmer-register" className="secondary-button">
                Become a Farmer
              </Link>

            </div>

            <div className="hero-trust">
              <div className="trust-item">
                <strong>100+</strong>
                <span>Farmers</span>
              </div>

              <div className="trust-item">
                <strong>500+</strong>
                <span>Products</span>
              </div>

              <div className="trust-item">
                <strong>1000+</strong>
                <span>Customers</span>
              </div>
            </div>

          </div>


          <div className="hero-visual">

            <div className="hero-main-card">

              <div className="hero-emoji">
                🌾
              </div>

              <div className="floating-card card-one">
                <span>🥕</span>
                <div>
                  <strong>Fresh Vegetables</strong>
                  <small>Direct from farm</small>
                </div>
              </div>

              <div className="floating-card card-two">
                <span>🍅</span>
                <div>
                  <strong>Organic Produce</strong>
                  <small>Fresh & healthy</small>
                </div>
              </div>

            </div>

          </div>

        </div>

      </section>


      {/* ================= WHY AGRICONNECT ================= */}
      <section className="why-section">

        <div className="section-heading">

          <span className="section-label">
            WHY AGRICONNECT
          </span>

          <h2>
            A Better Way to Buy & Sell
          </h2>

          <p>
            We make agricultural products easier to buy and help farmers
            reach customers directly.
          </p>

        </div>


        <div className="benefit-container">

          <div className="benefit-card">

            <div className="benefit-icon">
              👨‍🌾
            </div>

            <h3>Support Farmers</h3>

            <p>
              Farmers can sell their products directly to customers
              without depending heavily on middlemen.
            </p>

          </div>


          <div className="benefit-card">

            <div className="benefit-icon">
              💰
            </div>

            <h3>Fair Prices</h3>

            <p>
              Direct selling helps farmers receive better value while
              customers get products at reasonable prices.
            </p>

          </div>


          <div className="benefit-card">

            <div className="benefit-icon">
              🥬
            </div>

            <h3>Fresh Products</h3>

            <p>
              Discover fresh vegetables, fruits, grains and other
              agricultural products from local farmers.
            </p>

          </div>


          <div className="benefit-card">

            <div className="benefit-icon">
              🤝
            </div>

            <h3>Direct Connection</h3>

            <p>
              Build a simple connection between farmers and customers
              through one easy-to-use platform.
            </p>

          </div>

        </div>

      </section>


      {/* ================= HOW IT WORKS ================= */}
      <section className="how-section" id="how-it-works">

        <div className="section-heading">

          <span className="section-label">
            HOW IT WORKS
          </span>

          <h2>
            Simple for Everyone
          </h2>

          <p>
            AgriConnect makes buying and selling agricultural products
            simple.
          </p>

        </div>


        <div className="steps-container">

          <div className="step-card">

            <div className="step-number">
              01
            </div>

            <div className="step-icon">
              👨‍🌾
            </div>

            <h3>Farmer Registers</h3>

            <p>
              Farmers create an account and add their farm products.
            </p>

          </div>


          <div className="step-line"></div>


          <div className="step-card">

            <div className="step-number">
              02
            </div>

            <div className="step-icon">
              🛒
            </div>

            <h3>Customer Searches</h3>

            <p>
              Customers browse available agricultural products.
            </p>

          </div>


          <div className="step-line"></div>


          <div className="step-card">

            <div className="step-number">
              03
            </div>

            <div className="step-icon">
              📦
            </div>

            <h3>Place an Order</h3>

            <p>
              Customers select products and place their orders.
            </p>

          </div>


          <div className="step-line"></div>


          <div className="step-card">

            <div className="step-number">
              04
            </div>

            <div className="step-icon">
              🚚
            </div>

            <h3>Product Delivered</h3>

            <p>
              Fresh products reach customers directly from farmers.
            </p>

          </div>

        </div>

      </section>


      {/* ================= PRODUCTS ================= */}
      <section className="products-section" id="products">

        <div className="section-heading">

          <span className="section-label">
            FARM PRODUCTS
          </span>

          <h2>
            Fresh Products From Local Farms
          </h2>

          <p>
            Explore different types of agricultural products available
            through AgriConnect.
          </p>

        </div>


        <div className="products-container">

          <div className="product-card">

            <div className="product-image vegetables">
              🥕
            </div>

            <div className="product-info">

              <span className="product-category">
                VEGETABLES
              </span>

              <h3>Fresh Vegetables</h3>

              <p>
                Fresh vegetables directly from local farms.
              </p>

              <a href="#contact" className="product-link">
                Explore →
              </a>

            </div>

          </div>


          <div className="product-card">

            <div className="product-image fruits">
              🍎
            </div>

            <div className="product-info">

              <span className="product-category">
                FRUITS
              </span>

              <h3>Fresh Fruits</h3>

              <p>
                Seasonal and locally grown fresh fruits.
              </p>

              <a href="#contact" className="product-link">
                Explore →
              </a>

            </div>

          </div>


          <div className="product-card">

            <div className="product-image grains">
              🌾
            </div>

            <div className="product-info">

              <span className="product-category">
                GRAINS
              </span>

              <h3>Grains & Cereals</h3>

              <p>
                Quality grains and cereals from local farmers.
              </p>

              <a href="#contact" className="product-link">
                Explore →
              </a>

            </div>

          </div>


          <div className="product-card">

            <div className="product-image dairy">
              🥛
            </div>

            <div className="product-info">

              <span className="product-category">
                FARM PRODUCTS
              </span>

              <h3>Other Farm Products</h3>

              <p>
                Discover more products produced by local farmers.
              </p>

              <a href="#contact" className="product-link">
                Explore →
              </a>

            </div>

          </div>

        </div>

      </section>


      {/* ================= ABOUT ================= */}
      <section className="about-section" id="about">

        <div className="about-container">

          <div className="about-visual">

            <div className="about-circle">
              🌱
            </div>

            <div className="about-small-card">
              <strong>Farmers First</strong>
              <span>Growing together</span>
            </div>

          </div>


          <div className="about-content">

            <span className="section-label">
              ABOUT AGRICONNECT
            </span>

            <h2>
              Connecting Farmers
              <br />
              With Their Customers
            </h2>

            <p>
              AgriConnect is a local agricultural marketplace designed
              to create a direct connection between farmers and customers.
            </p>

            <p>
              Our goal is to reduce unnecessary middlemen, improve
              opportunities for farmers, and make fresh agricultural
              products easier for customers to find.
            </p>

            <div className="about-points">

              <div>
                <span>✓</span>
                Direct farmer-to-customer connection
              </div>

              <div>
                <span>✓</span>
                Better opportunities for farmers
              </div>

              <div>
                <span>✓</span>
                Fresh local agricultural products
              </div>

            </div>

          </div>

        </div>

      </section>


      {/* ================= CTA ================= */}
      <section className="cta-section" id="contact">

        <div className="cta-container">

          <div className="cta-icon">
            🌾
          </div>

          <h2>
            Ready to Join AgriConnect?
          </h2>

          <p>
            Whether you are a farmer or a customer, become part of
            our growing agricultural community.
          </p>

          <div className="cta-buttons">

            <Link to="/farmer-register" className="cta-farmer">
              Register as Farmer
            </Link>

            <Link to="/customer-login" className="cta-customer">
              Start Shopping
            </Link>

          </div>

        </div>

      </section>


      {/* ================= FOOTER ================= */}
      <footer className="footer">

        <div className="footer-container">

          <div className="footer-brand">

            <Link to="/" className="footer-logo">
              🌱 AgriConnect
            </Link>

            <p>
              Connecting farmers and customers for a better
              agricultural marketplace.
            </p>

          </div>


          <div className="footer-column">

            <h4>Quick Links</h4>

            <a href="#home">Home</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#products">Products</a>
            <a href="#about">About</a>

          </div>


          <div className="footer-column">

            <h4>Account</h4>

            <Link to="/customer-login">
              Customer Login
            </Link>

            <Link to="/farmer-login">
              Farmer Login
            </Link>

            <Link to="/farmer-register">
              Join as Farmer
            </Link>

          </div>


          <div className="footer-column">

            <h4>AgriConnect</h4>

            <p>Fresh</p>
            <p>Local</p>
            <p>Direct</p>

          </div>

        </div>


        <div className="footer-bottom">

          <p>
            © 2026 AgriConnect. All rights reserved.
          </p>

          <p>
            Made for Farmers & Customers 🌱
          </p>

        </div>

      </footer>

    </div>
  );
}

export default Home;