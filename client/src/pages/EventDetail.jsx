
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const EventDetails = () => {
  const { id } = useParams();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/events`);

        if (!response.ok) {
          throw new Error("Unable to fetch events");
        }

        const events = await response.json();

        const selectedEvent = events.find(
          (item) => item._id === id
        );

        if (!selectedEvent) {
          throw new Error("Event not found");
        }

        setEvent(selectedEvent);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  const formatDate = (date) => {
    if (!date) return "Date TBA";

    const parsedDate = new Date(Number(date));

    if (Number.isNaN(parsedDate.getTime())) {
      return "Invalid Date";
    }

    return parsedDate.toLocaleString("en-IN", {
      dateStyle: "long",
      timeStyle: "short",
    });
  };

  if (loading) {
    return <div className="details-message">Loading event...</div>;
  }

  if (error) {
    return (
      <div className="details-message">
        <h2>{error}</h2>
        <Link to="/">Back to Home</Link>
      </div>
    );
  }

  return (
    <div className="event-details-page">
      <style>{`
        .event-details-page {
          min-height: 100vh;
          padding: 50px 20px;
          background: #080f1d;
          color: #f8fafc;
          font-family: Arial, sans-serif;
        }

        .details-container {
          max-width: 950px;
          margin: auto;
        }

        .back-link {
          display: inline-block;
          margin-bottom: 25px;
          color: #60a5fa;
          text-decoration: none;
        }

        .details-card {
          overflow: hidden;
          background: #101b2d;
          border: 1px solid #263750;
          border-radius: 18px;
        }

        .details-image {
          width: 100%;
          height: 380px;
          object-fit: cover;
          background: #172e50;
        }

        .details-content {
          padding: 30px;
        }

        .details-category {
          display: inline-block;
          padding: 7px 14px;
          border-radius: 20px;
          background: #1e40af;
          color: white;
          font-size: 12px;
        }

        .details-content h1 {
          margin: 18px 0;
          font-size: clamp(28px, 5vw, 42px);
        }

        .details-description {
          color: #a8b4c7;
          line-height: 1.8;
          margin-bottom: 25px;
          white-space: pre-wrap;
        }

        .details-info {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 15px;
        }

        .info-box {
          padding: 18px;
          background: #17263c;
          border-radius: 12px;
        }

        .info-box span {
          display: block;
          margin-bottom: 8px;
          color: #94a3b8;
          font-size: 13px;
        }

        .info-box strong {
          overflow-wrap: anywhere;
        }

        .details-message {
          min-height: 100vh;
          display: grid;
          place-content: center;
          gap: 15px;
          text-align: center;
          background: #080f1d;
          color: white;
        }

        .details-message a {
          color: #60a5fa;
        }

        @media(max-width: 600px) {
          .details-image {
            height: 230px;
          }

          .details-content {
            padding: 20px;
          }

          .details-info {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="details-container">
        <Link to="/" className="back-link">
          ← Back to Home
        </Link>

        <div className="details-card">
          {event.image ? (
            <img
              src={event.image}
              alt={event.title}
              className="details-image"
            />
          ) : (
            <div
              className="details-image"
              style={{ display: "grid", placeItems: "center" }}
            >
              ✦
            </div>
          )}

          <div className="details-content">
            <span className="details-category">
              {event.category || "Other"}
            </span>

            <h1>{event.title}</h1>

            <p className="details-description">
              {event.description || "No description available."}
            </p>

            <div className="details-info">
              <div className="info-box">
                <span>Event Date</span>
                <strong>{formatDate(event.date)}</strong>
              </div>

              <div className="info-box">
                <span>Venue</span>
                <strong>{event.venue || "Venue TBA"}</strong>
              </div>

              <div className="info-box">
                <span>Registration Fee</span>
                <strong>
                  {Number(event.Fees) === 0
                    ? "Free"
                    : event.Fees != null
                    ? `₹${event.Fees}`
                    : "Fee TBA"}
                </strong>
              </div>

              <div className="info-box">
                <span>Category</span>
                <strong>{event.category || "Other"}</strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventDetails;
