import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API } from "./adminApi";

export default function AddEvent() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    date: "",
    category: "",
    image: "",
    venue: "",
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
      const eventData = {
        ...form,
        date: new Date(`${form.date}T00:00:00`).getTime(),
        Fees: Number(form.Fees || 0),
      };

      await API.post("/events/add", eventData);

      alert("Event added successfully!");
      navigate("/admin/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to create event."
      );
    } finally {
      setLoading(false);
    }
  };

  
return (
  <div className="add-event-page">

    {/* Top Navigation */}
    <div className="add-event-topbar">
      <Link to="/admin/Events" className="add-event-back">
        ← Back to Events
      </Link>
      <span className="add-event-admin-label">ADMIN PANEL</span>
    </div>

    {/* Page Heading */}
    <div className="add-event-heading">
      <p className="add-event-subtitle">EVENT MANAGEMENT</p>
      <h1>Add New Event</h1>
      <p>Create and publish a new college event.</p>
    </div>

    {/* Form Card */}
    <div className="add-event-container">

      <div className="add-event-card-heading">
        <div>
          <h2>Event Information</h2>
          <p>Fill in the details to create your event.</p>
        </div>
        <div className="add-event-icon">＋</div>
      </div>

      <form onSubmit={handleSubmit} className="add-event-form">

        <div className="add-event-field">
          <label>Event Title <span>*</span></label>
          <input
            type="text"
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="Enter event title"
            required
          />
        </div>

        <div className="add-event-field">
          <label>Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Describe your event..."
            rows="4"
          />
        </div>

        <div className="add-event-grid">

          <div className="add-event-field">
            <label>Event Date <span>*</span></label>
            <input
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
              required
            />
          </div>

          <div className="add-event-field">
            <label>Category <span>*</span></label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              required
            >
              <option value="">Select category</option>
              <option value="Technical">Technical</option>
              <option value="Cultural">Cultural</option>
              <option value="Sports">Sports</option>
              <option value="Workshop">Workshop</option>
              <option value="Seminar">Seminar</option>
              <option value="Other">Other</option>
            </select>
          </div>

        </div>

        <div className="add-event-field">
          <label>Image URL</label>
          <input
            type="url"
            name="image"
            value={form.image}
            onChange={handleChange}
            placeholder="https://example.com/event-image.jpg"
          />
          <small>Paste a publicly accessible event image URL.</small>
        </div>

        <div className="add-event-field">
          <label>Venue <span>*</span></label>
          <input
            type="text"
            name="venue"
            value={form.venue}
            onChange={handleChange}
            placeholder="Enter event venue"
            required
          />
        </div>

        <div className="add-event-field">
          <label>Registration Fees (₹)</label>
          <input
            type="number"
            name="Fees"
            value={form.Fees}
            onChange={handleChange}
            placeholder="Enter event fees"
            min="0"
          />
          <small>Enter 0 if the event is free.</small>
        </div>

        {error && (
          <div className="add-event-error">
            {error}
          </div>
        )}

        {/* Form Actions */}
        <div className="add-event-actions">
          <Link to="/admin/Events" className="add-event-cancel">
            Cancel
          </Link>

          <button
            type="submit"
            className="add-event-submit"
            disabled={loading}
          >
            {loading ? "Saving Event..." : "Create Event →"}
          </button>
        </div>

      </form>
    </div>
  <style>{`

.add-event-page {
  min-height: 100vh;
  background: #f5f7fc;
  padding: 30px 5%;
  color: #1e293b;
  font-family: Arial, sans-serif;
}

/* Top Navigation */
.add-event-topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 35px;
}

.add-event-back {
  color: #4f46e5;
  text-decoration: none;
  font-weight: 600;
}

.add-event-back:hover {
  color: #3730a3;
}

.add-event-admin-label {
  color: #64748b;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 1px;
}

/* Heading */
.add-event-heading {
  max-width: 750px;
  margin: 0 auto 25px;
}

.add-event-subtitle {
  color: #6366f1;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 1.5px;
  margin-bottom: 8px;
}

.add-event-heading h1 {
  font-size: 32px;
  color: #172554;
  margin: 0;
}

.add-event-heading > p:last-child {
  color: #64748b;
  margin-top: 8px;
}

/* Form Card */
.add-event-container {
  max-width: 750px;
  margin: 0 auto;
  background: white;
  padding: 30px;
  border-radius: 15px;
  box-shadow: 0 4px 20px rgba(15, 23, 42, 0.05);
}

.add-event-card-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 22px;
  margin-bottom: 25px;
  border-bottom: 1px solid #e2e8f0;
}

.add-event-card-heading h2 {
  margin: 0;
  font-size: 20px;
  color: #1e293b;
}

.add-event-card-heading p {
  color: #94a3b8;
  font-size: 13px;
  margin: 7px 0 0;
}

.add-event-icon {
  width: 45px;
  height: 45px;
  display: grid;
  place-items: center;
  background: #eef2ff;
  color: #4f46e5;
  border-radius: 12px;
  font-size: 27px;
}

/* Form */
.add-event-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.add-event-field {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.add-event-field label {
  color: #334155;
  font-size: 13px;
  font-weight: 700;
}

.add-event-field label span {
  color: #dc2626;
}

.add-event-field input,
.add-event-field textarea,
.add-event-field select {
  width: 100%;
  box-sizing: border-box;
  padding: 12px 14px;
  border: 1px solid #dbe2ee;
  border-radius: 8px;
  background: #fff;
  color: #1e293b;
  font-size: 14px;
  font-family: inherit;
  outline: none;
  transition: 0.2s;
}

.add-event-field input,
.add-event-field select {
  min-height: 44px;
}

.add-event-field textarea {
  resize: vertical;
  min-height: 100px;
}

.add-event-field input:focus,
.add-event-field textarea:focus,
.add-event-field select:focus {
  border-color: #6366f1;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.12);
}

.add-event-field input::placeholder,
.add-event-field textarea::placeholder {
  color: #a0aabd;
}

.add-event-field small {
  color: #94a3b8;
  font-size: 12px;
}

/* Two-column Layout */
.add-event-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
}

/* Error */
.add-event-error {
  padding: 12px 15px;
  background: #fee2e2;
  color: #b91c1c;
  border-radius: 8px;
  font-size: 13px;
}

/* Buttons */
.add-event-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 20px;
  margin-top: 5px;
  border-top: 1px solid #e2e8f0;
}

.add-event-cancel {
  padding: 12px 20px;
  border: 1px solid #dbe2ee;
  border-radius: 8px;
  color: #475569;
  text-decoration: none;
  font-size: 13px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
}

.add-event-cancel:hover {
  background: #f8fafc;
}

.add-event-submit {
  padding: 12px 22px;
  border: none;
  border-radius: 8px;
  background: #4f46e5;
  color: white;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s;
}

.add-event-submit:hover {
  background: #4338ca;
}

.add-event-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Responsive */
@media (max-width: 600px) {
  .add-event-page {
    padding: 20px 4%;
  }

  .add-event-heading h1 {
    font-size: 26px;
  }

  .add-event-container {
    padding: 20px 16px;
  }

  .add-event-grid {
    grid-template-columns: 1fr;
  }

  .add-event-actions {
    flex-direction: column-reverse;
  }

  .add-event-submit,
  .add-event-cancel {
    justify-content: center;
    width: 100%;
    box-sizing: border-box;
  }
}



  `}</style>
  </div>
);

}