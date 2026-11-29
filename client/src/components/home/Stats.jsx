import React from "react";

const Stats = ({ events, upcomingEvents }) => {
  const categoryCount = new Set(
    events.map((event) => event.category).filter(Boolean)
  ).size;

  return (
    <section className="container stats">
      <div className="stat-card">
        <h2>{events.length}+</h2>
        <p>Total Events</p>
      </div>

      <div className="stat-card">
        <h2>{upcomingEvents.length}+</h2>
        <p>Upcoming Events</p>
      </div>

      <div className="stat-card">
        <h2>{categoryCount}</h2>
        <p>Event Categories</p>
      </div>
    </section>
  );
};

export default Stats;