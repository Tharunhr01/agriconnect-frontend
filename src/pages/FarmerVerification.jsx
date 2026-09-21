import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./FarmerVerification.css";

const API_URL = "http://localhost:5000";

function FarmerVerification() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    farmerId: "",
    farmerName: "",

    governmentId: "",
    fruitsId: "",
    rtcNumber: "",
    surveyNumber: "",

    village: "",
    district: "",
    state: "Karnataka",

    farmName: "",
    landArea: "",

    crops: [],

    certificateNumber: "",
    certificateName: "",
    certificateIssueDate: "",
    certificateValidUntil: "",
    verifiedDepartment: "",
    certificateDocument: "",

    governmentVerificationStatus: "Not Submitted",
    verificationSource: "Karnataka Government Records",
    verificationDate: "",
    verificationRemarks: "",

    verificationStatus: "Pending",
  });

  const [crop, setCrop] = useState({
    name: "",
    rating: 0,
    quality: "",
  });

  // ==========================================
  // LOAD FARMER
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

      setUser(parsedUser);

      const farmerId = String(parsedUser.id || "");

      setForm((previous) => ({
        ...previous,
        farmerId,
        farmerName: parsedUser.name || "",
      }));

      loadVerification(farmerId, parsedUser.name || "");
    } catch (error) {
      console.error("User loading error:", error);

      localStorage.removeItem("agriUser");
      navigate("/farmer-login");
    }
  }, [navigate]);

  // ==========================================
  // LOAD EXISTING VERIFICATION
  // ==========================================

  const loadVerification = async (farmerId, farmerName) => {
    if (!farmerId) {
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/farmer-verification/${encodeURIComponent(
          farmerId
        )}`
      );

      if (response.status === 404) {
        setLoading(false);
        return;
      }

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to load verification details."
        );
      }

      const saved = data.verification;

      setForm({
        farmerId: saved.farmerId || farmerId,

        farmerName: saved.farmerName || farmerName,

        governmentId: saved.governmentId || "",

        fruitsId: saved.fruitsId || "",

        rtcNumber: saved.rtcNumber || "",

        surveyNumber: saved.surveyNumber || "",

        village: saved.village || "",

        district: saved.district || "",

        state: saved.state || "Karnataka",

        farmName: saved.farmName || "",

        landArea:
          saved.landArea !== undefined &&
          saved.landArea !== null
            ? saved.landArea
            : "",

        crops: Array.isArray(saved.crops)
          ? saved.crops
          : [],

        certificateNumber:
          saved.certificateNumber || "",

        certificateName:
          saved.certificateName || "",

        certificateIssueDate:
          saved.certificateIssueDate || "",

        certificateValidUntil:
          saved.certificateValidUntil || "",

        verifiedDepartment:
          saved.verifiedDepartment || "",

        certificateDocument:
          saved.certificateDocument || "",

        governmentVerificationStatus:
          saved.governmentVerificationStatus ||
          "Not Submitted",

        verificationSource:
          saved.verificationSource ||
          "Karnataka Government Records",

        verificationDate:
          saved.verificationDate || "",

        verificationRemarks:
          saved.verificationRemarks || "",

        verificationStatus:
          saved.verificationStatus || "Pending",
      });
    } catch (error) {
      console.error(
        "Verification load error:",
        error
      );

      setError(
        "Unable to load verification details."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // INPUT CHANGE
  // ==========================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
    setError("");
  };

  // ==========================================
  // CROP INPUT
  // ==========================================

  const handleCropChange = (event) => {
    const { name, value } = event.target;

    setCrop((previous) => ({
      ...previous,
      [name]:
        name === "rating"
          ? Number(value)
          : value,
    }));
  };

  // ==========================================
  // ADD CROP
  // ==========================================

  const addCrop = () => {
    if (!crop.name.trim()) {
      setError("Please enter crop name.");
      return;
    }

    if (
      Number(crop.rating) < 0 ||
      Number(crop.rating) > 5
    ) {
      setError("Crop rating must be between 0 and 5.");
      return;
    }

    setForm((previous) => ({
      ...previous,

      crops: [
        ...previous.crops,
        {
          name: crop.name.trim(),
          rating: Number(crop.rating) || 0,
          quality: crop.quality.trim(),
        },
      ],
    }));

    setCrop({
      name: "",
      rating: 0,
      quality: "",
    });

    setMessage("");
    setError("");
  };

  // ==========================================
  // DELETE CROP
  // ==========================================

  const deleteCrop = (index) => {
    setForm((previous) => ({
      ...previous,

      crops: previous.crops.filter(
        (_, cropIndex) =>
          cropIndex !== index
      ),
    }));
  };

  // ==========================================
  // SAVE VERIFICATION
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    setMessage("");
    setError("");

    if (!form.farmerId) {
      setError(
        "Farmer ID is missing. Please login again."
      );
      return;
    }

    if (!form.farmerName.trim()) {
      setError("Farmer name is required.");
      return;
    }

    if (!form.village.trim()) {
      setError("Village is required.");
      return;
    }

    if (!form.district.trim()) {
      setError("District is required.");
      return;
    }

    try {
      setSaving(true);

      // Check whether verification profile already exists
      const existingResponse = await fetch(
        `${API_URL}/api/farmer-verification/${encodeURIComponent(
          form.farmerId
        )}`
      );

      const exists = existingResponse.ok;

      const url = exists
        ? `${API_URL}/api/farmer-verification/${encodeURIComponent(
            form.farmerId
          )}`
        : `${API_URL}/api/farmer-verification`;

      const method = exists ? "PUT" : "POST";

      /*
       * Government verification status controls
       * the normal verification status.
       */
      let verificationStatus = "Pending";

      if (
        form.governmentVerificationStatus ===
        "Verified"
      ) {
        verificationStatus = "Verified";
      }

      if (
        form.governmentVerificationStatus ===
        "Rejected"
      ) {
        verificationStatus = "Rejected";
      }

      if (
        form.governmentVerificationStatus ===
        "Not Submitted"
      ) {
        verificationStatus = "Pending";
      }

      const requestData = {
        farmerId: String(form.farmerId),

        farmerName: form.farmerName.trim(),

        governmentId:
          form.governmentId.trim(),

        fruitsId:
          form.fruitsId.trim(),

        rtcNumber:
          form.rtcNumber.trim(),

        surveyNumber:
          form.surveyNumber.trim(),

        village:
          form.village.trim(),

        district:
          form.district.trim(),

        state:
          form.state.trim() || "Karnataka",

        farmName:
          form.farmName.trim(),

        landArea:
          Number(form.landArea) || 0,

        crops:
          Array.isArray(form.crops)
            ? form.crops
            : [],

        certificateNumber:
          form.certificateNumber.trim(),

        certificateName:
          form.certificateName.trim(),

        certificateIssueDate:
          form.certificateIssueDate,

        certificateValidUntil:
          form.certificateValidUntil,

        verifiedDepartment:
          form.verifiedDepartment.trim(),

        certificateDocument:
          form.certificateDocument.trim(),

        governmentVerificationStatus:
          form.governmentVerificationStatus,

        verificationSource:
          form.verificationSource.trim() ||
          "Karnataka Government Records",

        verificationDate:
          form.verificationDate,

        verificationRemarks:
          form.verificationRemarks.trim(),

        verificationStatus,
      };

      const response = await fetch(url, {
        method,

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify(requestData),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            "Unable to save verification details."
        );
      }

      // Update form with the saved database data
      if (data.verification) {
        const saved = data.verification;

        setForm({
          farmerId:
            saved.farmerId ||
            form.farmerId,

          farmerName:
            saved.farmerName ||
            form.farmerName,

          governmentId:
            saved.governmentId || "",

          fruitsId:
            saved.fruitsId || "",

          rtcNumber:
            saved.rtcNumber || "",

          surveyNumber:
            saved.surveyNumber || "",

          village:
            saved.village || "",

          district:
            saved.district || "",

          state:
            saved.state ||
            "Karnataka",

          farmName:
            saved.farmName || "",

          landArea:
            saved.landArea || "",

          crops:
            Array.isArray(saved.crops)
              ? saved.crops
              : [],

          certificateNumber:
            saved.certificateNumber ||
            "",

          certificateName:
            saved.certificateName ||
            "",

          certificateIssueDate:
            saved.certificateIssueDate ||
            "",

          certificateValidUntil:
            saved.certificateValidUntil ||
            "",

          verifiedDepartment:
            saved.verifiedDepartment ||
            "",

          certificateDocument:
            saved.certificateDocument ||
            "",

          governmentVerificationStatus:
            saved.governmentVerificationStatus ||
            "Not Submitted",

          verificationSource:
            saved.verificationSource ||
            "Karnataka Government Records",

          verificationDate:
            saved.verificationDate ||
            "",

          verificationRemarks:
            saved.verificationRemarks ||
            "",

          verificationStatus:
            saved.verificationStatus ||
            "Pending",
        });
      }

      setMessage(
        "✅ Farmer verification details saved successfully."
      );
    } catch (error) {
      console.error(
        "Save verification error:",
        error
      );

      setError(
        error.message ||
          "Unable to save verification details."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = () => {
    localStorage.removeItem("agriUser");
    navigate("/");
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="verification-loading">
        <h2>Loading verification...</h2>
      </div>
    );
  }

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <div className="verification-page">

      {/* NAVBAR */}

      <nav className="verification-navbar">

        <Link
          to="/farmer-dashboard"
          className="verification-logo"
        >
          🌱 Agri<span>Connect</span>
        </Link>

        <div className="verification-nav-links">

          <Link to="/farmer-dashboard">
            Dashboard
          </Link>

          <Link to="/products">
            Products
          </Link>

          <Link
            to="/farmer-verification"
            className="active"
          >
            Verification
          </Link>

          <button
            onClick={handleLogout}
          >
            Logout
          </button>

        </div>

      </nav>

      {/* HEADER */}

      <header className="verification-header">

        <span>
          👨‍🌾 FARMER VERIFICATION
        </span>

        <h1>
          Government Record Details
        </h1>

        <p>
          Add your FRUITS and land-record
          references for verification.
        </p>

      </header>

      <main className="verification-container">

        {/* NOTICE */}

        <div className="verification-notice">

          <strong>
            ⚠️ Government verification notice
          </strong>

          <p>
            FRUITS ID, RTC number and Survey
            Number are government-record
            references. Enter only genuine
            information. AgriConnect does not
            issue government certificates.
          </p>

        </div>

        {/* SUCCESS */}

        {message && (
          <div className="verification-success">
            {message}
          </div>
        )}

        {/* ERROR */}

        {error && (
          <div className="verification-error">
            ❌ {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>

          {/* ==================================
              FARMER DETAILS
          ================================== */}

          <section className="verification-card">

            <div className="verification-card-heading">

              <span>👤</span>

              <div>
                <h2>
                  Farmer Details
                </h2>

                <p>
                  Basic AgriConnect farmer information.
                </p>
              </div>

            </div>

            <div className="verification-grid">

              <div className="verification-field">

                <label>
                  AgriConnect Farmer ID
                </label>

                <input
                  type="text"
                  value={form.farmerId}
                  readOnly
                />

              </div>

              <div className="verification-field">

                <label>
                  Farmer Name
                </label>

                <input
                  type="text"
                  name="farmerName"
                  value={form.farmerName}
                  onChange={handleChange}
                  required
                />

              </div>

              <div className="verification-field">

                <label>
                  Village *
                </label>

                <input
                  type="text"
                  name="village"
                  placeholder="Enter village"
                  value={form.village}
                  onChange={handleChange}
                  required
                />

              </div>

              <div className="verification-field">

                <label>
                  District *
                </label>

                <input
                  type="text"
                  name="district"
                  placeholder="Enter district"
                  value={form.district}
                  onChange={handleChange}
                  required
                />

              </div>

              <div className="verification-field">

                <label>
                  State
                </label>

                <input
                  type="text"
                  name="state"
                  value={form.state}
                  onChange={handleChange}
                />

              </div>

            </div>

          </section>

          {/* ==================================
              GOVERNMENT RECORDS
          ================================== */}

          <section className="verification-card government-record-card">

            <div className="verification-card-heading">

              <span>🏛️</span>

              <div>
                <h2>
                  Government Record References
                </h2>

                <p>
                  Karnataka government record information.
                </p>
              </div>

            </div>

            <div className="government-record-info">

              <p>
                Enter the actual government
                record references available to
                the farmer. These details are
                stored by AgriConnect for the
                verification workflow.
              </p>

            </div>

            <div className="verification-grid">

              {/* FRUITS */}

              <div className="verification-field">

                <label>
                  FRUITS Farmer ID
                </label>

                <input
                  type="text"
                  name="fruitsId"
                  placeholder="Enter FRUITS Farmer ID"
                  value={form.fruitsId}
                  onChange={handleChange}
                />

                <small>
                  Enter the actual FRUITS ID.
                </small>

              </div>

              {/* RTC */}

              <div className="verification-field">

                <label>
                  RTC Number
                </label>

                <input
                  type="text"
                  name="rtcNumber"
                  placeholder="Enter RTC number"
                  value={form.rtcNumber}
                  onChange={handleChange}
                />

                <small>
                  Land record reference.
                </small>

              </div>

              {/* SURVEY */}

              <div className="verification-field">

                <label>
                  Survey Number
                </label>

                <input
                  type="text"
                  name="surveyNumber"
                  placeholder="Enter survey number"
                  value={form.surveyNumber}
                  onChange={handleChange}
                />

                <small>
                  Enter the actual survey number.
                </small>

              </div>

              {/* GOVERNMENT ID */}

              <div className="verification-field">

                <label>
                  Government ID Reference
                </label>

                <input
                  type="text"
                  name="governmentId"
                  placeholder="Optional reference"
                  value={form.governmentId}
                  onChange={handleChange}
                />

              </div>

            </div>

          </section>

          {/* ==================================
              FARM DETAILS
          ================================== */}

          <section className="verification-card">

            <div className="verification-card-heading">

              <span>🌾</span>

              <div>
                <h2>
                  Farm Details
                </h2>

                <p>
                  Add basic information about your farm.
                </p>
              </div>

            </div>

            <div className="verification-grid">

              <div className="verification-field">

                <label>
                  Farm Name
                </label>

                <input
                  type="text"
                  name="farmName"
                  placeholder="Enter farm name"
                  value={form.farmName}
                  onChange={handleChange}
                />

              </div>

              <div className="verification-field">

                <label>
                  Land Area
                </label>

                <input
                  type="number"
                  name="landArea"
                  min="0"
                  step="0.01"
                  placeholder="Area in acres"
                  value={form.landArea}
                  onChange={handleChange}
                />

              </div>

            </div>

          </section>

          {/* ==================================
              CROPS
          ================================== */}

          <section className="verification-card">

            <div className="verification-card-heading">

              <span>🌱</span>

              <div>
                <h2>
                  Crop Information
                </h2>

                <p>
                  Add crops and quality information.
                </p>
              </div>

            </div>

            <div className="crop-input-row">

              <input
                type="text"
                name="name"
                placeholder="Crop name"
                value={crop.name}
                onChange={handleCropChange}
              />

              <input
                type="number"
                name="rating"
                min="0"
                max="5"
                step="0.1"
                placeholder="Rating"
                value={crop.rating}
                onChange={handleCropChange}
              />

              <input
                type="text"
                name="quality"
                placeholder="Quality"
                value={crop.quality}
                onChange={handleCropChange}
              />

              <button
                type="button"
                onClick={addCrop}
              >
                + Add Crop
              </button>

            </div>

            {form.crops.length > 0 && (

              <div className="crop-list">

                {form.crops.map(
                  (item, index) => (

                    <div
                      className="crop-item"
                      key={index}
                    >

                      <div>

                        <strong>
                          {item.name}
                        </strong>

                        <span>
                          ⭐ {item.rating}/5
                        </span>

                        <small>
                          {item.quality ||
                            "Quality not specified"}
                        </small>

                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          deleteCrop(index)
                        }
                      >
                        Remove
                      </button>

                    </div>

                  )
                )}

              </div>

            )}

          </section>

          {/* ==================================
              CERTIFICATE
          ================================== */}

          <section className="verification-card">

            <div className="verification-card-heading">

              <span>📜</span>

              <div>
                <h2>
                  Certificate Information
                </h2>

                <p>
                  Store details of an actual certificate.
                </p>
              </div>

            </div>

            <div className="verification-grid">

              <div className="verification-field">

                <label>
                  Certificate Number
                </label>

                <input
                  type="text"
                  name="certificateNumber"
                  placeholder="Certificate number"
                  value={
                    form.certificateNumber
                  }
                  onChange={handleChange}
                />

              </div>

              <div className="verification-field">

                <label>
                  Certificate Name
                </label>

                <input
                  type="text"
                  name="certificateName"
                  placeholder="Certificate name"
                  value={
                    form.certificateName
                  }
                  onChange={handleChange}
                />

              </div>

              <div className="verification-field">

                <label>
                  Issue Date
                </label>

                <input
                  type="date"
                  name="certificateIssueDate"
                  value={
                    form.certificateIssueDate
                  }
                  onChange={handleChange}
                />

              </div>

              <div className="verification-field">

                <label>
                  Valid Until
                </label>

                <input
                  type="date"
                  name="certificateValidUntil"
                  value={
                    form.certificateValidUntil
                  }
                  onChange={handleChange}
                />

              </div>

              <div className="verification-field">

                <label>
                  Issuing / Verified Department
                </label>

                <input
                  type="text"
                  name="verifiedDepartment"
                  placeholder="Department name"
                  value={
                    form.verifiedDepartment
                  }
                  onChange={handleChange}
                />

              </div>

            </div>

            <div className="verification-notice">

              <strong>
                📌 Certificate information
              </strong>

              <p>
                Enter certificate details only
                when you have a genuine certificate
                or authorized record. Do not create
                a fake government certificate.
              </p>

            </div>

          </section>

          {/* ==================================
              GOVERNMENT VERIFICATION
          ================================== */}

          <section className="verification-card government-status-card">

            <div className="verification-card-heading">

              <span>🏛️</span>

              <div>
                <h2>
                  Government Verification
                </h2>

                <p>
                  Verification status of the submitted records.
                </p>
              </div>

            </div>

            <div className="verification-status-options">

              {/* NOT SUBMITTED */}

              <label
                className={
                  form.governmentVerificationStatus ===
                  "Not Submitted"
                    ? "status-option selected"
                    : "status-option"
                }
              >

                <input
                  type="radio"
                  name="governmentVerificationStatus"
                  value="Not Submitted"
                  checked={
                    form.governmentVerificationStatus ===
                    "Not Submitted"
                  }
                  onChange={handleChange}
                />

                <span>⚪</span>

                <div>

                  <strong>
                    Not Submitted
                  </strong>

                  <small>
                    Government verification has not been submitted.
                  </small>

                </div>

              </label>

              {/* PENDING */}

              <label
                className={
                  form.governmentVerificationStatus ===
                  "Pending"
                    ? "status-option selected"
                    : "status-option"
                }
              >

                <input
                  type="radio"
                  name="governmentVerificationStatus"
                  value="Pending"
                  checked={
                    form.governmentVerificationStatus ===
                    "Pending"
                  }
                  onChange={handleChange}
                />

                <span>🟡</span>

                <div>

                  <strong>
                    Pending
                  </strong>

                  <small>
                    Records are awaiting verification.
                  </small>

                </div>

              </label>

              {/* VERIFIED */}

              <label
                className={
                  form.governmentVerificationStatus ===
                  "Verified"
                    ? "status-option selected verified"
                    : "status-option"
                }
              >

                <input
                  type="radio"
                  name="governmentVerificationStatus"
                  value="Verified"
                  checked={
                    form.governmentVerificationStatus ===
                    "Verified"
                  }
                  onChange={handleChange}
                />

                <span>✅</span>

                <div>

                  <strong>
                    Verified
                  </strong>

                  <small>
                    Use only after authorized verification.
                  </small>

                </div>

              </label>

              {/* REJECTED */}

              <label
                className={
                  form.governmentVerificationStatus ===
                  "Rejected"
                    ? "status-option selected rejected"
                    : "status-option"
                }
              >

                <input
                  type="radio"
                  name="governmentVerificationStatus"
                  value="Rejected"
                  checked={
                    form.governmentVerificationStatus ===
                    "Rejected"
                  }
                  onChange={handleChange}
                />

                <span>❌</span>

                <div>

                  <strong>
                    Rejected
                  </strong>

                  <small>
                    Submitted information was not accepted.
                  </small>

                </div>

              </label>

            </div>

            <div className="verification-grid">

              {/* SOURCE */}

              <div className="verification-field">

                <label>
                  Verification Source
                </label>

                <input
                  type="text"
                  name="verificationSource"
                  value={
                    form.verificationSource
                  }
                  onChange={handleChange}
                />

              </div>

              {/* DATE */}

              <div className="verification-field">

                <label>
                  Verification Date
                </label>

                <input
                  type="date"
                  name="verificationDate"
                  value={
                    form.verificationDate
                  }
                  onChange={handleChange}
                />

              </div>

            </div>

            {/* REMARKS */}

            <div className="verification-field">

              <label>
                Verification Remarks
              </label>

              <textarea
                name="verificationRemarks"
                rows="4"
                placeholder="Enter verification remarks"
                value={
                  form.verificationRemarks
                }
                onChange={handleChange}
              />

            </div>

          </section>

          {/* ==================================
              SAVE BUTTON
          ================================== */}

          <button
            type="submit"
            className="save-verification-button"
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : "💾 Save Verification Details"}
          </button>

        </form>

      </main>

    </div>
  );
}

export default FarmerVerification;