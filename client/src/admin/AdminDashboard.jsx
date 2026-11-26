import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { API } from "./adminApi";

export default function AdminDashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const fetchEvents = async () => {
    try {
      setError("");
      const response = await API.get("/events");
      setEvents(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load events."
      );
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
      alert(err.response?.data?.message || "Failed to delete event.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    navigate("/admin/login");
  };

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <h2>CCEMS Admin</h2>

        <nav>
          <Link to="/admin/dashboard">Dashboard</Link>
          <Link to="/admin/events/add">Add Event</Link>
        </nav>

        <button onClick={handleLogout}>Logout</button>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <h1>Dashboard</h1>
            <p>Manage your college events</p>
          </div>

          <Link className="add-event-button" to="/admin/events/add">
            + Add New Event
          </Link>
        </header>

        <section className="admin-stats">
          <div className="admin-stat-card">
            <span>Total Events</span>
            <h2>{events.length}</h2>
          </div>
        </section>

        <section className="admin-events">
          <h2>All Events</h2>

          {loading && <p>Loading events...</p>}
          {error && <p className="admin-error">{error}</p>}

          {!loading && !error && events.length === 0 && (
            <p>No events found. Add your first event.</p>
          )}

          {!loading && events.map((event) => (
            <div className="admin-event-row" key={event._id}>
              <div>
                <h3>{event.title}</h3>
                <p>{event.category || "Uncategorized"}</p>
                <p>{event.venue}</p>
              </div>

              <div className="admin-event-actions">
                <button
                  className="delete-event-button"
                  onClick={() => handleDelete(event._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </section>
      </main>

      <style>{`
        * { box-sizing: border-box; }

        .admin-layout {
          min-height: 100vh;
          display: flex;
          background: #f1f5f9;
          font-family: Arial, sans-serif;
        }

        .admin-sidebar {
          width: 240px;
          background: #0f172a;
          color: white;
          padding: 25px 18px;
          display: flex;
          flex-direction: column;
          gap: 30px;
        }

        .admin-sidebar h2 {
          font-size: 21px;
        }

        .admin-sidebar nav {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }

        .admin-sidebar a {
          color: #cbd5e1;
          text-decoration: none;
          padding: 10px;
          border-radius: 7px;
        }

        .admin-sidebar a:hover {
          background: #1e293b;
          color: white;
        }

        .admin-sidebar button {
          margin-top: auto;
          padding: 12px;
          background: #dc2626;
          color: white;
          border: none;
          border-radius: 7px;
          cursor: pointer;
        }

        .admin-main {
          flex: 1;
          padding: 35px;
          min-width: 0;
        }

        .admin-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          flex-wrap: wrap;
        }

        .admin-header h1 { margin-bottom: 5px; }
        .admin-header p { color: #64748b; }

        .add-event-button {
          background: #2563eb;
          color: white;
          padding: 12px 18px;
          border-radius: 8px;
          text-decoration: none;
        }

        .admin-stats {
          display: flex;
          gap: 20px;
          margin: 30px 0;
        }

        .admin-stat-card,
        .admin-events {
          background: white;
          padding: 22px;
          border-radius: 12px;
          box-shadow: 0 2px 8px #0f172a0a;
        }

        .admin-stat-card { min-width: 200px; }
        .admin-stat-card span { color: #64748b; }
        .admin-stat-card h2 { font-size: 30px; }

        .admin-events h2 { margin-top: 0; }

        .admin-event-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          padding: 16px 0;
          border-bottom: 1px solid #e2e8f0;
        }

        .admin-event-row h3 { margin: 0 0 7px; }
        .admin-event-row p { color: #64748b; margin: 4px 0; }

        .delete-event-button {
          background: #fee2e2;
          color: #b91c1c;
          border: none;
          padding: 9px 13px;
          border-radius: 7px;
          cursor: pointer;
        }

        .admin-error { color: #dc2626; }

        @media (max-width: 650px) {
          .admin-layout { flex-direction: column; }
          .admin-sidebar { width: 100%; }
          .admin-sidebar button { margin-top: 0; }
          .admin-main { padding: 20px; }
        }
      `}</style>
    </div>
  );
}