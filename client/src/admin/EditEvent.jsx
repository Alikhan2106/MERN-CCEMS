
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { API } from "./adminApi";

export const EditEvent = () => {
  const { id } = useParams();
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

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await API.get("/events");
        const data = response.data;

        const events = Array.isArray(data)
          ? data
          : data.events || data.data || [];

        const event = events.find((item) => item._id === id);

        if (!event) {
          setError("Event not found.");
          return;
        }

        setForm({
          title: event.title || "",
          description: event.description || "",
          date: event.date
            ? new Date(event.date).toISOString().split("T")[0]
            : "",
          category: event.category || "",
          image: event.image || "",
          venue: event.venue || "",
          Fees: event.Fees ?? "",
        });
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load event."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const eventData = {
        ...form,
        date: new Date(`${form.date}T00:00:00`).getTime(),
        Fees: Number(form.Fees || 0),
      };

      await API.put(`/events/update/${id}`, eventData);

      alert("Event updated successfully!");
      navigate("/admin/Events");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update event."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p>Loading event...</p>;

  if (error && !form.title) {
    return (
      <div>
        <p>{error}</p>
        <Link to="/admin/Events">Back to Events</Link>
      </div>
    );
  }


  return (
    <div className="edit-event-page">
      {/* Top Navigation */}
      <div className="edit-event-topbar">
        <Link to="/admin/Events" className="edit-event-back">
          ← Back to Events
        </Link>
        <span className="edit-event-admin-label">ADMIN PANEL</span>
      </div>

      {/* Heading */}
      <div className="edit-event-heading">
        <p className="edit-event-subtitle">EVENT MANAGEMENT</p>
        <h1>Edit Event</h1>
        <p>Update the details of your college event.</p>
      </div>

      {/* Form Card */}
      <div className="edit-event-card">
        <div className="edit-event-card-heading">
          <div>
            <h2>Event Information</h2>
            <p>Modify the event information below.</p>
          </div>
          <div className="edit-event-icon">✎</div>
        </div>

        <form onSubmit={handleSubmit} className="edit-event-form">

          <div className="edit-event-field">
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

          <div className="edit-event-field">
            <label>Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe your event..."
              rows="4"
            />
          </div>

          <div className="edit-event-grid">

            <div className="edit-event-field">
              <label>Event Date <span>*</span></label>
              <input
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                required
              />
            </div>

            <div className="edit-event-field">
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

          <div className="edit-event-field">
            <label>Image URL</label>
            <input
              type="url"
              name="image"
              value={form.image}
              onChange={handleChange}
              placeholder="https://example.com/image.jpg"
            />
          </div>

          <div className="edit-event-field">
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

          <div className="edit-event-field">
            <label>Registration Fees (₹)</label>
            <input
              type="number"
              name="Fees"
              value={form.Fees}
              onChange={handleChange}
              min="0"
              placeholder="Enter fees (0 for free)"
            />
            <small>Enter 0 if the event is free.</small>
          </div>

          {error && (
            <div className="edit-event-error">
              {error}
            </div>
          )}

          {/* Buttons */}
          <div className="edit-event-actions">
            <Link to="/admin/Events" className="edit-event-cancel">
              Cancel
            </Link>

            <button
              type="submit"
              className="edit-event-submit"
              disabled={saving}
            >
              {saving ? "Updating..." : "Save Changes →"}
            </button>
          </div>

        </form>
      </div>
      <style>{`
    
.edit-event-page {
  min-height: 100vh;
  background: #f5f7fc;
  padding: 30px 5%;
  color: #1e293b;
  font-family: Arial, sans-serif;
}

/* Topbar */
.edit-event-topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 35px;
}

.edit-event-back {
  color: #4f46e5;
  text-decoration: none;
  font-weight: 600;
}

.edit-event-back:hover {
  color: #3730a3;
}

.edit-event-admin-label {
  color: #64748b;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 1px;
}

/* Heading */
.edit-event-heading {
  max-width: 750px;
  margin: 0 auto 25px;
}

.edit-event-subtitle {
  color: #6366f1;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 1.5px;
  margin-bottom: 8px;
}

.edit-event-heading h1 {
  font-size: 32px;
  color: #172554;
  margin: 0;
}

.edit-event-heading > p:last-child {
  color: #64748b;
  margin-top: 8px;
}

/* Form Card */
.edit-event-card {
  max-width: 750px;
  margin: 0 auto;
  background: white;
  padding: 30px;
  border-radius: 15px;
  box-shadow: 0 4px 20px rgba(15, 23, 42, 0.05);
}

.edit-event-card-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 22px;
  margin-bottom: 25px;
  border-bottom: 1px solid #e2e8f0;
}

.edit-event-card-heading h2 {
  margin: 0;
  font-size: 20px;
  color: #1e293b;
}

.edit-event-card-heading p {
  color: #94a3b8;
  font-size: 13px;
  margin: 7px 0 0;
}

.edit-event-icon {
  width: 45px;
  height: 45px;
  display: grid;
  place-items: center;
  background: #eef2ff;
  color: #4f46e5;
  border-radius: 12px;
  font-size: 24px;
}

/* Form */
.edit-event-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.edit-event-field {
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.edit-event-field label {
  color: #334155;
  font-size: 13px;
  font-weight: 700;
}

.edit-event-field label span {
  color: #dc2626;
}

.edit-event-field input,
.edit-event-field textarea,
.edit-event-field select {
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

.edit-event-field input,
.edit-event-field select {
  min-height: 44px;
}

.edit-event-field textarea {
  resize: vertical;
  min-height: 100px;
}

.edit-event-field input:focus,
.edit-event-field textarea:focus,
.edit-event-field select:focus {
  border-color: #6366f1;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.12);
}

.edit-event-field input::placeholder,
.edit-event-field textarea::placeholder {
  color: #a0aabd;
}

.edit-event-field small {
  color: #94a3b8;
  font-size: 12px;
}

/* Two-column fields */
.edit-event-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
}

/* Error */
.edit-event-error {
  padding: 12px 15px;
  background: #fee2e2;
  color: #b91c1c;
  border-radius: 8px;
  font-size: 13px;
}

/* Buttons */
.edit-event-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 20px;
  margin-top: 5px;
  border-top: 1px solid #e2e8f0;
}

.edit-event-cancel {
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

.edit-event-cancel:hover {
  background: #f8fafc;
}

.edit-event-submit {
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

.edit-event-submit:hover {
  background: #4338ca;
}

.edit-event-submit:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Responsive */
@media (max-width: 600px) {
  .edit-event-page {
    padding: 20px 4%;
  }

  .edit-event-heading h1 {
    font-size: 26px;
  }

  .edit-event-card {
    padding: 20px 16px;
  }

  .edit-event-grid {
    grid-template-columns: 1fr;
  }

  .edit-event-actions {
    flex-direction: column-reverse;
  }

  .edit-event-submit,
  .edit-event-cancel {
    justify-content: center;
    width: 100%;
    box-sizing: border-box;
  }
}

  `}</style>
    </div>
  );
};
