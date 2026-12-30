import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./ProductManagement.css";

import { API_URL } from "../config";

function ProductManagement() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);

  const [form, setForm] = useState({
    name: "",
    category: "",
    price: "",
    unit: "",
    description: "",
  });

  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // ==========================================
  // CHECK FARMER LOGIN
  // ==========================================

  useEffect(() => {
    const savedUser = localStorage.getItem("agriUser");

    if (!savedUser) {
      navigate("/farmer-login");
      return;
    }

    try {
      const parsedUser = JSON.parse(savedUser);

      if (parsedUser.role !== "farmer") {
        navigate("/login");
        return;
      }

      if (!parsedUser.id) {
        setError(
          "Farmer ID is missing. Please logout and login again."
        );
        return;
      }

      setUser(parsedUser);
    } catch (err) {
      console.error("Invalid user data:", err);

      localStorage.removeItem("agriUser");

      navigate("/farmer-login");
    }
  }, [navigate]);

  // ==========================================
  // FETCH PRODUCTS
  // ==========================================

  useEffect(() => {
    if (user) {
      fetchProducts();
    }
  }, [user]);

  const fetchProducts = async () => {
    try {
      setError("");

      const response = await fetch(
        `${API_URL}/api/products`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            "Unable to fetch products."
        );
      }

      const farmerProducts =
        data.products.filter(
          (product) =>
            product.farmerId ===
              String(user.id) ||
            product.farmer === user.name
        );

      setProducts(farmerProducts);
    } catch (err) {
      console.error(
        "Fetch products error:",
        err
      );

      setError(
        "Unable to load products."
      );
    }
  };

  // ==========================================
  // FORM CHANGE
  // ==========================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ==========================================
  // IMAGE CHANGE
  // ==========================================

  const handleImageChange = (e) => {
    const selectedFile =
      e.target.files[0];

    if (!selectedFile) {
      return;
    }

    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
    ];

    if (
      !allowedTypes.includes(
        selectedFile.type
      )
    ) {
      setError(
        "Please select JPG, JPEG, PNG or WEBP image."
      );

      setImage(null);
      setImagePreview("");

      return;
    }

    if (
      selectedFile.size >
      5 * 1024 * 1024
    ) {
      setError(
        "Image size must be less than 5MB."
      );

      setImage(null);
      setImagePreview("");

      return;
    }

    setError("");

    setImage(selectedFile);

    const previewUrl =
      URL.createObjectURL(
        selectedFile
      );

    setImagePreview(previewUrl);
  };

  // ==========================================
  // ADD PRODUCT
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!user) {
      setError(
        "Farmer login information not found."
      );
      return;
    }

    if (!user.id) {
      setError(
        "Farmer ID is missing. Please logout and login again."
      );
      return;
    }

    if (!form.name.trim()) {
      setError(
        "Please enter product name."
      );
      return;
    }

    if (!form.category.trim()) {
      setError(
        "Please select product category."
      );
      return;
    }

    if (!form.price) {
      setError(
        "Please enter product price."
      );
      return;
    }

    if (Number(form.price) <= 0) {
      setError(
        "Product price must be greater than 0."
      );
      return;
    }

    if (!form.unit.trim()) {
      setError(
        "Please select product unit."
      );
      return;
    }

    if (!image) {
      setError(
        "Please upload a product image."
      );
      return;
    }

    try {
      setLoading(true);

      const formData =
        new FormData();

      // ======================================
      // PRODUCT DETAILS
      // ======================================

      formData.append(
        "name",
        form.name.trim()
      );

      formData.append(
        "category",
        form.category.trim()
      );

      formData.append(
        "price",
        form.price
      );

      formData.append(
        "unit",
        form.unit.trim()
      );

      formData.append(
        "description",
        form.description.trim()
      );

      // ======================================
      // FARMER CONNECTION
      // ======================================

      formData.append(
        "farmer",
        user.name
      );

      /*
       * IMPORTANT
       *
       * This ID connects:
       *
       * Product
       *    ↓
       * farmerId
       *    ↓
       * FarmerVerification
       *    ↓
       * FRUITS ID
       * RTC Number
       * Survey Number
       * Government Verification Status
       */

      formData.append(
        "farmerId",
        String(user.id)
      );

      // ======================================
      // IMAGE
      // ======================================

      formData.append(
        "image",
        image
      );

      console.log(
        "======================================"
      );

      console.log(
        "📦 ADDING PRODUCT"
      );

      console.log(
        "Product Name:",
        form.name
      );

      console.log(
        "Category:",
        form.category
      );

      console.log(
        "Price:",
        form.price
      );

      console.log(
        "Unit:",
        form.unit
      );

      console.log(
        "Farmer:",
        user.name
      );

      console.log(
        "Farmer ID:",
        String(user.id)
      );

      console.log(
        "Image:",
        image.name
      );

      console.log(
        "======================================"
      );

      const response =
        await fetch(
          `${API_URL}/api/products`,
          {
            method: "POST",
            body: formData,
          }
        );

      const data =
        await response.json();

      console.log(
        "Product response:",
        data
      );

      if (
        !response.ok ||
        !data.success
      ) {
        throw new Error(
          data.message ||
            "Failed to add product."
        );
      }

      setMessage(
        "✅ Product added successfully!"
      );

      // ======================================
      // CLEAR FORM
      // ======================================

      setForm({
        name: "",
        category: "",
        price: "",
        unit: "",
        description: "",
      });

      setImage(null);

      setImagePreview("");

      const fileInput =
        document.getElementById(
          "product-image"
        );

      if (fileInput) {
        fileInput.value = "";
      }

      // Refresh products
      fetchProducts();
    } catch (err) {
      console.error(
        "Add product error:",
        err
      );

      setError(
        err.message ||
          "Something went wrong while adding product."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // DELETE PRODUCT
  // ==========================================

  const handleDelete = async (
    productId
  ) => {
    const confirmDelete =
      window.confirm(
        "Are you sure you want to delete this product?"
      );

    if (!confirmDelete) {
      return;
    }

    try {
      setError("");
      setMessage("");

      const response =
        await fetch(
          `${API_URL}/api/products/${productId}`,
          {
            method: "DELETE",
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
            "Failed to delete product."
        );
      }

      setMessage(
        "✅ Product deleted successfully!"
      );

      fetchProducts();
    } catch (err) {
      console.error(
        "Delete product error:",
        err
      );

      setError(
        err.message ||
          "Unable to delete product."
      );
    }
  };

  // ==========================================
  // IMAGE URL
  // ==========================================

  const getImageUrl = (
    imagePath
  ) => {
    if (!imagePath) {
      return "";
    }

    if (
      imagePath.startsWith(
        "http://"
      ) ||
      imagePath.startsWith(
        "https://"
      ) ||
      imagePath.startsWith(
        "data:image"
      )
    ) {
      return imagePath;
    }

    if (
      imagePath.startsWith("/")
    ) {
      return `${API_URL}${imagePath}`;
    }

    return `${API_URL}/${imagePath}`;
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (!user) {
    return (
      <div className="product-management-loading">
        <h2>Loading...</h2>
      </div>
    );
  }

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <div className="product-management-page">

      {/* HEADER */}

      <div className="product-management-header">

        <div>

          <h1>
            🌱 Product Management
          </h1>

          <p>
            Welcome,{" "}
            <strong>
              {user.name}
            </strong>
          </p>

          <small>
            Farmer ID:{" "}
            {String(user.id)}
          </small>

        </div>

        <button
          className="back-button"
          onClick={() =>
            navigate(
              "/farmer-dashboard"
            )
          }
        >
          ← Dashboard
        </button>

      </div>

      {/* MAIN */}

      <div className="product-management-container">

        {/* ADD PRODUCT */}

        <div className="add-product-card">

          <div className="card-title">

            <h2>
              ➕ Add New Product
            </h2>

            <p>
              Upload your farm product
              and make it available
              to customers.
            </p>

          </div>

          {message && (
            <div className="success-message">
              {message}
            </div>
          )}

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
          >

            {/* NAME */}

            <div className="form-group">

              <label>
                Product Name *
              </label>

              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Example: Tomato"
              />

            </div>

            {/* CATEGORY */}

            <div className="form-group">

              <label>
                Category *
              </label>

              <select
                name="category"
                value={form.category}
                onChange={handleChange}
              >

                <option value="">
                  Select Category
                </option>

                <option value="Vegetables">
                  Vegetables
                </option>

                <option value="Fruits">
                  Fruits
                </option>

                <option value="Grains">
                  Grains
                </option>

                <option value="Pulses">
                  Pulses
                </option>

                <option value="Spices">
                  Spices
                </option>

                <option value="Dairy">
                  Dairy
                </option>

                <option value="Other">
                  Other
                </option>

              </select>

            </div>

            {/* PRICE */}

            <div className="form-group">

              <label>
                Price *
              </label>

              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                placeholder="Example: 45"
                min="1"
              />

            </div>

            {/* UNIT */}

            <div className="form-group">

              <label>
                Unit *
              </label>

              <select
                name="unit"
                value={form.unit}
                onChange={handleChange}
              >

                <option value="">
                  Select Unit
                </option>

                <option value="kg">
                  Kilogram (kg)
                </option>

                <option value="gram">
                  Gram
                </option>

                <option value="liter">
                  Liter
                </option>

                <option value="piece">
                  Piece
                </option>

                <option value="dozen">
                  Dozen
                </option>

                <option value="bag">
                  Bag
                </option>

              </select>

            </div>

            {/* DESCRIPTION */}

            <div className="form-group">

              <label>
                Description
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Enter product details..."
                rows="4"
              />

            </div>

            {/* IMAGE */}

            <div className="form-group">

              <label>
                Product Image *
              </label>

              <input
                id="product-image"
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={
                  handleImageChange
                }
              />

              <small>
                JPG, JPEG, PNG or WEBP.
                Maximum 5MB.
              </small>

            </div>

            {/* IMAGE PREVIEW */}

            {imagePreview && (
              <div className="image-preview-container">

                <h3>
                  Image Preview
                </h3>

                <img
                  src={imagePreview}
                  alt="Product Preview"
                  className="product-image-preview"
                />

              </div>
            )}

            {/* BUTTON */}

            <button
              type="submit"
              className="add-product-button"
              disabled={loading}
            >
              {loading
                ? "Adding Product..."
                : "🌾 Add Product"}
            </button>

          </form>

        </div>

        {/* PRODUCTS */}

        <div className="product-list-card">

          <div className="card-title">

            <h2>
              📦 My Products
            </h2>

            <p>
              Products added by you.
            </p>

          </div>

          {products.length === 0 ? (

            <div className="no-products">

              <div className="no-products-icon">
                🌾
              </div>

              <h3>
                No Products Yet
              </h3>

              <p>
                Add your first farm
                product using the form.
              </p>

            </div>

          ) : (

            <div className="products-grid">

              {products.map(
                (product) => {

                  const imageUrl =
                    getImageUrl(
                      product.image
                    );

                  return (
                    <div
                      className="product-card"
                      key={product._id}
                    >

                      <div className="product-card-image">

                        {imageUrl ? (

                          <img
                            src={imageUrl}
                            alt={product.name}
                            onError={(e) => {
                              console.error(
                                "Product image failed:",
                                imageUrl
                              );

                              e.currentTarget.style.display =
                                "none";
                            }}
                          />

                        ) : (

                          <div className="product-placeholder">
                            🌾
                          </div>

                        )}

                      </div>

                      <div className="product-card-content">

                        <h3>
                          {product.name}
                        </h3>

                        <span className="product-category">
                          {product.category}
                        </span>

                        <div className="product-price">

                          ₹{product.price}

                          <span>
                            / {product.unit}
                          </span>

                        </div>

                        {product.description && (
                          <p className="product-description">
                            {
                              product.description
                            }
                          </p>
                        )}

                        <div className="farmer-info">
                          👨‍🌾{" "}
                          <strong>
                            {product.farmer}
                          </strong>
                        </div>

                        <div className="farmer-id-info">
                          Farmer ID:{" "}
                          {product.farmerId ||
                            "Not available"}
                        </div>

                        <button
                          className="delete-product-button"
                          onClick={() =>
                            handleDelete(
                              product._id
                            )
                          }
                        >
                          🗑️ Delete
                        </button>

                      </div>

                    </div>
                  );
                }
              )}

            </div>

          )}

        </div>

      </div>

    </div>
  );
}

export default ProductManagement;