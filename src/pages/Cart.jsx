import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Cart.css";

import { API_URL } from "../config";

function Cart() {
  const navigate = useNavigate();

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("agriCart")) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(
      "agriCart",
      JSON.stringify(cart)
    );
  }, [cart]);

  /* ========================================
     IMAGE URL
  ======================================== */

  const getImageUrl = (image) => {
    if (!image) {
      return "";
    }

    // Already a complete URL
    if (
      image.startsWith("http://") ||
      image.startsWith("https://") ||
      image.startsWith("data:image")
    ) {
      return image;
    }

    // Backend path such as /uploads/tomato.jpg
    if (image.startsWith("/")) {
      return `${API_URL}${image}`;
    }

    // Backend path such as uploads/tomato.jpg
    return `${API_URL}/${image}`;
  };

  const increaseQuantity = (productId) => {
    setCart((previousCart) =>
      previousCart.map((item) =>
        item.productId === productId
          ? {
              ...item,
              quantity: item.quantity + 1,
            }
          : item
      )
    );
  };

  const decreaseQuantity = (productId) => {
    setCart((previousCart) =>
      previousCart
        .map((item) =>
          item.productId === productId
            ? {
                ...item,
                quantity: item.quantity - 1,
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (productId) => {
    setCart((previousCart) =>
      previousCart.filter(
        (item) => item.productId !== productId
      )
    );
  };

  const clearCart = () => {
    if (
      window.confirm(
        "Remove all products from cart?"
      )
    ) {
      setCart([]);
    }
  };

  const subtotal = cart.reduce(
    (total, item) =>
      total +
      Number(item.price) *
        Number(item.quantity),
    0
  );

  const delivery =
    subtotal === 0
      ? 0
      : subtotal >= 500
      ? 0
      : 40;

  const total = subtotal + delivery;

  const cartCount = cart.reduce(
    (total, item) =>
      total + Number(item.quantity),
    0
  );

  return (
    <div className="cart-page">

      {/* ========================================
          NAVBAR
      ======================================== */}

      <nav className="cart-navbar">

        <Link
          to="/"
          className="cart-logo"
        >
          🌱 Agri<span>Connect</span>
        </Link>

        <div className="cart-nav-links">

          <Link to="/">
            Home
          </Link>

          <Link to="/customer-products">
            Products
          </Link>

          <Link to="/orders">
            Orders
          </Link>

          <Link
            to="/cart"
            className="active"
          >
            🛒 Cart

            {cartCount > 0 && (
              <span className="cart-count">
                {cartCount}
              </span>
            )}
          </Link>

        </div>

      </nav>

      {/* ========================================
          HEADER
      ======================================== */}

      <section className="cart-header">

        <span className="cart-label">
          🛒 YOUR SHOPPING CART
        </span>

        <h1>
          Your Cart
        </h1>

        <p>
          Review your fresh farm products before
          continuing to checkout.
        </p>

      </section>

      {/* ========================================
          EMPTY CART
      ======================================== */}

      {cart.length === 0 ? (

        <main className="empty-cart">

          <div className="empty-cart-icon">
            🛒
          </div>

          <h2>
            Your cart is empty
          </h2>

          <p>
            Add fresh products from local farmers
            to your cart.
          </p>

          <Link
            to="/customer-products"
            className="shop-button"
          >
            🌾 Browse Products
          </Link>

        </main>

      ) : (

        <main className="cart-container">

          {/* ========================================
              CART ITEMS
          ======================================== */}

          <section className="cart-items-section">

            <div className="cart-section-header">

              <div>

                <span>
                  SELECTED PRODUCTS
                </span>

                <h2>
                  {cartCount} Item
                  {cartCount !== 1
                    ? "s"
                    : ""}
                </h2>

              </div>

              <button
                className="clear-cart-button"
                onClick={clearCart}
              >
                Clear Cart
              </button>

            </div>

            <div className="cart-items">

              {cart.map((item) => {

                const imageUrl =
                  getImageUrl(item.image);

                return (

                  <article
                    className="cart-item"
                    key={item.productId}
                  >

                    {/* ==================================
                        IMAGE
                    ================================== */}

                    <div className="cart-item-image">

                      {imageUrl ? (

                        <img
                          src={imageUrl}
                          alt={item.name}
                          onError={(e) => {
                            console.error(
                              "❌ Cart image failed:",
                              imageUrl
                            );

                            e.currentTarget.style.display =
                              "none";

                            const placeholder =
                              e.currentTarget
                                .parentElement
                                .querySelector(
                                  ".cart-image-placeholder"
                                );

                            if (placeholder) {
                              placeholder.style.display =
                                "flex";
                            }
                          }}
                        />

                      ) : null}

                      <span
                        className="cart-image-placeholder"
                        style={{
                          display: imageUrl
                            ? "none"
                            : "flex",
                        }}
                      >
                        🌾
                      </span>

                    </div>

                    {/* ==================================
                        DETAILS
                    ================================== */}

                    <div className="cart-item-details">

                      <span className="cart-item-category">
                        {item.category}
                      </span>

                      <h3>
                        {item.name}
                      </h3>

                      <p className="cart-farmer">
                        👨‍🌾 {item.farmer}
                      </p>

                      <p className="cart-unit">
                        ₹{item.price} /{" "}
                        {item.unit}
                      </p>

                    </div>

                    {/* ==================================
                        QUANTITY
                    ================================== */}

                    <div className="cart-quantity">

                      <button
                        onClick={() =>
                          decreaseQuantity(
                            item.productId
                          )
                        }
                      >
                        −
                      </button>

                      <span>
                        {item.quantity}
                      </span>

                      <button
                        onClick={() =>
                          increaseQuantity(
                            item.productId
                          )
                        }
                      >
                        +
                      </button>

                    </div>

                    {/* ==================================
                        PRICE
                    ================================== */}

                    <div className="cart-item-total">

                      <strong>
                        ₹
                        {(
                          Number(item.price) *
                          Number(
                            item.quantity
                          )
                        ).toFixed(2)}
                      </strong>

                      <button
                        className="remove-item"
                        onClick={() =>
                          removeItem(
                            item.productId
                          )
                        }
                      >
                        Remove
                      </button>

                    </div>

                  </article>

                );
              })}

            </div>

            <Link
              to="/customer-products"
              className="continue-shopping"
            >
              ← Continue Shopping
            </Link>

          </section>

          {/* ========================================
              ORDER SUMMARY
          ======================================== */}

          <aside className="cart-summary">

            <span className="summary-label">
              ORDER SUMMARY
            </span>

            <h2>
              Checkout Summary
            </h2>

            <div className="summary-row">

              <span>
                Subtotal
              </span>

              <strong>
                ₹{subtotal.toFixed(2)}
              </strong>

            </div>

            <div className="summary-row">

              <span>
                Delivery
              </span>

              <strong>
                {delivery === 0
                  ? "FREE"
                  : `₹${delivery}`}
              </strong>

            </div>

            {subtotal > 0 &&
              subtotal < 500 && (

                <p className="delivery-note">

                  Add ₹
                  {(500 - subtotal).toFixed(
                    2
                  )}{" "}
                  more for free delivery.

                </p>

              )}

            {subtotal >= 500 && (

              <p className="free-delivery-note">
                🎉 You have unlocked free delivery!
              </p>

            )}

            <div className="summary-divider"></div>

            <div className="summary-total">

              <span>
                Total
              </span>

              <strong>
                ₹{total.toFixed(2)}
              </strong>

            </div>

            <button
              className="checkout-button"
              onClick={() =>
                navigate("/checkout")
              }
            >
              Proceed to Checkout →
            </button>

            <div className="secure-checkout">
              🔒 Secure Checkout
            </div>

          </aside>

        </main>

      )}

    </div>
  );
}

export default Cart;