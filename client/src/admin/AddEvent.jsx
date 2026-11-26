import { useState } from "react";
import { Link, useNavigate } from "react-router";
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
      <div className="add-event-container">
        <Link to="/admin/dashboard">← Back to Dashboard</Link>

        <h1>Add New Event</h1>
        <p>Enter the details of your college event.</p>

        <form onSubmit={handleSubmit}>
          <label>Event Title</label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="Enter event title"
            required
          />

          <label>Description</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Describe your event"
          />

          <label>Event Date</label>
          <input
            type="date"
            name="date"
            value={form.date}
            onChange={handleChange}
            required
          />

          <label>Category</label>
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

          <label>Image URL</label>
          <input
            name="image"
            value={form.image}
            onChange={handleChange}
            placeholder="https://example.com/event-image.jpg"
          />

          <label>Venue</label>
          <input
            name="venue"
            value={form.venue}
            onChange={handleChange}
            placeholder="Enter event venue"
            required
          />

          <label>Fees (₹)</label>
          <input
            type="number"
            name="Fees"
            value={form.Fees}
            onChange={handleChange}
            placeholder="Enter event fees"
            min="0"
          />

          {error && <p className="add-event-error">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Saving Event..." : "Create Event"}
          </button>
        </form>
      </div>

      <style>{`
        .add-event-page {
          min-height: 100vh;
          background: #f1f5f9;
          padding: 35px 15px;
          font-family: Arial, sans-serif;
        }

        .add-event-container {
          max-width: 650px;
          margin: auto;
          background: white;
          padding: 30px;
          border-radius: 14px;
        }

        .add-event-container > a {
          color: #2563eb;
          text-decoration: none;
        }

        .add-event-container h1 { margin-bottom: 8px; }
        .add-event-container > p { color: #64748b; }

        .add-event-container form {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-top: 25px;
        }

        .add-event-container label {
          font-weight: 600;
          margin-top: 8px;
        }

        .add-event-container input,
        .add-event-container textarea,
        .add-event-container select {
          width: 100%;
          padding: 12px;
          border: 1px solid #cbd5e1;
          border-radius: 7px;
          font: inherit;
        }

        .add-event-container textarea {
          min-height: 100px;
          resize: vertical;
        }

        .add-event-container button {
          margin-top: 15px;
          padding: 13px;
          background: #2563eb;
          color: white;
          border: none;
          border-radius: 7px;
          cursor: pointer;
        }

        .add-event-container button:disabled {
          opacity: 0.6;
        }

        .add-event-error { color: #dc2626; }
      `}</style>
    </div>
  );
}