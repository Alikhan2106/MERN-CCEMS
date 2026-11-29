
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const emptyForm = {
  title: "",
  description: "",
  date: "",
  category: "",
  image: "",
  venue: "",
  Fees: 0,
};

const CoordinatorEventForm = ({
  initialValues,
  onSubmit,
  submitting,
  heading,
  buttonText,
}) => {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialValues) {
      setForm({
        title: initialValues.title || "",
        description: initialValues.description || "",
        date: initialValues.date
          ? new Date(Number(initialValues.date)).getFullYear() +
            "-" +
            String(new Date(Number(initialValues.date)).getMonth() + 1).padStart(2, "0") +
            "-" +
            String(new Date(Number(initialValues.date)).getDate()).padStart(2, "0")
          : "",
        category: initialValues.category || "",
        image: initialValues.image || "",
        venue: initialValues.venue || "",
        Fees: initialValues.Fees ?? 0,
      });
    }
  }, [initialValues]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.title.trim() || !form.date || !form.venue.trim()) {
      setError("Please fill in the event title, date, and venue.");
      return;
    }

    const eventDate = new Date(`${form.date}T00:00:00`).getTime();

    if (Number.isNaN(eventDate)) {
      setError("Please enter a valid event date.");
      return;
    }

    const eventData = {
      ...form,
      title: form.title.trim(),
      venue: form.venue.trim(),
      date: eventDate,
      Fees: Number(form.Fees) || 0,
    };

    try {
      await onSubmit(eventData);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save event. Please try again."
      );
    }
  };

  return (
    <div className="coordinator-event-form-page">
      <div className="coordinator-form-heading">
        <div>
          <span>EVENT MANAGEMENT</span>
          <h1>{heading}</h1>
          <p>Enter the details of your club event below.</p>
        </div>

        <Link to="/coordinator/events" className="coordinator-back-btn">
          ← Back to Events
        </Link>
      </div>

      <form className="coordinator-event-form" onSubmit={handleSubmit}>
        {error && <div className="coordinator-form-error">{error}</div>}

        <div className="coordinator-form-section">
          <h2>Basic Information</h2>
          <p>Provide the main details of your event.</p>

          <div className="coordinator-form-grid">
            <label className="coordinator-field full">
              Event Title *
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Enter event title"
                required
              />
            </label>

            <label className="coordinator-field full">
              Description
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe your event"
                rows="4"
              />
            </label>

            <label className="coordinator-field">
              Event Date *
              <input
                type="date"
                name="date"
                value={form.date}
                onChange={handleChange}
                required
              />
            </label>

            <label className="coordinator-field">
              Category
              <input
                name="category"
                value={form.category}
                onChange={handleChange}
                placeholder="e.g. Technical, Cultural"
              />
            </label>

            <label className="coordinator-field">
              Venue *
              <input
                name="venue"
                value={form.venue}
                onChange={handleChange}
                placeholder="Enter event venue"
                required
              />
            </label>

            <label className="coordinator-field">
              Fees (₹)
              <input
                type="number"
                name="Fees"
                min="0"
                value={form.Fees}
                onChange={handleChange}
              />
            </label>

            <label className="coordinator-field full">
              Event Image URL
              <input
                type="url"
                name="image"
                value={form.image}
                onChange={handleChange}
                placeholder="https://example.com/image.jpg"
              />
            </label>
          </div>
        </div>

        {form.image && (
          <div className="coordinator-image-preview">
            <p>Image Preview</p>
            <img
              src={form.image}
              alt="Event preview"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>
        )}

        <div className="coordinator-form-actions">
          <Link to="/coordinator/events" className="coordinator-cancel-btn">
            Cancel
          </Link>

          <button type="submit" disabled={submitting}>
            {submitting ? "Saving..." : buttonText}
          </button>
        </div>
      </form>

      <style>{`
        .coordinator-event-form-page {
          width: 100%;
          color: #172033;
        }

        .coordinator-form-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-bottom: 24px;
        }

        .coordinator-form-heading span {
          color: #2563eb;
          font-size: 11px;
          letter-spacing: 1.5px;
          font-weight: 800;
        }

        .coordinator-form-heading h1 {
          margin: 7px 0;
          font-size: 26px;
        }

        .coordinator-form-heading p {
          color: #8790a0;
          margin: 0;
          font-size: 13px;
        }

        .coordinator-back-btn,
        .coordinator-cancel-btn {
          color: #475569;
          background: white;
          border: 1px solid #e2e8f0;
          padding: 11px 15px;
          border-radius: 8px;
          text-decoration: none;
          font-size: 13px;
          font-weight: 700;
          white-space: nowrap;
        }

        .coordinator-event-form {
          background: white;
          border: 1px solid #e9edf4;
          border-radius: 13px;
          padding: 26px;
        }

        .coordinator-form-section h2 {
          font-size: 17px;
          margin: 0 0 5px;
        }

        .coordinator-form-section > p {
          color: #8790a0;
          font-size: 12px;
          margin: 0 0 22px;
        }

        .coordinator-form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 19px;
        }

        .coordinator-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
          color: #344054;
          font-size: 13px;
          font-weight: 700;
        }

        .coordinator-field.full {
          grid-column: 1 / -1;
        }

        .coordinator-field input,
        .coordinator-field textarea {
          width: 100%;
          box-sizing: border-box;
          border: 1px solid #dce2eb;
          border-radius: 8px;
          padding: 12px 13px;
          outline: none;
          font: inherit;
          font-weight: 400;
          color: #172033;
          background: white;
        }

        .coordinator-field input:focus,
        .coordinator-field textarea:focus {
          border-color: #2563eb;
          box-shadow: 0 0 0 3px #2563eb18;
        }

        .coordinator-field textarea {
          resize: vertical;
        }

        .coordinator-image-preview {
          margin-top: 20px;
        }

        .coordinator-image-preview p {
          font-size: 13px;
          font-weight: 700;
        }

        .coordinator-image-preview img {
          max-width: 240px;
          max-height: 150px;
          object-fit: cover;
          border-radius: 9px;
        }

        .coordinator-form-actions {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          margin-top: 27px;
          padding-top: 20px;
          border-top: 1px solid #edf0f5;
        }

        .coordinator-form-actions button {
          background: #2563eb;
          border: 0;
          color: white;
          padding: 11px 20px;
          border-radius: 8px;
          font-weight: 700;
          cursor: pointer;
        }

        .coordinator-form-actions button:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .coordinator-form-error {
          background: #fff0f0;
          color: #c53030;
          padding: 12px;
          border-radius: 8px;
          font-size: 13px;
          margin-bottom: 18px;
        }

        @media (max-width: 650px) {
          .coordinator-form-heading {
            flex-direction: column;
            align-items: flex-start;
          }

          .coordinator-form-grid {
            grid-template-columns: 1fr;
          }

          .coordinator-field.full {
            grid-column: auto;
          }

          .coordinator-event-form {
            padding: 18px;
          }
        }
      `}</style>
    </div>
  );
};

export default CoordinatorEventForm;
