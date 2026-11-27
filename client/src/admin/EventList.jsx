import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API } from "./adminApi";

export const EventList = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const fetchEvents = async () => {
    try {
      setLoading(true);

      const response = await API.get("/events");

      const data = response.data;

      const eventList = Array.isArray(data)
        ? data
        : data.events || data.data || [];

      setEvents(eventList);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load events.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this event?"
    );

    if (!confirmDelete) return;

    try {
      await API.delete(`/events/delete/${id}`);

      setEvents((previous) =>
        previous.filter((event) => event._id !== id)
      );
    } catch (err) {
      alert(err.response?.data?.message || "Unable to delete event.");
    }
  };

  if (loading) return <h2>Loading events...</h2>;


  return (
    <div className="manage-events-page">
      {/* Top Navigation */}
      <div className="events-topbar">
        <Link to="/admin/dashboard" className="back-link">
          ← Back to Dashboard
        </Link>
        <span className="admin-label">ADMIN PANEL</span>
      </div>

      {/* Page Heading */}
      <div className="events-heading">
        <div>
          <p className="events-subtitle">EVENT MANAGEMENT</p>
          <h1>Manage Events</h1>
          <p className="events-description">
            Create, organize and manage all college events.
          </p>
        </div>

        <Link to="/admin/Events/add" className="add-event-btn">
          + Add New Event
        </Link>
      </div>

      {/* Error */}
      {error && <div className="events-error">{error}</div>}

      {/* Event Statistics */}
      <div className="event-stats">
        <div className="event-stat-card">
          <div className="stat-icon purple">📅</div>
          <div>
            <p>Total Events</p>
            <h2>{events.length}</h2>
          </div>
        </div>

        <div className="event-stat-card">
          <div className="stat-icon green">✓</div>
          <div>
            <p>Upcoming Events</p>
            <h2>
              {
                events.filter(
                  (event) => new Date(event.date).getTime() >= Date.now()
                ).length
              }
            </h2>
          </div>
        </div>

        <div className="event-stat-card">
          <div className="stat-icon orange">₹</div>
          <div>
            <p>Free Events</p>
            <h2>
              {events.filter((event) => Number(event.Fees || 0) === 0).length}
            </h2>
          </div>
        </div>
      </div>

      {/* Events Table */}
      <div className="events-table-card">
        <div className="table-heading">
          <div>
            <h2>All Events</h2>
            <p>Manage your college event listings</p>
          </div>
          <span className="event-count">{events.length} Events</span>
        </div>

        {events.length === 0 ? (
          <div className="events-empty">
            <div className="empty-icon">📅</div>
            <h3>No events found</h3>
            <p>Start by creating your first college event.</p>
            <Link to="/admin/Events/add" className="add-event-btn">
              + Create Event
            </Link>
          </div>
        ) : (
          <div className="events-table-wrapper">
            <table className="events-table">
              <thead>
                <tr>
                  <th>EVENT DETAILS</th>
                  <th>CATEGORY</th>
                  <th>DATE</th>
                  <th>VENUE</th>
                  <th>FEES</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {events.map((event) => {
                  const isUpcoming =
                    new Date(event.date).getTime() >= Date.now();

                  return (
                    <tr key={event._id}>
                      <td>
                        <div className="event-title-cell">
                          <div className="event-avatar">
                            {event.title?.charAt(0).toUpperCase() || "E"}
                          </div>
                          <div>
                            <strong>{event.title}</strong>
                            <small>College Event</small>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="category-badge">
                          {event.category || "Other"}
                        </span>
                      </td>

                      <td>
                        <span className="event-date">
                          {event.date
                            ? new Date(event.date).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })
                            : "Not specified"}
                        </span>
                      </td>

                      <td>{event.venue || "Not specified"}</td>

                      <td>
                        <strong className="event-fees">
                          {Number(event.Fees || 0) === 0
                            ? "Free"
                            : `₹${event.Fees}`}
                        </strong>
                      </td>

                      <td>
                        <span
                          className={`event-status ${isUpcoming ? "upcoming" : "completed"
                            }`}
                        >
                          {isUpcoming ? "Upcoming" : "Completed"}
                        </span>
                      </td>

                      <td>
                        <div className="event-actions">
                          <button
                            className="edit-event-btn"
                            onClick={() =>
                              navigate(`/admin/Events/edit/${event._id}`)
                            }
                          >
                            Edit
                          </button>

                          <button
                            className="delete-event-btn"
                            onClick={() => handleDelete(event._id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>



      <style>{`
    
.manage-events-page {
  min-height: 100vh;
  background: #f5f7fc;
  padding: 30px 5%;
  color: #1e293b;
  font-family: Arial, sans-serif;
}

.events-topbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 35px;
}

.back-link {
  color: #4f46e5;
  text-decoration: none;
  font-weight: 600;
}

.admin-label {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 1px;
  color: #64748b;
}

.events-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 28px;
}

.events-subtitle {
  color: #6366f1;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 1.5px;
  margin-bottom: 8px;
}

.events-heading h1 {
  font-size: 32px;
  margin: 0;
  color: #172554;
}

.events-description {
  color: #64748b;
  margin-top: 8px;
}

.add-event-btn {
  background: #4f46e5;
  color: white;
  padding: 12px 20px;
  border-radius: 9px;
  text-decoration: none;
  font-weight: 600;
  display: inline-block;
  border: none;
}

.add-event-btn:hover {
  background: #4338ca;
}

.event-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-bottom: 28px;
}

.event-stat-card {
  background: white;
  padding: 22px;
  border-radius: 13px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 3px 15px rgba(15, 23, 42, 0.04);
}

.stat-icon {
  width: 48px;
  height: 48px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  font-size: 22px;
  font-weight: 700;
}

.stat-icon.purple {
  background: #ede9fe;
  color: #6d28d9;
}

.stat-icon.green {
  background: #dcfce7;
  color: #15803d;
}

.stat-icon.orange {
  background: #ffedd5;
  color: #c2410c;
}

.event-stat-card p {
  color: #64748b;
  font-size: 13px;
  margin: 0 0 6px;
}

.event-stat-card h2 {
  margin: 0;
  font-size: 25px;
  color: #172554;
}

.events-table-card {
  background: white;
  border-radius: 14px;
  padding: 24px;
  box-shadow: 0 3px 15px rgba(15, 23, 42, 0.04);
}

.table-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 22px;
}

.table-heading h2 {
  margin: 0;
  font-size: 20px;
}

.table-heading p {
  margin: 6px 0 0;
  color: #94a3b8;
  font-size: 13px;
}

.event-count {
  background: #eef2ff;
  color: #4f46e5;
  padding: 7px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 700;
}

.events-table-wrapper {
  width: 100%;
  overflow-x: auto;
}

.events-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 900px;
  text-align: left;
}

.events-table th {
  padding: 15px 12px;
  color: #64748b;
  font-size: 11px;
  letter-spacing: 0.7px;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
}

.events-table td {
  padding: 17px 12px;
  border-bottom: 1px solid #f1f5f9;
  font-size: 13px;
  color: #475569;
}

.events-table tbody tr:hover {
  background: #fafbff;
}

.event-title-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.event-avatar {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: #eef2ff;
  color: #4f46e5;
  display: grid;
  place-items: center;
  font-weight: 700;
  font-size: 16px;
}

.event-title-cell strong {
  color: #1e293b;
  display: block;
}

.event-title-cell small {
  display: block;
  margin-top: 4px;
  color: #94a3b8;
}

.category-badge {
  background: #f1f5f9;
  color: #475569;
  padding: 6px 10px;
  border-radius: 6px;
  font-size: 12px;
}

.event-date {
  white-space: nowrap;
}

.event-fees {
  color: #334155;
}

.event-status {
  padding: 6px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 700;
}

.event-status.upcoming {
  background: #dcfce7;
  color: #15803d;
}

.event-status.completed {
  background: #f1f5f9;
  color: #64748b;
}

.event-actions {
  display: flex;
  gap: 7px;
}

.edit-event-btn,
.delete-event-btn {
  border: none;
  padding: 8px 12px;
  border-radius: 7px;
  font-weight: 600;
  cursor: pointer;
  font-size: 12px;
}

.edit-event-btn {
  background: #eef2ff;
  color: #4f46e5;
}

.delete-event-btn {
  background: #fee2e2;
  color: #dc2626;
}

.edit-event-btn:hover {
  background: #e0e7ff;
}

.delete-event-btn:hover {
  background: #fecaca;
}

.events-error {
  background: #fee2e2;
  color: #b91c1c;
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 20px;
}

.events-empty {
  text-align: center;
  padding: 55px 20px;
}

.empty-icon {
  font-size: 42px;
  margin-bottom: 12px;
}

.events-empty h3 {
  margin: 0 0 8px;
}

.events-empty p {
  color: #64748b;
  margin-bottom: 22px;
}

@media (max-width: 768px) {
  .manage-events-page {
    padding: 20px 4%;
  }

  .events-heading {
    align-items: flex-start;
    flex-direction: column;
  }

  .events-heading h1 {
    font-size: 26px;
  }

  .event-stats {
    grid-template-columns: 1fr;
  }

  .events-table-card {
    padding: 16px;
  }
}
    
    `}

      </style>
    </div>
  );
};

