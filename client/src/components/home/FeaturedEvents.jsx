import React from "react";
import EventCard from "./EventCard";

const FeaturedEvents = ({
  featuredEvents,
  formatDate,
  handleRegister,
}) => {
  if (featuredEvents.length === 0) return null;

  return (
    <section className="section container">
      <div className="section-header">
        <div>
          <div className="section-label">HANDPICKED FOR YOU</div>
          <h2>Featured Events</h2>
          <p>Discover upcoming campus experiences.</p>
        </div>
      </div>

      <div className="event-grid">
        {featuredEvents.map((event) => (
          <EventCard
            key={event._id}
            event={event}
            formatDate={formatDate}
            handleRegister={handleRegister}
          />
        ))}
      </div>
    </section>
  );
};

export default FeaturedEvents;