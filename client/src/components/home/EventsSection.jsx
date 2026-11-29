import React from "react";
import EventCard from "./EventCard";

const categories = [
  "All",
  "Technical",
  "Cultural",
  "Sports",
  "Workshop",
  "Seminar",
  "Other",
];

const EventsSection = ({
  search,
  setSearch,
  activeCategory,
  setActiveCategory,
  loading,
  error,
  filteredEvents,
  formatDate,
  handleRegister,
  handleRetry,
}) => {
  return (
    <section className="section container" id="events">
      <div className="section-header">
        <div>
          <div className="section-label">
            DISCOVER YOUR NEXT EXPERIENCE
          </div>

          <h2>Explore Events</h2>

          <p>Find events that match your interests.</p>
        </div>

        <a href="#events" className="view-all">
          Explore all events →
        </a>
      </div>

      <div className="search-box">
        <span>⌕</span>

        <input
          type="text"
          placeholder="Search events by title, category or venue..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="category-list">
        {categories.map((category) => (
          <button
            key={category}
            className={`category-btn ${
              activeCategory === category ? "active" : ""
            }`}
            onClick={() => setActiveCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="empty-state">
          <h3>Loading Events...</h3>
          <p>Please wait while we fetch campus events.</p>
        </div>
      ) : error ? (
        <div className="empty-state">
          <h3>Something went wrong</h3>
          <p>{error}</p>

          <button className="primary-btn" onClick={handleRetry}>
            Try Again
          </button>
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="empty-state">
          <h3>No Upcoming Events Found</h3>
          <p>Try another search or category.</p>
        </div>
      ) : (
        <div className="event-grid">
          {filteredEvents.map((event) => (
            <EventCard
              key={event._id}
              event={event}
              formatDate={formatDate}
              handleRegister={handleRegister}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default EventsSection;