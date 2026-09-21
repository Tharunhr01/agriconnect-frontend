import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./FarmerOrders.css";

const API_URL = "http://localhost:5000";

function FarmerOrders() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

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

    if (
      cleanImage.startsWith("http://") ||
      cleanImage.startsWith("https://") ||
      cleanImage.startsWith("data:image")
    ) {
      return cleanImage;
    }

    if (cleanImage.startsWith("/uploads/")) {
      return `${API_URL}${cleanImage}`;
    }

    if (cleanImage.startsWith("uploads/")) {
      return `${API_URL}/${cleanImage}`;
    }

    if (cleanImage.startsWith("/")) {
      return `${API_URL}${cleanImage}`;
    }

    return `${API_URL}/uploads/${cleanImage}`;
  };

  // ========================================
  // CHECK LOGIN
  // ========================================

  useEffect(() => {
    const savedUser = localStorage.getItem("agriUser");

    if (!savedUser) {
      navigate("/farmer-login");
      return;
    }

    try {
      const parsedUser = JSON.parse(savedUser);

      if (parsedUser.role !== "farmer") {
        navigate("/customer-products");
        return;
      }

      setUser(parsedUser);
    } catch {
      localStorage.removeItem("agriUser");
      navigate("/farmer-login");
    }
  }, [navigate]);

  // ========================================
  // FETCH ORDERS
  // ========================================

  const fetchOrders = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/api/orders`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to fetch orders"
        );
      }

      setOrders(data.orders || []);
    } catch (error) {
      console.error("Orders error:", error);
      alert("Unable to load orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // ========================================
  // FARMER ORDERS
  // ========================================

  const farmerOrders = orders.filter((order) =>
    order.products?.some(
      (product) =>
        product.farmer?.toLowerCase() ===
        user?.name?.toLowerCase()
    )
  );

  // ========================================
  // GET FARMER PRODUCTS
  // ========================================

  const getFarmerProducts = (order) => {
    return (
      order.products?.filter(
        (product) =>
          product.farmer?.toLowerCase() ===
          user?.name?.toLowerCase()
      ) || []
    );
  };

  // ========================================
  // UPDATE STATUS
  // ========================================

  const updateStatus = async (orderId, status) => {
    try {
      const response = await fetch(
        `${API_URL}/api/orders/${orderId}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to update order"
        );
      }

      alert(`Order status changed to "${status}".`);

      fetchOrders();
    } catch (error) {
      console.error("Status update error:", error);

      alert(
        error.message ||
          "Unable to update order status."
      );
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

    return new Date(date).toLocaleDateString(
      "en-IN",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      }
    );
  };

  // ========================================
  // PAGE
  // ========================================

  return (
    <div className="farmer-orders-page">

      {/* NAVBAR */}

      <nav className="farmer-orders-navbar">

        <Link
          to="/farmer-dashboard"
          className="farmer-orders-logo"
        >
          🌱 Agri<span>Connect</span>
        </Link>

        <div className="farmer-orders-nav-links">

          <Link to="/farmer-dashboard">
            Dashboard
          </Link>

          <Link to="/products">
            My Products
          </Link>

          <Link
            to="/farmer-orders"
            className="active"
          >
            Orders
          </Link>

          <button
            onClick={handleLogout}
            className="farmer-orders-logout"
          >
            Logout
          </button>

        </div>

      </nav>

      {/* HEADER */}

      <section className="farmer-orders-header">

        <span>
          👨‍🌾 FARMER ORDER MANAGEMENT
        </span>

        <h1>
          Customer Orders
        </h1>

        <p>
          View orders containing your farm products
          and manage their delivery status.
        </p>

      </section>

      {/* MAIN */}

      <main className="farmer-orders-container">

        {/* SUMMARY */}

        <div className="farmer-orders-summary">

          <div className="farmer-order-stat">

            <div className="farmer-order-stat-icon">
              📦
            </div>

            <div>
              <span>
                TOTAL ORDERS
              </span>

              <strong>
                {farmerOrders.length}
              </strong>
            </div>

          </div>

          <div className="farmer-order-stat">

            <div className="farmer-order-stat-icon">
              🛒
            </div>

            <div>
              <span>
                ACTIVE ORDERS
              </span>

              <strong>
                {
                  farmerOrders.filter(
                    (order) =>
                      order.status !== "Cancelled" &&
                      order.status !== "Delivered"
                  ).length
                }
              </strong>
            </div>

          </div>

          <div className="farmer-order-stat">

            <div className="farmer-order-stat-icon">
              🚚
            </div>

            <div>
              <span>
                DELIVERED
              </span>

              <strong>
                {
                  farmerOrders.filter(
                    (order) =>
                      order.status === "Delivered"
                  ).length
                }
              </strong>
            </div>

          </div>

          <button
            className="farmer-orders-refresh"
            onClick={fetchOrders}
          >
            ↻ Refresh
          </button>

        </div>

        {/* LOADING */}

        {loading && (
          <div className="farmer-orders-message">

            <div>⏳</div>

            <h2>
              Loading Orders...
            </h2>

            <p>
              Please wait while customer orders are loaded.
            </p>

          </div>
        )}

        {/* EMPTY */}

        {!loading &&
          farmerOrders.length === 0 && (

            <div className="farmer-orders-message">

              <div>📦</div>

              <h2>
                No Customer Orders Yet
              </h2>

              <p>
                Orders containing your products
                will appear here.
              </p>

              <Link
                to="/products"
                className="farmer-orders-product-link"
              >
                Manage My Products
              </Link>

            </div>
          )}

        {/* ORDERS */}

        {!loading &&
          farmerOrders.length > 0 && (

            <section className="farmer-orders-list">

              {farmerOrders.map((order) => {

                const farmerProducts =
                  getFarmerProducts(order);

                return (

                  <article
                    className="farmer-order-card"
                    key={order._id}
                  >

                    {/* ORDER HEADER */}

                    <div className="farmer-order-header">

                      <div>

                        <span>
                          ORDER ID
                        </span>

                        <strong>
                          #
                          {String(order._id || "")
                            .slice(-8)
                            .toUpperCase()}
                        </strong>

                      </div>

                      <div>

                        <span>
                          ORDER DATE
                        </span>

                        <strong>
                          {formatDate(order.createdAt)}
                        </strong>

                      </div>

                      <span
                        className={`farmer-order-status ${
                          order.status === "Cancelled"
                            ? "cancelled"
                            : order.status === "Delivered"
                            ? "delivered"
                            : "active"
                        }`}
                      >
                        {order.status || "Order Placed"}
                      </span>

                    </div>

                    {/* CUSTOMER INFORMATION */}

                    <div className="farmer-customer-info">

                      <div>

                        <span>
                          👤 CUSTOMER
                        </span>

                        <strong>
                          {order.customer?.name ||
                            "Customer"}
                        </strong>

                      </div>

                      <div>

                        <span>
                          📧 EMAIL
                        </span>

                        <strong>
                          {order.customer?.email ||
                            "Unavailable"}
                        </strong>

                      </div>

                      <div>

                        <span>
                          📞 PHONE
                        </span>

                        <strong>
                          {order.customer?.phone ||
                            "Unavailable"}
                        </strong>

                      </div>

                    </div>

                    {/* PRODUCTS */}

                    <div className="farmer-ordered-products">

                      <h3>
                        Your Products in This Order
                      </h3>

                      {farmerProducts.map(
                        (product, index) => {

                          const imageUrl =
                            getImageUrl(product.image);

                          return (

                            <div
                              className="farmer-ordered-product"
                              key={
                                product.productId || index
                              }
                            >

                              {/* PRODUCT IMAGE */}

                              <div className="farmer-ordered-image">

                                {imageUrl ? (

                                  <img
                                    src={imageUrl}
                                    alt={
                                      product.name ||
                                      "Product"
                                    }
                                    onError={(event) => {

                                      console.log(
                                        "Farmer order image failed:",
                                        imageUrl
                                      );

                                      event.currentTarget.onerror =
                                        null;

                                      event.currentTarget.style.display =
                                        "none";

                                      const placeholder =
                                        event.currentTarget.parentElement.querySelector(
                                          ".farmer-image-placeholder"
                                        );

                                      if (placeholder) {
                                        placeholder.style.display =
                                          "flex";
                                      }

                                    }}
                                  />

                                ) : null}

                                <span
                                  className="farmer-image-placeholder"
                                  style={{
                                    display: imageUrl
                                      ? "none"
                                      : "flex",
                                  }}
                                >
                                  🌾
                                </span>

                              </div>

                              {/* PRODUCT DETAILS */}

                              <div className="farmer-ordered-details">

                                <strong>
                                  {product.name ||
                                    "Product"}
                                </strong>

                                <span>
                                  {product.quantity || 0} × ₹
                                  {Number(
                                    product.price || 0
                                  ).toFixed(2)}
                                </span>

                              </div>

                              {/* PRODUCT TOTAL */}

                              <strong>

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

                    {/* DELIVERY INFORMATION */}

                    <div className="farmer-delivery-info">

                      <span>
                        📍 DELIVERY ADDRESS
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

                    {/* FOOTER */}

                    <div className="farmer-order-footer">

                      <div className="farmer-order-total">

                        <span>
                          Order Total
                        </span>

                        <strong>
                          ₹
                          {Number(
                            order.total || 0
                          ).toFixed(2)}
                        </strong>

                      </div>

                      <div className="farmer-status-control">

                        <label>
                          Update Status
                        </label>

                        <select
                          value={
                            order.status || "Order Placed"
                          }
                          onChange={(event) =>
                            updateStatus(
                              order._id,
                              event.target.value
                            )
                          }
                          disabled={
                            order.status === "Cancelled"
                          }
                        >

                          <option value="Order Placed">
                            Order Placed
                          </option>

                          <option value="Confirmed">
                            Confirmed
                          </option>

                          <option value="Preparing">
                            Preparing
                          </option>

                          <option value="Out for Delivery">
                            Out for Delivery
                          </option>

                          <option value="Delivered">
                            Delivered
                          </option>

                          <option value="Cancelled">
                            Cancelled
                          </option>

                        </select>

                      </div>

                    </div>

                  </article>

                );

              })}

            </section>

          )}

      </main>

    </div>
  );
}

export default FarmerOrders;