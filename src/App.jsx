import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";

import FarmerLogin from "./pages/FarmerLogin";
import FarmerRegister from "./pages/FarmerRegister";
import FarmerDashboard from "./pages/FarmerDashboard";
import FarmerOrders from "./pages/FarmerOrders";

import CustomerLogin from "./pages/CustomerLogin";
import CustomerRegister from "./pages/CustomerRegister";
import CustomerProducts from "./pages/CustomerProducts";

import ProductManagement from "./pages/ProductManagement";

import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Orders from "./pages/Orders";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ========================================
            HOME
        ======================================== */}

        <Route
          path="/"
          element={<Home />}
        />


        {/* ========================================
            MAIN LOGIN
        ======================================== */}

        <Route
          path="/login"
          element={<Login />}
        />


        {/* ========================================
            FARMER
        ======================================== */}

        <Route
          path="/farmer-login"
          element={<FarmerLogin />}
        />

        <Route
          path="/farmer-register"
          element={<FarmerRegister />}
        />

        <Route
          path="/farmer-dashboard"
          element={<FarmerDashboard />}
        />

        <Route
          path="/products"
          element={<ProductManagement />}
        />

        <Route
          path="/farmer-orders"
          element={<FarmerOrders />}
        />


        {/* ========================================
            CUSTOMER AUTHENTICATION
        ======================================== */}

        <Route
          path="/customer-login"
          element={<CustomerLogin />}
        />

        <Route
          path="/customer-register"
          element={<CustomerRegister />}
        />


        {/* ========================================
            CUSTOMER SHOPPING
        ======================================== */}

        <Route
          path="/customer-products"
          element={<CustomerProducts />}
        />

        <Route
          path="/cart"
          element={<Cart />}
        />

        <Route
          path="/checkout"
          element={<Checkout />}
        />

        <Route
          path="/orders"
          element={<Orders />}
        />


        {/* ========================================
            404 PAGE
        ======================================== */}

        <Route
          path="*"
          element={
            <div className="not-found-page">

              <div className="not-found-card">

                <div className="not-found-icon">
                  🌾
                </div>

                <h1>
                  404
                </h1>

                <h2>
                  Page Not Found
                </h2>

                <p>
                  The page you are looking for
                  does not exist.
                </p>

                <a href="/">
                  ← Go Back Home
                </a>

              </div>

            </div>
          }
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;