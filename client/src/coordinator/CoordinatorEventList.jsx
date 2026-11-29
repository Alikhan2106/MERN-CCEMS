
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API } from "../admin/adminApi";

const CoordinatorEventList = () => {
  const [events, setEvents] = useState([]);
  const [club, setClub] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState("");

  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/events/coordinator/my-events");

      setEvents(response.data.events || []);
      setClub(response.data.club || null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your club events."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const handleDelete = async (eventId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this event?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(eventId);

      await API.delete(
        `/events/coordinator/delete/${eventId}`
      );

      setEvents((previous) =>
        previous.filter((event) => event._id !== eventId)
      );

      alert("Event deleted successfully!");
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to delete event."
      );
    } finally {
      setDeletingId("");
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(Number(date)).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="coordinator-events-page">
      <div className="coordinator-events-header">
        <div>
          <span>EVENT MANAGEMENT</span>
          <h1>Manage Events</h1>
          <p>
            {club?.title
              ? `Manage events for ${club.title}.`
              : "View and manage your club events."}
          </p>
        </div>

        <Link
          to="/coordinator/events/add"
          className="coordinator-add-event-btn"
        >
          + Add New Event
        </Link>
      </div>

      <div className="coordinator-events-summary">
        <div>
          <span>Total Events</span>
          <strong>{events.length}</strong>
        </div>

        <div>
          <span>Assigned Club</span>
          <strong>{club?.title || "Not assigned"}</strong>
        </div>
      </div>

      <section className="coordinator-events-table-card">
        <div className="coordinator-events-table-heading">
          <div>
            <h2>All Club Events</h2>
            <p>Events managed by your coordinator account.</p>
          </div>

          <button
            className="coordinator-refresh-btn"
            onClick={fetchEvents}
            disabled={loading}
          >
            ↻ Refresh
          </button>
        </div>

        {error && (
          <div className="coordinator-list-error">{error}</div>
        )}

        {loading ? (
          <div className="coordinator-list-empty">
            Loading events...
          </div>
        ) : events.length === 0 ? (
          <div className="coordinator-list-empty">
            <h3>No Events Found</h3>
            <p>You have not created any events for your club yet.</p>
            <Link to="/coordinator/events/add">
              Create Your First Event
            </Link>
          </div>
        ) : (
          <div className="coordinator-table-wrapper">
            <table className="coordinator-events-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Venue</th>
                  <th>Fees</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {events.map((event) => (
                  <tr key={event._id}>
                    <td>
                      <div className="coordinator-event-cell">
                        {event.image ? (
                          <img src={event.image} alt={event.title} />
                        ) : (
                          <div className="coordinator-event-placeholder">
                            E
                          </div>
                        )}

                        <strong>{event.title}</strong>
                      </div>
                    </td>

                    <td>
                      <span className="coordinator-category">
                        {event.category || "General"}
                      </span>
                    </td>

                    <td>{formatDate(event.date)}</td>
                    <td>{event.venue || "Not specified"}</td>
                    <td>
                      {Number(event.Fees) === 0
                        ? "Free"
                        : `₹${event.Fees}`}
                    </td>

                    <td>
                      <div className="coordinator-event-actions">
                        <Link
                          to={`/coordinator/events/edit/${event._id}`}
                          className="coordinator-edit-btn"
                        >
                          Edit
                        </Link>

                        <button
                          className="coordinator-delete-btn"
                          onClick={() => handleDelete(event._id)}
                          disabled={deletingId === event._id}
                        >
                          {deletingId === event._id
                            ? "Deleting..."
                            : "Delete"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <style>{`
        .coordinator-events-page {
          width: 100%;
          color: #172033;
        }

        .coordinator-events-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-bottom: 25px;
        }

        .coordinator-events-header > div > span {
          color: #2563eb;
          font-size: 11px;
          letter-spacing: 1.5px;
          font-weight: 800;
        }

        .coordinator-events-header h1 {
          margin: 7px 0;
          font-size: 27px;
        }

        .coordinator-events-header p {
          color: #8790a0;
          margin: 0;
          font-size: 13px;
        }

        .coordinator-add-event-btn {
          background: #2563eb;
          color: white;
          padding: 12px 17px;
          text-decoration: none;
          border-radius: 8px;
          font-weight: 700;
          font-size: 13px;
          white-space: nowrap;
        }

        .coordinator-events-summary {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 15px;
          margin-bottom: 22px;
        }

        .coordinator-events-summary > div {
          background: white;
          border: 1px solid #e9edf4;
          padding: 18px 20px;
          border-radius: 11px;
        }

        .coordinator-events-summary span,
        .coordinator-events-summary strong {
          display: block;
        }

        .coordinator-events-summary span {
          color: #8790a0;
          font-size: 12px;
          margin-bottom: 8px;
        }

        .coordinator-events-summary strong {
          font-size: 20px;
          overflow-wrap: anywhere;
        }

        .coordinator-events-table-card {
          background: white;
          border: 1px solid #e9edf4;
          border-radius: 13px;
          padding: 21px;
        }

        .coordinator-events-table-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 20px;
        }

        .coordinator-events-table-heading h2 {
          font-size: 17px;
          margin: 0;
        }

        .coordinator-events-table-heading p {
          color: #8790a0;
          font-size: 12px;
          margin: 6px 0 0;
        }

        .coordinator-refresh-btn {
          border: 1px solid #dce2eb;
          color: #475569;
          background: white;
          padding: 9px 13px;
          border-radius: 7px;
          cursor: pointer;
        }

        .coordinator-table-wrapper {
          width: 100%;
          overflow-x: auto;
        }

        .coordinator-events-table {
          width: 100%;
          border-collapse: collapse;
          min-width: 780px;
          text-align: left;
        }

        .coordinator-events-table th {
          background: #f7f9fc;
          color: #7b8495;
          padding: 13px 12px;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: .5px;
        }

        .coordinator-events-table td {
          padding: 14px 12px;
          border-bottom: 1px solid #edf0f5;
          font-size: 12px;
          color: #475569;
        }

        .coordinator-event-cell {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 150px;
        }

        .coordinator-event-cell img,
        .coordinator-event-placeholder {
          width: 42px;
          height: 38px;
          border-radius: 7px;
          object-fit: cover;
          flex-shrink: 0;
        }

        .coordinator-event-placeholder {
          display: grid;
          place-items: center;
          background: #edf3ff;
          color: #2563eb;
          font-weight: 800;
        }

        .coordinator-event-cell strong {
          color: #172033;
          font-size: 12px;
        }

        .coordinator-category {
          background: #edf3ff;
          color: #2563eb;
          padding: 5px 9px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 700;
        }

        .coordinator-event-actions {
          display: flex;
          align-items: center;
          gap: 7px;
        }

        .coordinator-edit-btn,
        .coordinator-delete-btn {
          border: 0;
          border-radius: 6px;
          padding: 7px 10px;
          text-decoration: none;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }

        .coordinator-edit-btn {
          color: #2563eb;
          background: #edf3ff;
        }

        .coordinator-delete-btn {
          color: #d33d3d;
          background: #fff0f0;
        }

        .coordinator-delete-btn:disabled {
          opacity: .5;
          cursor: not-allowed;
        }

        .coordinator-list-empty {
          text-align: center;
          padding: 45px 15px;
          color: #8790a0;
          font-size: 13px;
        }

        .coordinator-list-empty h3 {
          color: #172033;
        }

        .coordinator-list-empty a {
          display: inline-block;
          margin-top: 10px;
          color: #2563eb;
          text-decoration: none;
          font-weight: 700;
        }

        .coordinator-list-error {
          background: #fff0f0;
          color: #c53030;
          padding: 12px;
          border-radius: 8px;
          margin-bottom: 15px;
          font-size: 13px;
        }

        @media (max-width: 650px) {
          .coordinator-events-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .coordinator-events-summary {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default CoordinatorEventList;
