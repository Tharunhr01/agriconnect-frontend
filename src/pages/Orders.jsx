import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Orders.css";

const API_URL = "http://localhost:5000";

function Orders() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ========================================
  // CHECK LOGIN
  // ========================================

  useEffect(() => {
    const savedUser = localStorage.getItem("agriUser");

    if (!savedUser) {
      navigate("/customer-login");
      return;
    }

    try {
      const parsedUser = JSON.parse(savedUser);

      if (
        parsedUser.role !== "customer" &&
        parsedUser.role !== "farmer"
      ) {
        navigate("/login");
        return;
      }

      setUser(parsedUser);
    } catch (error) {
      localStorage.removeItem("agriUser");
      navigate("/login");
    }
  }, [navigate]);

  // ========================================
  // FETCH ORDERS
  // ========================================

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/api/orders`);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to fetch orders");
      }

      setOrders(data.orders || []);
    } catch (error) {
      console.error("Fetch orders error:", error);

      setError("Unable to connect to the AgriConnect server.");
    } finally {
      setLoading(false);
    }
  };

  // ========================================
  // IMAGE URL
  // ========================================

  const getImageUrl = (image) => {
    if (!image || typeof image !== "string") {
      return "";
    }

    const cleanImage = image.trim();

    if (!cleanImage) {
      return "";
    }

    // Online image URL
    if (
      cleanImage.startsWith("http://") ||
      cleanImage.startsWith("https://")
    ) {
      return cleanImage;
    }

    // Base64 image
    if (cleanImage.startsWith("data:image")) {
      return cleanImage;
    }

    // Backend uploads path
    if (cleanImage.startsWith("/uploads/")) {
      return `${API_URL}${cleanImage}`;
    }

    if (cleanImage.startsWith("uploads/")) {
      return `${API_URL}/${cleanImage}`;
    }

    // Other absolute backend paths
    if (cleanImage.startsWith("/")) {
      return `${API_URL}${cleanImage}`;
    }

    // Image filename only
    return `${API_URL}/uploads/${cleanImage}`;
  };

  // ========================================
  // GET USER ORDERS
  // ========================================

  const myOrders =
    user?.role === "customer"
      ? orders.filter(
          (order) =>
            order.customer?.email?.toLowerCase() ===
            user.email?.toLowerCase()
        )
      : orders;

  // ========================================
  // CANCEL ORDER
  // ========================================

  const cancelOrder = async (orderId) => {
    const confirmCancel = window.confirm(
      "Are you sure you want to cancel this order?"
    );

    if (!confirmCancel) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/orders/${orderId}/cancel`,
        {
          method: "PUT",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to cancel order");
      }

      alert("Order cancelled successfully.");

      fetchOrders();
    } catch (error) {
      console.error("Cancel order error:", error);

      alert(error.message || "Unable to cancel order.");
    }
  };

  // ========================================
  // DELETE CANCELLED ORDER
  // ========================================

  const deleteCancelledOrder = async (orderId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to permanently delete this cancelled order?"
    );

    if (!confirmDelete) {
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/orders/${orderId}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to delete order");
      }

      alert("Cancelled order deleted successfully.");

      setOrders((previousOrders) =>
        previousOrders.filter(
          (order) => order._id !== orderId
        )
      );
    } catch (error) {
      console.error("Delete order error:", error);

      alert(error.message || "Unable to delete cancelled order.");
    }
  };

  // ========================================
  // LOGOUT
  // ========================================

  const handleLogout = () => {
    localStorage.removeItem("agriUser");
    navigate("/");
  };

  // ========================================
  // FORMAT DATE
  // ========================================

  const formatDate = (date) => {
    if (!date) {
      return "Date unavailable";
    }

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // ========================================
  // STATUS CLASS
  // ========================================

  const getStatusClass = (status) => {
    if (status === "Cancelled") {
      return "order-status cancelled";
    }

    if (status === "Delivered") {
      return "order-status delivered";
    }

    return "order-status placed";
  };

  // ========================================
  // PAGE
  // ========================================

  return (
    <div className="orders-page">

      {/* NAVBAR */}

      <nav className="orders-navbar">

        <Link
          className="orders-logo"
          to={
            user?.role === "farmer"
              ? "/farmer-dashboard"
              : "/customer-products"
          }
        >
          🌱 Agri<span>Connect</span>
        </Link>

        <div className="orders-nav-links">

          {user?.role === "customer" ? (
            <>
              <Link to="/customer-products">
                Products
              </Link>

              <Link to="/cart">
                Cart
              </Link>

              <Link
                to="/orders"
                className="active"
              >
                My Orders
              </Link>
            </>
          ) : (
            <>
              <Link to="/farmer-dashboard">
                Dashboard
              </Link>

              <Link to="/products">
                My Products
              </Link>

              <Link
                to="/orders"
                className="active"
              >
                Orders
              </Link>
            </>
          )}

          <button
            className="orders-logout-button"
            onClick={handleLogout}
          >
            Logout
          </button>

        </div>
      </nav>

      {/* HEADER */}

      <header className="orders-header">

        <span>📦 ORDER MANAGEMENT</span>

        <h1>
          {user?.role === "farmer"
            ? "Customer Orders"
            : "My Orders"}
        </h1>

        <p>
          {user?.role === "farmer"
            ? "View customer orders on AgriConnect."
            : "Track and manage your farm-fresh orders."}
        </p>

      </header>

      {/* MAIN */}

      <main className="orders-container">

        {/* TOP BAR */}

        <div className="orders-top-bar">

          <div>
            <strong>{myOrders.length}</strong>

            <span>
              {myOrders.length === 1
                ? " Order"
                : " Orders"}
            </span>
          </div>

          <button
            className="orders-refresh-button"
            onClick={fetchOrders}
          >
            ↻ Refresh
          </button>

        </div>

        {/* LOADING */}

        {loading && (
          <div className="orders-message">

            <div>⏳</div>

            <h2>Loading Orders...</h2>

            <p>
              Please wait while we fetch your orders.
            </p>

          </div>
        )}

        {/* ERROR */}

        {!loading && error && (
          <div className="orders-message">

            <div>⚠️</div>

            <h2>Unable to Load Orders</h2>

            <p>{error}</p>

            <button
              className="orders-retry-button"
              onClick={fetchOrders}
            >
              Try Again
            </button>

          </div>
        )}

        {/* NO ORDERS */}

        {!loading &&
          !error &&
          myOrders.length === 0 && (
            <div className="orders-message">

              <div>📦</div>

              <h2>No Orders Yet</h2>

              <p>
                Your orders will appear here after checkout.
              </p>

              {user?.role === "customer" && (
                <Link
                  to="/customer-products"
                  className="shop-products-button"
                >
                  Browse Products
                </Link>
              )}

            </div>
          )}

        {/* ORDERS LIST */}

        {!loading &&
          !error &&
          myOrders.length > 0 && (
            <div className="orders-list">

              {myOrders.map((order) => (

                <article
                  className="order-card"
                  key={order._id}
                >

                  {/* ORDER HEADER */}

                  <div className="order-card-header">

                    <div>
                      <span className="order-label">
                        ORDER ID
                      </span>

                      <strong>
                        #
                        {String(order._id || "")
                          .slice(-8)
                          .toUpperCase()}
                      </strong>
                    </div>

                    <div className="order-date">

                      <span>
                        Order Date
                      </span>

                      <strong>
                        {formatDate(order.createdAt)}
                      </strong>

                    </div>

                    <span
                      className={getStatusClass(
                        order.status
                      )}
                    >
                      {order.status || "Order Placed"}
                    </span>

                  </div>

                  {/* CUSTOMER INFORMATION */}

                  {user?.role === "farmer" && (
                    <div className="customer-information">

                      <div>
                        <span>👤 Customer</span>

                        <strong>
                          {order.customer?.name ||
                            "Customer"}
                        </strong>
                      </div>

                      <div>
                        <span>✉️ Email</span>

                        <strong>
                          {order.customer?.email ||
                            "Unavailable"}
                        </strong>
                      </div>

                      <div>
                        <span>📞 Phone</span>

                        <strong>
                          {order.customer?.phone ||
                            "Unavailable"}
                        </strong>
                      </div>

                    </div>
                  )}

                  {/* PRODUCTS */}

                  <div className="order-products">

                    {order.products?.map(
                      (product, index) => {

                        const imageUrl = getImageUrl(
                          product.image
                        );

                        return (
                          <div
                            className="order-product"
                            key={
                              product.productId || index
                            }
                          >

                            {/* PRODUCT IMAGE */}

                            <div className="order-product-image">

                              {imageUrl ? (
                                <img
                                  src={imageUrl}
                                  alt={
                                    product.name ||
                                    "Product"
                                  }
                                  onError={(event) => {
                                    console.log(
                                      "Image failed:",
                                      imageUrl
                                    );

                                    event.currentTarget.onerror =
                                      null;

                                    event.currentTarget.style.display =
                                      "none";

                                    const placeholder =
                                      event.currentTarget.parentElement.querySelector(
                                        ".order-image-placeholder"
                                      );

                                    if (placeholder) {
                                      placeholder.style.display =
                                        "flex";
                                    }
                                  }}
                                />
                              ) : null}

                              <span
                                className="order-image-placeholder"
                                style={{
                                  display: imageUrl
                                    ? "none"
                                    : "flex",
                                }}
                              >
                                🌾
                              </span>

                            </div>

                            {/* PRODUCT INFORMATION */}

                            <div className="order-product-info">

                              <h3>
                                {product.name ||
                                  "Product"}
                              </h3>

                              <p>
                                👨‍🌾{" "}
                                {product.farmer ||
                                  "Local Farmer"}
                              </p>

                              <span>
                                {product.quantity} × ₹
                                {Number(
                                  product.price || 0
                                ).toFixed(2)}
                              </span>

                            </div>

                            {/* PRODUCT TOTAL */}

                            <strong className="product-line-total">

                              ₹
                              {(
                                Number(
                                  product.price || 0
                                ) *
                                Number(
                                  product.quantity || 0
                                )
                              ).toFixed(2)}

                            </strong>

                          </div>
                        );
                      }
                    )}

                  </div>

                  {/* DELIVERY AND PAYMENT */}

                  <div className="order-delivery">

                    <div>

                      <span>
                        📍 Delivery Address
                      </span>

                      <p>
                        {order.customer?.address ||
                          "Address unavailable"}
                        ,{" "}
                        {order.customer?.city || ""}
                        {" - "}
                        {order.customer?.pincode || ""}
                      </p>

                    </div>

                    <div>

                      <span>
                        💳 Payment
                      </span>

                      <p>
                        {order.payment ||
                          "Cash on Delivery"}
                      </p>

                    </div>

                  </div>

                  {/* FOOTER */}

                  <div className="order-card-footer">

                    <div className="order-price-details">

                      <div>
                        <span>
                          Subtotal
                        </span>

                        <strong>
                          ₹
                          {Number(
                            order.subtotal || 0
                          ).toFixed(2)}
                        </strong>
                      </div>

                      <div>
                        <span>
                          Delivery
                        </span>

                        <strong>
                          {Number(
                            order.delivery || 0
                          ) === 0
                            ? "FREE"
                            : `₹${Number(
                                order.delivery
                              ).toFixed(2)}`}
                        </strong>
                      </div>

                      <div className="order-total">

                        <span>
                          Total
                        </span>

                        <strong>
                          ₹
                          {Number(
                            order.total || 0
                          ).toFixed(2)}
                        </strong>

                      </div>

                    </div>

                    {/* ACTION BUTTONS */}

                    <div className="order-actions">

                      {/* CANCEL BUTTON */}

                      {order.status !== "Cancelled" &&
                        user?.role === "customer" && (
                          <button
                            className="cancel-order-button"
                            onClick={() =>
                              cancelOrder(order._id)
                            }
                          >
                            Cancel Order
                          </button>
                        )}

                      {/* DELETE BUTTON */}

                      {order.status === "Cancelled" && (
                        <button
                          className="delete-order-button"
                          onClick={() =>
                            deleteCancelledOrder(order._id)
                          }
                        >
                          🗑️ Delete Order
                        </button>
                      )}

                    </div>

                  </div>

                </article>

              ))}

            </div>
          )}

      </main>

      {/* FOOTER */}

      <footer className="orders-footer">

        <p>
          © 2026 AgriConnect. Connecting Farmers with Customers.
        </p>

      </footer>

    </div>
  );
}

export default Orders;