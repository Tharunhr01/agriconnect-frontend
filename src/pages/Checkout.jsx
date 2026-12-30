import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Checkout.css";

import { API_URL } from "../config";

function Checkout() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    pincode: "",
  });

  const [payment, setPayment] = useState(
    "Cash on Delivery"
  );

  const [placingOrder, setPlacingOrder] =
    useState(false);

  useEffect(() => {
    const savedUser =
      localStorage.getItem("agriUser");

    const savedCart =
      localStorage.getItem("agriCart");

    if (!savedUser) {
      navigate("/customer-login");
      return;
    }

    try {
      const parsedUser =
        JSON.parse(savedUser);

      if (parsedUser.role !== "customer") {
        navigate("/farmer-dashboard");
        return;
      }

      setUser(parsedUser);

      setForm({
        name: parsedUser.name || "",
        email: parsedUser.email || "",
        phone: parsedUser.phone || "",
        address: "",
        city: "",
        pincode: "",
      });
    } catch {
      localStorage.removeItem("agriUser");
      navigate("/customer-login");
      return;
    }

    if (savedCart) {
      try {
        const parsedCart =
          JSON.parse(savedCart);

        setCart(parsedCart || []);
      } catch {
        setCart([]);
      }
    }
  }, [navigate]);

  /* ========================================
     IMAGE URL
  ======================================== */

  const getImageUrl = (image) => {
    if (!image) {
      return "";
    }

    // If image is already a complete URL
    if (
      image.startsWith("http://") ||
      image.startsWith("https://") ||
      image.startsWith("data:image")
    ) {
      return image;
    }

    // If image is /uploads/filename.jpg
    if (image.startsWith("/")) {
      return `${API_URL}${image}`;
    }

    // If image is uploads/filename.jpg
    return `${API_URL}/${image}`;
  };

  /* ========================================
     PRICE CALCULATION
  ======================================== */

  const subtotal = cart.reduce(
    (total, item) =>
      total +
      Number(item.price || 0) *
        Number(item.quantity || 0),
    0
  );

  const delivery =
    subtotal >= 500 ? 0 : 40;

  const total = subtotal + delivery;

  /* ========================================
     FORM CHANGE
  ======================================== */

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm({
      ...form,
      [name]: value,
    });
  };

  /* ========================================
     PLACE ORDER
  ======================================== */

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (cart.length === 0) {
      alert("Your cart is empty.");
      navigate("/customer-products");
      return;
    }

    if (
      !form.name ||
      !form.email ||
      !form.phone ||
      !form.address ||
      !form.city ||
      !form.pincode
    ) {
      alert(
        "Please fill all delivery details."
      );
      return;
    }

    if (form.pincode.length !== 6) {
      alert(
        "Please enter a valid 6-digit pincode."
      );
      return;
    }

    try {
      setPlacingOrder(true);

      const orderData = {
        customer: {
          name: form.name,
          email: form.email,
          phone: form.phone,
          address: form.address,
          city: form.city,
          pincode: form.pincode,
        },

        products: cart.map((item) => ({
          productId:
            item.productId || item._id,

          name: item.name,

          category:
            item.category || "",

          price:
            Number(item.price),

          unit:
            item.unit || "",

          quantity:
            Number(item.quantity),

          image:
            item.image || "",

          farmer:
            item.farmer || "",
        })),

        subtotal,
        delivery,
        total,

        payment,

        status: "Order Placed",
      };

      const response = await fetch(
        `${API_URL}/api/orders`,
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body:
            JSON.stringify(orderData),
        }
      );

      const data =
        await response.json();

      if (
        !response.ok ||
        !data.success
      ) {
        throw new Error(
          data.message ||
            "Failed to place order."
        );
      }

      // Clear cart
      localStorage.removeItem(
        "agriCart"
      );

      alert(
        "🎉 Order placed successfully!"
      );

      navigate("/orders");

    } catch (error) {
      console.error(
        "Order error:",
        error
      );

      alert(
        error.message ||
          "Unable to place order. Please try again."
      );

    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div className="checkout-page">

      {/* ========================================
          NAVBAR
      ======================================== */}

      <nav className="checkout-navbar">

        <Link
          to="/customer-products"
          className="checkout-logo"
        >
          🌱 Agri<span>Connect</span>
        </Link>

        <div className="checkout-nav-links">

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
            Orders
          </Link>

        </div>

      </nav>

      {/* ========================================
          HEADER
      ======================================== */}

      <section className="checkout-header">

        <span>
          🛒 CHECKOUT
        </span>

        <h1>
          Complete Your Order
        </h1>

        <p>
          Enter your delivery details and place
          your farm-fresh order.
        </p>

      </section>

      {/* ========================================
          MAIN
      ======================================== */}

      <main className="checkout-container">

        <form
          className="checkout-form"
          onSubmit={handlePlaceOrder}
        >

          {/* ========================================
              DELIVERY DETAILS
          ======================================== */}

          <section className="checkout-card">

            <div className="checkout-card-heading">

              <div className="checkout-heading-icon">
                📍
              </div>

              <div>

                <h2>
                  Delivery Details
                </h2>

                <p>
                  Where should we deliver your order?
                </p>

              </div>

            </div>

            <div className="checkout-input-grid">

              <div className="checkout-input-group">

                <label>
                  Full Name *
                </label>

                <input
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={handleChange}
                />

              </div>

              <div className="checkout-input-group">

                <label>
                  Email Address *
                </label>

                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={handleChange}
                />

              </div>

              <div className="checkout-input-group">

                <label>
                  Phone Number *
                </label>

                <input
                  type="tel"
                  name="phone"
                  placeholder="Enter phone number"
                  value={form.phone}
                  onChange={handleChange}
                />

              </div>

              <div className="checkout-input-group">

                <label>
                  City *
                </label>

                <input
                  type="text"
                  name="city"
                  placeholder="Enter your city"
                  value={form.city}
                  onChange={handleChange}
                />

              </div>

            </div>

            <div className="checkout-input-group">

              <label>
                Delivery Address *
              </label>

              <textarea
                name="address"
                rows="3"
                placeholder="House number, street, area..."
                value={form.address}
                onChange={handleChange}
              />

            </div>

            <div className="checkout-input-group checkout-pincode">

              <label>
                Pincode *
              </label>

              <input
                type="text"
                name="pincode"
                placeholder="6-digit pincode"
                maxLength="6"
                value={form.pincode}
                onChange={(e) => {

                  const value =
                    e.target.value.replace(
                      /\D/g,
                      ""
                    );

                  setForm({
                    ...form,
                    pincode: value,
                  });

                }}
              />

            </div>

          </section>

          {/* ========================================
              PAYMENT
          ======================================== */}

          <section className="checkout-card">

            <div className="checkout-card-heading">

              <div className="checkout-heading-icon">
                💳
              </div>

              <div>

                <h2>
                  Payment Method
                </h2>

                <p>
                  Select how you want to pay.
                </p>

              </div>

            </div>

            <div className="payment-options">

              {/* CASH ON DELIVERY */}

              <label
                className={
                  payment ===
                  "Cash on Delivery"
                    ? "payment-option selected"
                    : "payment-option"
                }
              >

                <input
                  type="radio"
                  name="payment"
                  value="Cash on Delivery"
                  checked={
                    payment ===
                    "Cash on Delivery"
                  }
                  onChange={(e) =>
                    setPayment(
                      e.target.value
                    )
                  }
                />

                <span className="payment-icon">
                  💵
                </span>

                <span>

                  <strong>
                    Cash on Delivery
                  </strong>

                  <small>
                    Pay when your order arrives
                  </small>

                </span>

              </label>

              {/* ONLINE PAYMENT */}

              <label
                className={
                  payment ===
                  "Online Payment"
                    ? "payment-option selected"
                    : "payment-option"
                }
              >

                <input
                  type="radio"
                  name="payment"
                  value="Online Payment"
                  checked={
                    payment ===
                    "Online Payment"
                  }
                  onChange={(e) =>
                    setPayment(
                      e.target.value
                    )
                  }
                />

                <span className="payment-icon">
                  💳
                </span>

                <span>

                  <strong>
                    Online Payment
                  </strong>

                  <small>
                    Payment gateway can be added later
                  </small>

                </span>

              </label>

            </div>

          </section>

          {/* ========================================
              ORDER SUMMARY
          ======================================== */}

          <section className="checkout-card">

            <div className="checkout-card-heading">

              <div className="checkout-heading-icon">
                📦
              </div>

              <div>

                <h2>
                  Order Summary
                </h2>

                <p>
                  Review your products before ordering.
                </p>

              </div>

            </div>

            <div className="checkout-products">

              {cart.map((item) => {

                const imageUrl =
                  getImageUrl(
                    item.image
                  );

                return (

                  <div
                    className="checkout-product"
                    key={
                      item.productId ||
                      item._id
                    }
                  >

                    {/* PRODUCT IMAGE */}

                    <div className="checkout-product-image">

                      {imageUrl ? (

                        <img
                          src={imageUrl}
                          alt={item.name}
                          onError={(e) => {

                            console.error(
                              "❌ Checkout image failed:",
                              imageUrl
                            );

                            e.currentTarget.style.display =
                              "none";

                            const placeholder =
                              e.currentTarget
                                .parentElement
                                .querySelector(
                                  ".checkout-image-placeholder"
                                );

                            if (
                              placeholder
                            ) {
                              placeholder.style.display =
                                "flex";
                            }

                          }}
                        />

                      ) : null}

                      <span
                        className="checkout-image-placeholder"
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

                    <div className="checkout-product-info">

                      <h3>
                        {item.name}
                      </h3>

                      <p>
                        {item.quantity} × ₹
                        {Number(
                          item.price
                        ).toFixed(2)}
                      </p>

                    </div>

                    {/* PRODUCT TOTAL */}

                    <strong>
                      ₹
                      {(
                        Number(item.price) *
                        Number(item.quantity)
                      ).toFixed(2)}
                    </strong>

                  </div>

                );
              })}

            </div>

            {/* TOTALS */}

            <div className="checkout-total-section">

              <div>

                <span>
                  Subtotal
                </span>

                <strong>
                  ₹{subtotal.toFixed(2)}
                </strong>

              </div>

              <div>

                <span>
                  Delivery
                </span>

                <strong>
                  {delivery === 0
                    ? "FREE"
                    : `₹${delivery.toFixed(2)}`}
                </strong>

              </div>

              <div className="checkout-grand-total">

                <span>
                  Total
                </span>

                <strong>
                  ₹{total.toFixed(2)}
                </strong>

              </div>

            </div>

          </section>

          {/* ========================================
              PLACE ORDER
          ======================================== */}

          <button
            type="submit"
            className="place-order-button"
            disabled={placingOrder}
          >
            {placingOrder
              ? "Placing Order..."
              : `🛒 Place Order • ₹${total.toFixed(2)}`}
          </button>

        </form>

      </main>

    </div>
  );
}

export default Checkout;