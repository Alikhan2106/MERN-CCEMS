import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API } from "./adminApi";

export default function CreateClub() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    image: "",
    Fees: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const clubData = {
        ...form,
        date: new Date(`${form.date}T00:00:00`).getTime(),
        Fees: Number(form.Fees || 0),
      };

      await API.post("/clubs/add", clubData);

      alert("club added successfully!");
      navigate("/admin/Clubs");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to create club."
      );
    } finally {
      setLoading(false);
    }
  };

  
return (
  <div className="add-club-page">
    <div className="add-club-wrapper">

      {/* Header */}
      <div className="club-topbar">
        <Link to="/admin/Clubs" className="back-link">
          <span>←</span> Back to Clubs
        </Link>
        <span className="admin-label">CCEMS / ADMIN</span>
      </div>

      {/* Page Heading */}
      <div className="club-heading">
        <div className="heading-icon">✦</div>
        <div>
          <span className="eyebrow">CLUB MANAGEMENT</span>
          <h1>Create a New Club</h1>
          <p>Build a community. Bring students together.</p>
        </div>
      </div>

      {/* Form Card */}
      <div className="club-form-card">
        <div className="form-card-heading">
          <div>
            <h2>Club Information</h2>
            <p>Fill in the details below to register your club.</p>
          </div>
          <span className="required-note">* Required fields</span>
        </div>

        <form onSubmit={handleSubmit}>

          {/* Club Title */}
          <div className="form-group">
            <label htmlFor="club-title">
              Club Name <span>*</span>
            </label>
            <input
              id="club-title"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Coding Club"
              required
            />
          </div>

          {/* Description */}
          <div className="form-group">
            <label htmlFor="club-description">About the Club</label>
            <textarea
              id="club-description"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe your club, its activities and goals..."
            />
            <small>Write a short introduction for interested students.</small>
          </div>

          {/* Category */}
          <div className="form-group">
            <label htmlFor="club-category">
              Club Category <span>*</span>
            </label>
            <select
              id="club-category"
              name="category"
              value={form.category}
              onChange={handleChange}
              required
            >
              <option value="">Choose a category</option>
              <option value="Technical">💻 Technical</option>
              <option value="Cultural">🎭 Cultural</option>
              <option value="Sports">⚽ Sports</option>
              <option value="Workshop">🛠 Workshop</option>
              <option value="Seminar">🎓 Seminar</option>
              <option value="Other">✨ Other</option>
            </select>
          </div>

          {/* Image URL */}
          <div className="form-group">
            <label htmlFor="club-image">Club Cover Image URL</label>
            <input
              id="club-image"
              name="image"
              type="url"
              value={form.image}
              onChange={handleChange}
              placeholder="https://example.com/club-image.jpg"
            />
            <small>Use a publicly accessible image URL.</small>
          </div>

          {/* Fees */}
          <div className="form-group">
            <label htmlFor="club-fees">Registration Fees (₹)</label>
            <div className="fee-input">
              <span>₹</span>
              <input
                id="club-fees"
                type="number"
                name="Fees"
                value={form.Fees}
                onChange={handleChange}
                placeholder="0"
                min="0"
              />
            </div>
            <small>Enter 0 if club registration is free.</small>
          </div>

          {error && (
            <div className="add-club-error">
              <span>!</span> {error}
            </div>
          )}

          {/* Buttons */}
          <div className="form-actions">
            <Link to="/admin/dashboard" className="cancel-btn">
              Cancel
            </Link>

            <button type="submit" disabled={loading}>
              {loading ? (
                "Creating Club..."
              ) : (
                <>Create Club <span>→</span></>
              )}
            </button>
          </div>
        </form>
      </div>

      <p className="club-footer">
        CCEMS · College Club & Event Management System
      </p>
    </div>

    <style>{`
      .add-club-page {
        min-height: 100vh;
        padding: 35px 20px;
        background: #f5f7fc;
        font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        color: #172554;
      }

      .add-club-wrapper {
        max-width: 760px;
        margin: auto;
      }

      .club-topbar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 42px;
      }

      .back-link {
        color: #475569;
        text-decoration: none;
        font-size: 14px;
        font-weight: 600;
      }

      .back-link:hover {
        color: #4f46e5;
      }

      .back-link span {
        margin-right: 7px;
      }

      .admin-label {
        color: #64748b;
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 1.5px;
      }

      .club-heading {
        display: flex;
        align-items: center;
        gap: 18px;
        margin-bottom: 28px;
      }

      .heading-icon {
        width: 58px;
        height: 58px;
        display: grid;
        place-items: center;
        border-radius: 17px;
        background: #e0e7ff;
        color: #4338ca;
        font-size: 27px;
      }

      .eyebrow {
        color: #6366f1;
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 1.7px;
      }

      .club-heading h1 {
        margin: 5px 0;
        font-size: clamp(25px, 4vw, 32px);
        letter-spacing: -1px;
      }

      .club-heading p {
        margin: 0;
        color: #64748b;
        font-size: 14px;
      }

      .club-form-card {
        background: white;
        border: 1px solid #e8ecf4;
        border-radius: 18px;
        padding: 32px;
        box-shadow: 0 12px 35px rgba(15, 23, 42, 0.05);
      }

      .form-card-heading {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 15px;
        padding-bottom: 23px;
        margin-bottom: 25px;
        border-bottom: 1px solid #eef0f5;
      }

      .form-card-heading h2 {
        margin: 0 0 7px;
        font-size: 19px;
      }

      .form-card-heading p {
        margin: 0;
        color: #94a3b8;
        font-size: 13px;
      }

      .required-note {
        color: #94a3b8;
        font-size: 11px;
        white-space: nowrap;
      }

      .form-group {
        display: flex;
        flex-direction: column;
        gap: 9px;
        margin-bottom: 23px;
      }

      .form-group label {
        font-size: 13px;
        font-weight: 700;
        color: #334155;
      }

      .form-group label span {
        color: #ef4444;
      }

      .form-group input,
      .form-group textarea,
      .form-group select {
        width: 100%;
        box-sizing: border-box;
        padding: 13px 15px;
        border: 1px solid #dce2ed;
        border-radius: 9px;
        background: #fff;
        color: #1e293b;
        font: inherit;
        font-size: 14px;
        outline: none;
        transition: 0.2s ease;
      }

      .form-group input:focus,
      .form-group textarea:focus,
      .form-group select:focus {
        border-color: #6366f1;
        box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.12);
      }

      .form-group textarea {
        min-height: 115px;
        resize: vertical;
      }

      .form-group small {
        color: #94a3b8;
        font-size: 11px;
      }

      .fee-input {
        display: flex;
        align-items: center;
        border: 1px solid #dce2ed;
        border-radius: 9px;
        overflow: hidden;
      }

      .fee-input span {
        padding: 13px 15px;
        background: #f8fafc;
        color: #64748b;
        border-right: 1px solid #dce2ed;
      }

      .fee-input input {
        border: none;
        border-radius: 0;
      }

      .fee-input input:focus {
        box-shadow: none;
      }

      .add-club-error {
        padding: 12px 14px;
        background: #fef2f2;
        color: #dc2626;
        border-radius: 8px;
        font-size: 13px;
      }

      .form-actions {
        display: flex;
        justify-content: flex-end;
        gap: 12px;
        margin-top: 30px;
        padding-top: 23px;
        border-top: 1px solid #eef0f5;
      }

      .cancel-btn,
      .form-actions button {
        display: inline-flex;
        justify-content: center;
        align-items: center;
        padding: 12px 21px;
        border-radius: 9px;
        font-size: 13px;
        font-weight: 700;
        text-decoration: none;
        cursor: pointer;
        transition: 0.2s ease;
      }

      .cancel-btn {
        color: #475569;
        background: white;
        border: 1px solid #dce2ed;
      }

      .cancel-btn:hover {
        background: #f8fafc;
      }

      .form-actions button {
        gap: 10px;
        color: white;
        background: #4f46e5;
        border: none;
      }

      .form-actions button:hover:not(:disabled) {
        background: #4338ca;
        transform: translateY(-1px);
      }

      .form-actions button:disabled {
        opacity: 0.6;
        cursor: not-allowed;
      }

      .club-footer {
        text-align: center;
        color: #94a3b8;
        font-size: 11px;
        margin-top: 25px;
      }

      @media (max-width: 600px) {
        .add-club-page {
          padding: 22px 13px;
        }

        .club-form-card {
          padding: 21px 17px;
        }

        .form-card-heading {
          flex-direction: column;
        }

        .club-topbar {
          margin-bottom: 30px;
        }

        .form-actions {
          flex-direction: column-reverse;
        }

        .form-actions button,
        .cancel-btn {
          width: 100%;
          box-sizing: border-box;
        }
      }
    `}</style>
  </div>
);
}