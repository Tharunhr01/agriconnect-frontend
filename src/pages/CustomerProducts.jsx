import React, {
  useEffect,
  useMemo,
  useState,
} from "react";
import { Link, useNavigate } from "react-router-dom";
import "./CustomerProducts.css";

import { API_URL } from "../config";

function CustomerProducts() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);

  // Farmer verification data
  const [verifications, setVerifications] =
    useState({});

  const [search, setSearch] = useState("");
  const [category, setCategory] =
    useState("All");
  const [sort, setSort] =
    useState("default");

  const [loading, setLoading] =
    useState(true);
  const [verificationLoading, setVerificationLoading] =
    useState(false);
  const [error, setError] =
    useState("");

  // ==========================================
  // CHECK CUSTOMER LOGIN
  // ==========================================

  useEffect(() => {
    const savedUser =
      localStorage.getItem("agriUser");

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
    } catch (error) {
      console.error(
        "User data error:",
        error
      );

      localStorage.removeItem(
        "agriUser"
      );

      navigate("/customer-login");
    }
  }, [navigate]);

  // ==========================================
  // LOAD CART
  // ==========================================

  useEffect(() => {
    const savedCart =
      localStorage.getItem("agriCart");

    if (savedCart) {
      try {
        setCart(
          JSON.parse(savedCart)
        );
      } catch (error) {
        console.error(
          "Cart data error:",
          error
        );

        setCart([]);
      }
    }
  }, []);

  // ==========================================
  // FETCH PRODUCTS
  // ==========================================

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response =
        await fetch(
          `${API_URL}/api/products`
        );

      const data =
        await response.json();

      if (
        !response.ok ||
        !data.success
      ) {
        throw new Error(
          data.message ||
            "Unable to load products"
        );
      }

      const loadedProducts =
        data.products || [];

      setProducts(
        loadedProducts
      );

      // After loading products,
      // load farmer verification information.
      await fetchFarmerVerifications(
        loadedProducts
      );
    } catch (err) {
      console.error(
        "Product fetch error:",
        err
      );

      setError(
        "Unable to connect to the AgriConnect server."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // FETCH FARMER VERIFICATIONS
  // ==========================================

  const fetchFarmerVerifications =
    async (productList) => {
      try {
        setVerificationLoading(
          true
        );

        const farmerIds = [
          ...new Set(
            productList
              .map(
                (product) =>
                  product.farmerId
              )
              .filter(Boolean)
              .map(String)
          ),
        ];

        if (
          farmerIds.length === 0
        ) {
          setVerifications({});
          return;
        }

        const verificationResults =
          await Promise.all(
            farmerIds.map(
              async (farmerId) => {
                try {
                  const response =
                    await fetch(
                      `${API_URL}/api/farmer-verification/${encodeURIComponent(
                        farmerId
                      )}`
                    );

                  const data =
                    await response.json();

                  if (
                    response.ok &&
                    data.success &&
                    data.verification
                  ) {
                    return {
                      farmerId,
                      verification:
                        data.verification,
                    };
                  }

                  return {
                    farmerId,
                    verification:
                      null,
                  };
                } catch (error) {
                  console.error(
                    `Verification fetch failed for farmer ${farmerId}:`,
                    error
                  );

                  return {
                    farmerId,
                    verification:
                      null,
                  };
                }
              }
            )
          );

        const verificationMap =
          {};

        verificationResults.forEach(
          (item) => {
            verificationMap[
              item.farmerId
            ] =
              item.verification;
          }
        );

        setVerifications(
          verificationMap
        );
      } catch (error) {
        console.error(
          "Farmer verification error:",
          error
        );
      } finally {
        setVerificationLoading(
          false
        );
      }
    };

  // ==========================================
  // LOAD PRODUCTS ON PAGE OPEN
  // ==========================================

  useEffect(() => {
    fetchProducts();
  }, []);

  // ==========================================
  // IMAGE URL
  // ==========================================

  const getImageUrl = (
    image
  ) => {
    if (!image) {
      return "";
    }

    if (
      image.startsWith(
        "http://"
      ) ||
      image.startsWith(
        "https://"
      ) ||
      image.startsWith(
        "data:image"
      )
    ) {
      return image;
    }

    if (
      image.startsWith("/")
    ) {
      return `${API_URL}${image}`;
    }

    return `${API_URL}/${image}`;
  };

  // ==========================================
  // SAVE CART
  // ==========================================

  const saveCart = (
    updatedCart
  ) => {
    setCart(updatedCart);

    localStorage.setItem(
      "agriCart",
      JSON.stringify(
        updatedCart
      )
    );
  };

  // ==========================================
  // ADD TO CART
  // ==========================================

  const addToCart = (
    product
  ) => {
    const existingProduct =
      cart.find(
        (item) =>
          item._id ===
          product._id
      );

    let updatedCart;

    if (existingProduct) {
      updatedCart =
        cart.map(
          (item) =>
            item._id ===
            product._id
              ? {
                  ...item,
                  quantity:
                    item.quantity +
                    1,
                }
              : item
        );
    } else {
      updatedCart = [
        ...cart,
        {
          ...product,
          quantity: 1,
        },
      ];
    }

    saveCart(updatedCart);
  };

  // ==========================================
  // INCREASE QUANTITY
  // ==========================================

  const increaseQuantity = (
    id
  ) => {
    const updatedCart =
      cart.map(
        (item) =>
          item._id === id
            ? {
                ...item,
                quantity:
                  item.quantity +
                  1,
              }
            : item
      );

    saveCart(updatedCart);
  };

  // ==========================================
  // DECREASE QUANTITY
  // ==========================================

  const decreaseQuantity = (
    id
  ) => {
    const updatedCart =
      cart
        .map(
          (item) =>
            item._id === id
              ? {
                  ...item,
                  quantity:
                    item.quantity -
                    1,
                }
              : item
        )
        .filter(
          (item) =>
            item.quantity > 0
        );

    saveCart(updatedCart);
  };

  // ==========================================
  // GET QUANTITY
  // ==========================================

  const getQuantity = (
    id
  ) => {
    const item =
      cart.find(
        (product) =>
          product._id === id
      );

    return item
      ? item.quantity
      : 0;
  };

  // ==========================================
  // GET VERIFICATION
  // ==========================================

  const getVerification = (
    farmerId
  ) => {
    if (!farmerId) {
      return null;
    }

    return (
      verifications[
        String(farmerId)
      ] || null
    );
  };

  // ==========================================
  // CATEGORIES
  // ==========================================

  const categories = [
    "All",
    ...new Set(
      products.map(
        (product) =>
          product.category
      )
    ),
  ];

  // ==========================================
  // SEARCH / FILTER / SORT
  // ==========================================

  const filteredProducts =
    useMemo(() => {
      let result = [
        ...products,
      ];

      if (search.trim()) {
        const searchText =
          search.toLowerCase();

        result =
          result.filter(
            (product) =>
              product.name
                ?.toLowerCase()
                .includes(
                  searchText
                ) ||
              product.category
                ?.toLowerCase()
                .includes(
                  searchText
                ) ||
              product.farmer
                ?.toLowerCase()
                .includes(
                  searchText
                )
          );
      }

      if (
        category !== "All"
      ) {
        result =
          result.filter(
            (product) =>
              product.category ===
              category
          );
      }

      if (sort === "low") {
        result.sort(
          (a, b) =>
            Number(a.price) -
            Number(b.price)
        );
      }

      if (sort === "high") {
        result.sort(
          (a, b) =>
            Number(b.price) -
            Number(a.price)
        );
      }

      if (sort === "newest") {
        result.sort(
          (a, b) =>
            new Date(
              b.createdAt
            ) -
            new Date(
              a.createdAt
            )
        );
      }

      return result;
    }, [
      products,
      search,
      category,
      sort,
    ]);

  // ==========================================
  // CART COUNT
  // ==========================================

  const cartCount =
    cart.reduce(
      (total, item) =>
        total +
        Number(
          item.quantity || 0
        ),
      0
    );

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = () => {
    localStorage.removeItem(
      "agriUser"
    );

    navigate("/");
  };

  // ==========================================
  // VERIFICATION STATUS
  // ==========================================

  const getVerificationStatus =
    (verification) => {
      if (!verification) {
        return "Not Available";
      }

      return (
        verification.verificationStatus ||
        "Pending"
      );
    };

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <div className="customer-products-page">

      {/* =====================================
          NAVBAR
      ====================================== */}

      <nav className="customer-products-navbar">

        <Link
          to="/customer-products"
          className="customer-products-logo"
        >
          🌱 Agri
          <span>Connect</span>
        </Link>

        <div className="customer-products-nav-links">

          <Link
            to="/customer-products"
            className="active"
          >
            Products
          </Link>

          <Link to="/orders">
            My Orders
          </Link>

          <Link
            to="/cart"
            className="customer-cart-link"
          >
            🛒 Cart

            {cartCount > 0 && (
              <span className="customer-cart-count">
                {cartCount}
              </span>
            )}
          </Link>

          <span className="customer-welcome">
            Hi,{" "}
            {user?.name ||
              "Customer"}
          </span>

          <button
            className="customer-logout-button"
            onClick={
              handleLogout
            }
          >
            Logout
          </button>

        </div>

      </nav>

      {/* =====================================
          HEADER
      ====================================== */}

      <section className="customer-products-header">

        <div className="customer-products-header-content">

          <span className="customer-products-label">
            🌾 FARM FRESH MARKET
          </span>

          <h1>
            Fresh Products
            <br />
            Direct From Farmers
          </h1>

          <p>
            Discover fresh farm
            products from local
            farmers and buy
            directly at fair prices.
          </p>

        </div>

      </section>

      {/* =====================================
          MAIN
      ====================================== */}

      <main className="customer-products-container">

        {/* SEARCH */}

        <section className="customer-product-controls">

          <div className="customer-search-box">

            <span>
              🔍
            </span>

            <input
              type="text"
              placeholder="Search vegetables, fruits, farmers..."
              value={search}
              onChange={(e) =>
                setSearch(
                  e.target.value
                )
              }
            />

          </div>

          <div className="customer-filter-row">

            <select
              value={category}
              onChange={(e) =>
                setCategory(
                  e.target.value
                )
              }
            >

              {categories.map(
                (item) => (
                  <option
                    value={item}
                    key={item}
                  >
                    {item}
                  </option>
                )
              )}

            </select>

            <select
              value={sort}
              onChange={(e) =>
                setSort(
                  e.target.value
                )
              }
            >

              <option value="default">
                Sort Products
              </option>

              <option value="low">
                Price: Low to High
              </option>

              <option value="high">
                Price: High to Low
              </option>

              <option value="newest">
                Newest Products
              </option>

            </select>

            <button
              className="customer-refresh-button"
              onClick={
                fetchProducts
              }
            >
              ↻ Refresh
            </button>

          </div>

        </section>

        {/* PRODUCT COUNT */}

        {!loading &&
          !error && (
            <div className="customer-product-result-info">

              <strong>
                {
                  filteredProducts.length
                }
              </strong>{" "}
              products available

            </div>
          )}

        {/* VERIFICATION LOADING */}

        {verificationLoading && (
          <div className="verification-loading-message">
            🔐 Loading farmer
            verification information...
          </div>
        )}

        {/* LOADING */}

        {loading && (
          <div className="customer-products-message">

            <div className="customer-message-icon">
              ⏳
            </div>

            <h2>
              Loading Fresh Products...
            </h2>

            <p>
              Connecting to the
              AgriConnect marketplace.
            </p>

          </div>
        )}

        {/* ERROR */}

        {!loading &&
          error && (
            <div className="customer-products-message">

              <div className="customer-message-icon">
                ⚠️
              </div>

              <h2>
                Unable to Load Products
              </h2>

              <p>
                {error}
              </p>

              <button
                className="customer-retry-button"
                onClick={
                  fetchProducts
                }
              >
                Try Again
              </button>

            </div>
          )}

        {/* EMPTY */}

        {!loading &&
          !error &&
          filteredProducts.length ===
            0 && (
            <div className="customer-products-message">

              <div className="customer-message-icon">
                🌱
              </div>

              <h2>
                No Products Found
              </h2>

              <p>
                Try another search
                or category.
              </p>

            </div>
          )}

        {/* =====================================
            PRODUCTS
        ====================================== */}

        {!loading &&
          !error &&
          filteredProducts.length >
            0 && (
            <section className="customer-product-grid">

              {filteredProducts.map(
                (product) => {

                  const quantity =
                    getQuantity(
                      product._id
                    );

                  const imageUrl =
                    getImageUrl(
                      product.image
                    );

                  const verification =
                    getVerification(
                      product.farmerId
                    );

                  const verificationStatus =
                    getVerificationStatus(
                      verification
                    );

                  const isVerified =
                    verificationStatus ===
                    "Verified";

                  return (
                    <article
                      className="customer-product-card"
                      key={
                        product._id
                      }
                    >

                      {/* PRODUCT IMAGE */}

                      <div className="customer-product-image">

                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={
                              product.name
                            }
                            onError={(
                              e
                            ) => {
                              console.error(
                                "Product image failed:",
                                imageUrl
                              );

                              e.currentTarget.style.display =
                                "none";
                            }}
                          />
                        ) : (
                          <div className="customer-product-placeholder">
                            🌾
                          </div>
                        )}

                        <span className="customer-product-badge">
                          {
                            product.category
                          }
                        </span>

                      </div>

                      {/* PRODUCT CONTENT */}

                      <div className="customer-product-content">

                        <h3>
                          {
                            product.name
                          }
                        </h3>

                        <p className="customer-product-farmer">
                          👨‍🌾{" "}
                          {
                            product.farmer
                          }
                        </p>

                        {/* =================================
                            FARMER VERIFICATION
                        ================================== */}

                        <div className="farmer-verification-box">

                          <div className="farmer-verification-header">

                            <strong>
                              👨‍🌾 Farmer Verification
                            </strong>

                            {isVerified ? (
                              <span className="government-verified-badge">
                                ✓ Government Verified
                              </span>
                            ) : (
                              <span
                                className={`verification-status-badge ${
                                  verificationStatus
                                    .toLowerCase()
                                    .replace(
                                      /\s+/g,
                                      "-"
                                    )
                                }`}
                              >
                                {verificationStatus ===
                                "Pending"
                                  ? "⏳ Pending"
                                  : verificationStatus ===
                                    "Rejected"
                                  ? "✕ Rejected"
                                  : "— Not Available"}
                              </span>
                            )}

                          </div>

                          {verification ? (
                            <>

                              {/* FRUITS ID */}

                              {verification.fruitsId && (
                                <div className="verification-detail">
                                  <span>
                                    🆔 FRUITS ID
                                  </span>

                                  <strong>
                                    {
                                      verification.fruitsId
                                    }
                                  </strong>
                                </div>
                              )}

                              {/* RTC NUMBER */}

                              {verification.rtcNumber && (
                                <div className="verification-detail">
                                  <span>
                                    📜 RTC Number
                                  </span>

                                  <strong>
                                    {
                                      verification.rtcNumber
                                    }
                                  </strong>
                                </div>
                              )}

                              {/* SURVEY NUMBER */}

                              {verification.surveyNumber && (
                                <div className="verification-detail">
                                  <span>
                                    📋 Survey Number
                                  </span>

                                  <strong>
                                    {
                                      verification.surveyNumber
                                    }
                                  </strong>
                                </div>
                              )}

                              {/* LOCATION */}

                              {(verification.village ||
                                verification.district ||
                                verification.state) && (
                                <div className="verification-location">
                                  📍{" "}
                                  {[
                                    verification.village,
                                    verification.district,
                                    verification.state,
                                  ]
                                    .filter(
                                      Boolean
                                    )
                                    .join(
                                      ", "
                                    )}
                                </div>
                              )}

                              {/* FARM */}

                              {verification.farmName && (
                                <div className="verification-detail">
                                  <span>
                                    🌱 Farm
                                  </span>

                                  <strong>
                                    {
                                      verification.farmName
                                    }
                                  </strong>
                                </div>
                              )}

                              {/* LAND AREA */}

                              {verification.landArea >
                                0 && (
                                <div className="verification-detail">
                                  <span>
                                    🌾 Land Area
                                  </span>

                                  <strong>
                                    {
                                      verification.landArea
                                    }{" "}
                                    acres
                                  </strong>
                                </div>
                              )}

                              {/* CROP QUALITY */}

                              {verification.crops &&
                                verification.crops.length >
                                  0 && (
                                  <div className="crop-quality-section">

                                    <span>
                                      🌱 Crop Information
                                    </span>

                                    {verification.crops
                                      .slice(
                                        0,
                                        2
                                      )
                                      .map(
                                        (
                                          crop,
                                          index
                                        ) => (
                                          <div
                                            className="crop-row"
                                            key={
                                              index
                                            }
                                          >

                                            <strong>
                                              {
                                                crop.name
                                              }
                                            </strong>

                                            {Number(
                                              crop.rating
                                            ) >
                                              0 && (
                                              <span>
                                                ⭐{" "}
                                                {Number(
                                                  crop.rating
                                                ).toFixed(
                                                  1
                                                )}
                                                /5
                                              </span>
                                            )}

                                          </div>
                                        )
                                      )}

                                  </div>
                                )}

                              {/* CERTIFICATE */}

                              {(verification.certificateNumber ||
                                verification.certificateName) && (
                                <div className="certificate-section">

                                  <div className="certificate-title">
                                    📜 Certificate Information
                                  </div>

                                  {verification.certificateName && (
                                    <div>
                                      <span>
                                        Name:{" "}
                                      </span>
                                      <strong>
                                        {
                                          verification.certificateName
                                        }
                                      </strong>
                                    </div>
                                  )}

                                  {verification.certificateNumber && (
                                    <div>
                                      <span>
                                        Number:{" "}
                                      </span>
                                      <strong>
                                        {
                                          verification.certificateNumber
                                        }
                                      </strong>
                                    </div>
                                  )}

                                  {verification.verifiedDepartment && (
                                    <div>
                                      <span>
                                        Department:{" "}
                                      </span>
                                      <strong>
                                        {
                                          verification.verifiedDepartment
                                        }
                                      </strong>
                                    </div>
                                  )}

                                </div>
                              )}

                              {/* VERIFICATION REMARKS */}

                              {verification.verificationRemarks && (
                                <div className="verification-remarks">
                                  <strong>
                                    Verification Remarks
                                  </strong>

                                  <p>
                                    {
                                      verification.verificationRemarks
                                    }
                                  </p>
                                </div>
                              )}

                            </>
                          ) : (
                            <div className="verification-not-available">
                              Government verification
                              information is not
                              available for this
                              farmer yet.
                            </div>
                          )}

                        </div>

                        {/* DESCRIPTION */}

                        <p className="customer-product-description">
                          {product.description ||
                            "Fresh farm product directly from the farmer."}
                        </p>

                        {/* PRICE + CART */}

                        <div className="customer-product-bottom">

                          <div className="customer-product-price">

                            <strong>
                              ₹
                              {Number(
                                product.price
                              ).toFixed(
                                2
                              )}
                            </strong>

                            <span>
                              /{" "}
                              {
                                product.unit
                              }
                            </span>

                          </div>

                          {quantity ===
                          0 ? (
                            <button
                              className="add-to-cart-button"
                              onClick={() =>
                                addToCart(
                                  product
                                )
                              }
                            >
                              🛒 Add to Cart
                            </button>
                          ) : (
                            <div className="customer-quantity-control">

                              <button
                                onClick={() =>
                                  decreaseQuantity(
                                    product._id
                                  )
                                }
                              >
                                −
                              </button>

                              <strong>
                                {
                                  quantity
                                }
                              </strong>

                              <button
                                onClick={() =>
                                  increaseQuantity(
                                    product._id
                                  )
                                }
                              >
                                +
                              </button>

                            </div>
                          )}

                        </div>

                      </div>

                    </article>
                  );
                }
              )}

            </section>
          )}

      </main>

      {/* =====================================
          FLOATING CART
      ====================================== */}

      {cartCount > 0 && (
        <Link
          to="/cart"
          className="customer-floating-cart"
        >
          🛒

          <span>
            {cartCount}{" "}
            {cartCount === 1
              ? "item"
              : "items"}
          </span>

          →
        </Link>
      )}

    </div>
  );
}

export default CustomerProducts;