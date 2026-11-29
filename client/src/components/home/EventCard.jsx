import React, { useState } from "react";

const EventCard = ({ event, formatDate, handleRegister }) => {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="event-card">
      <div className="event-image">
        {event.image && !imageError ? (
          <img
            src={event.image}
            alt={event.title}
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="image-placeholder">✦</div>
        )}

        <span className="event-badge">
          {event.category || "Other"}
        </span>
      </div>

      <div className="event-body">
        <div className="event-date">
          ◷ {formatDate(event.date)}
        </div>

        <h3>{event.title || "Untitled Event"}</h3>

        <p className="event-description">
          {event.description ||
            "Join us and be part of this exciting event."}
        </p>

        <div className="event-info">
          <span>📍 {event.venue || "Venue TBA"}</span>

          <span>
            {event.Fees === 0
              ? "Free"
              : event.Fees != null
                ? `₹${event.Fees}`
                : "Fee TBA"}
          </span>
        </div>

        <button
          className="register-btn"
          onClick={() => handleRegister(event)}
        >
          Register Now →
        </button>
      </div>
    </div>
  );
};

export default EventCard;