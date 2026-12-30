import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./FarmerDashboard.css";

import { API_URL } from "../config";

function FarmerDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [verification, setVerification] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const savedUser = localStorage.getItem("agriUser");

    if (!savedUser) {
      navigate("/login");
      return;
    }

    try {
      const loggedUser = JSON.parse(savedUser);

      if (loggedUser.role !== "farmer") {
        navigate("/login");
        return;
      }

      setUser(loggedUser);
      loadDashboardData(loggedUser);
    } catch (err) {
      localStorage.removeItem("agriUser");
      navigate("/login");
    }
  }, [navigate]);

  const loadDashboardData = async (loggedUser) => {
    setLoading(true);
    setError("");

    try {
      const farmerId = String(loggedUser.id || loggedUser._id || "");
      const farmerName = loggedUser.name || "";

      const [productsResponse, ordersResponse] = await Promise.all([
        fetch(`${API_URL}/api/products`),
        fetch(`${API_URL}/api/orders`),
      ]);

      const productsData = await productsResponse.json();
      const ordersData = await ordersResponse.json();

      if (productsData.success) {
        const farmerProducts = productsData.products.filter((product) => {
          return (
            String(product.farmerId || "") === farmerId ||
            product.farmer === farmerName
          );
        });

        setProducts(farmerProducts);
      }

      if (ordersData.success) {
        const farmerOrders = ordersData.orders.filter((order) => {
          return order.products?.some((product) => {
            return (
              String(product.farmerId || "") === farmerId ||
              product.farmer === farmerName
            );
          });
        });

        setOrders(farmerOrders);
      }

      if (farmerId) {
        try {
          const verificationResponse = await fetch(
            `${API_URL}/api/farmer-verification/${encodeURIComponent(
              farmerId
            )}`
          );

          const verificationData = await verificationResponse.json();

          if (verificationData.success) {
            setVerification(verificationData.verification);
          }
        } catch (verificationError) {
          console.log("Verification data not available");
        }
      }
    } catch (err) {
      console.error("Dashboard error:", err);
      setError("Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    if (user) {
      loadDashboardData(user);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("agriUser");
    navigate("/login");
  };

  const getImageUrl = (image) => {
    if (!image) return "";

    if (
      image.startsWith("http://") ||
      image.startsWith("https://") ||
      image.startsWith("data:image")
    ) {
      return image;
    }

    if (image.startsWith("/")) {
      return `${API_URL}${image}`;
    }

    return `${API_URL}/${image}`;
  };

  const getVerificationStatus = () => {
    if (!verification) {
      return "Not Submitted";
    }

    return (
      verification.verificationStatus ||
      verification.governmentVerificationStatus ||
      "Pending"
    );
  };

  const getVerificationClass = () => {
    const status = getVerificationStatus();

    if (status === "Verified") return "verified";
    if (status === "Rejected") return "rejected";

    return "pending";
  };

  const getFarmerOrders = () => {
    if (!user) return [];

    const farmerId = String(user.id || user._id || "");
    const farmerName = user.name || "";

    return orders.filter((order) => {
      return order.products?.some((product) => {
        return (
          String(product.farmerId || "") === farmerId ||
          product.farmer === farmerName
        );
      });
    });
  };

  const getOrderTotalForFarmer = (order) => {
    if (!user) return 0;

    const farmerId = String(user.id || user._id || "");
    const farmerName = user.name || "";

    const farmerProducts =
      order.products?.filter((product) => {
        return (
          String(product.farmerId || "") === farmerId ||
          product.farmer === farmerName
        );
      }) || [];

    return farmerProducts.reduce((total, product) => {
      return total + Number(product.price || 0) * Number(product.quantity || 0);
    }, 0);
  };

  const totalSales = getFarmerOrders().reduce((total, order) => {
    return total + getOrderTotalForFarmer(order);
  }, 0);

  const recentProducts = [...products].reverse().slice(0, 4);
  const recentOrders = [...getFarmerOrders()].reverse().slice(0, 5);

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="farmer-dashboard">
      {/* Navbar */}
      <nav className="dashboard-navbar">
        <Link to="/" className="dashboard-logo">
          🌱 <span>AgriConnect</span>
        </Link>

        <div className="dashboard-nav-links">
          <Link to="/farmer-dashboard" className="active">
            Dashboard
          </Link>
          <Link to="/products">My Products</Link>
          <Link to="/farmer-orders">Orders</Link>
          <Link to="/farmer-verification">Verification</Link>
        </div>

        <div className="dashboard-user-area">
          <span className="welcome-user">
            Hello, {user?.name || "Farmer"} 👋
          </span>

          <button className="logout-button" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="dashboard-container">
        {/* Header */}
        <section className="dashboard-header">
          <div>
            <p className="dashboard-label">FARMER PANEL</p>
            <h1>Welcome back, {user?.name || "Farmer"}! 🌾</h1>
            <p>
              Manage your farm products, orders, and verification details.
            </p>
          </div>

          <button className="refresh-button" onClick={handleRefresh}>
            🔄 Refresh
          </button>
        </section>

        {error && <div className="dashboard-error">{error}</div>}

        {/* Statistics */}
        <section className="statistics-grid">
          <div className="stat-card">
            <div className="stat-icon green-icon">🥬</div>
            <div>
              <p>Total Products</p>
              <h2>{products.length}</h2>
              <span>Products listed</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue-icon">🛒</div>
            <div>
              <p>Total Orders</p>
              <h2>{getFarmerOrders().length}</h2>
              <span>Orders received</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange-icon">💰</div>
            <div>
              <p>Total Sales</p>
              <h2>₹{totalSales.toFixed(2)}</h2>
              <span>Estimated sales</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon purple-icon">✅</div>
            <div>
              <p>Verification</p>
              <h2 className="small-stat-heading">
                {getVerificationStatus()}
              </h2>
              <span>Farmer verification</span>
            </div>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="quick-actions-section">
          <div className="section-heading">
            <h2>Quick Actions</h2>
            <p>Access your important farmer activities.</p>
          </div>

          <div className="quick-actions-grid">
            <Link to="/products" className="quick-action-card">
              <span>➕</span>
              <div>
                <h3>Add Product</h3>
                <p>List your farm products</p>
              </div>
              <b>→</b>
            </Link>

            <Link to="/farmer-orders" className="quick-action-card">
              <span>📦</span>
              <div>
                <h3>Manage Orders</h3>
                <p>View customer orders</p>
              </div>
              <b>→</b>
            </Link>

            <Link to="/farmer-verification" className="quick-action-card">
              <span>📜</span>
              <div>
                <h3>Farmer Verification</h3>
                <p>Update your records</p>
              </div>
              <b>→</b>
            </Link>
          </div>
        </section>

        {/* Verification Card */}
        <section className="verification-dashboard-card">
          <div className="verification-card-icon">🧑‍🌾</div>

          <div className="verification-card-content">
            <h2>Farmer Verification</h2>
            <p>
              Keep your farmer information and government record references
              updated.
            </p>

            <div className={`verification-status ${getVerificationClass()}`}>
              Status: {getVerificationStatus()}
            </div>
          </div>

          <Link to="/farmer-verification" className="verification-link">
            View Details →
          </Link>
        </section>

        {/* Recent Products */}
        <section className="dashboard-section">
          <div className="section-top">
            <div>
              <h2>Recent Products</h2>
              <p>Your recently added farm products.</p>
            </div>

            <Link to="/products" className="view-all-link">
              View All →
            </Link>
          </div>

          {recentProducts.length === 0 ? (
            <div className="empty-dashboard">
              <span>🌱</span>
              <h3>No products added yet</h3>
              <p>Start selling your farm products to customers.</p>
              <Link to="/products" className="primary-button">
                Add Your First Product
              </Link>
            </div>
          ) : (
            <div className="recent-products-grid">
              {recentProducts.map((product) => (
                <div className="recent-product-card" key={product._id}>
                  <div className="product-image-wrapper">
                    {product.image ? (
                      <img
                        src={getImageUrl(product.image)}
                        alt={product.name}
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="product-image-placeholder">🌾</div>
                    )}
                  </div>

                  <div className="recent-product-content">
                    <span className="product-category">
                      {product.category}
                    </span>

                    <h3>{product.name}</h3>

                    <p className="product-price">
                      ₹{product.price}{" "}
                      <span>/ {product.unit || "unit"}</span>
                    </p>

                    <p className="product-description">
                      {product.description || "Fresh farm product"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Orders */}
        <section className="dashboard-section">
          <div className="section-top">
            <div>
              <h2>Recent Orders</h2>
              <p>Latest orders containing your products.</p>
            </div>

            <Link to="/farmer-orders" className="view-all-link">
              View All →
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="empty-dashboard">
              <span>📦</span>
              <h3>No orders yet</h3>
              <p>Your customer orders will appear here.</p>
            </div>
          ) : (
            <div className="orders-table-wrapper">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Products</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>

                <tbody>
                  {recentOrders.map((order) => {
                    const orderAmount = getOrderTotalForFarmer(order);

                    return (
                      <tr key={order._id}>
                        <td>
                          #{String(order._id || "").slice(-6).toUpperCase()}
                        </td>

                        <td>
                          <strong>{order.customer?.name || "Customer"}</strong>
                          <small>{order.customer?.phone || ""}</small>
                        </td>

                        <td>
                          {order.products?.length || 0} item(s)
                        </td>

                        <td className="order-amount">
                          ₹{orderAmount.toFixed(2)}
                        </td>

                        <td>
                          <span className="order-status">
                            {order.status || "Order Placed"}
                          </span>
                        </td>

                        <td>
                          {order.createdAt
                            ? new Date(order.createdAt).toLocaleDateString()
                            : "N/A"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="dashboard-footer">
        <p>© 2026 AgriConnect. Connecting Farmers with Customers.</p>
      </footer>
    </div>
  );
}

export default FarmerDashboard;