
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API } from "../admin/adminApi";
import { useAuth } from "../context/AuthContext";

const CoordinatorDashboard = ({ initialTab = "overview" }) => {
  const { user } = useAuth();

  const [club, setClub] = useState(null);
  const [requests, setRequests] = useState([]);
  const [members, setMembers] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  const fetchDashboardData = async () => {
    setLoading(true);
    setError("");

    const results = await Promise.allSettled([
      API.get("/memberships/coordinator/requests"),
      API.get("/memberships/coordinator/members"),
      API.get("/events/coordinator/my-events"),
    ]);

    let failed = false;

    if (results[0].status === "fulfilled") {
      const data = results[0].value.data;
      setClub(data.club || null);
      setRequests(data.requests || []);
    } else {
      failed = true;
      setRequests([]);
    }

    if (results[1].status === "fulfilled") {
      const data = results[1].value.data;
      setClub((previous) => previous || data.club || null);
      setMembers(data.members || []);
    } else {
      failed = true;
      setMembers([]);
    }

    if (results[2].status === "fulfilled") {
      const data = results[2].value.data;
      setClub((previous) => previous || data.club || null);
      setEvents(data.events || []);
    } else {
      failed = true;
      setEvents([]);
    }

    if (failed) {
      setError(
        "Some dashboard information could not be loaded. Please check the failed API requests."
      );
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleMembershipAction = async (membershipId, action) => {
    try {
      setActionLoading(membershipId + action);

      await API.patch(
        `/memberships/coordinator/${membershipId}/${action}`
      );

      await fetchDashboardData();
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to update membership request."
      );
    } finally {
      setActionLoading("");
    }
  };

  const pendingRequests = requests.filter(
    (request) => request.status === "pending"
  );

  const upcomingEvents = events
    .filter(
      (event) =>
        Number(event.date) >= new Date().setHours(0, 0, 0, 0)
    )
    .sort((a, b) => Number(a.date) - Number(b.date))
    .slice(0, 5);

  const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(Number(date)).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="coordinator-dashboard">
        <div className="coordinator-loading">
          Loading coordinator dashboard...
        </div>
      </div>
    );
  }

  return (
    <div className="coordinator-dashboard">
      <header className="coordinator-page-header">
        <div>
          <p className="coordinator-eyebrow">CLUB MANAGEMENT</p>
          <h1>Coordinator Dashboard</h1>
          <p>Manage your club, events, and membership requests.</p>
        </div>

        <Link to="/coordinator/events/add" className="coordinator-primary-btn">
          + Create Event
        </Link>
      </header>

      {error && <div className="coordinator-error">{error}</div>}

      <section className="coordinator-welcome">
        <div>
          <span>WELCOME BACK</span>
          <h2>{user?.name || "Coordinator"}</h2>
          <p>
            {club?.title
              ? `You are managing the ${club.title} club.`
              : "Your club information will appear here when available."}
          </p>
        </div>

        <div className="coordinator-welcome-icon">C</div>
      </section>

      <section className="coordinator-stats">
        <div className="coordinator-stat-card">
          <span className="stat-icon">◈</span>
          <p>Assigned Club</p>
          <h2>{club?.title || "Not assigned"}</h2>
        </div>

        <div className="coordinator-stat-card">
          <span className="stat-icon">♙</span>
          <p>Total Members</p>
          <h2>{members.length}</h2>
        </div>

        <div className="coordinator-stat-card">
          <span className="stat-icon">◷</span>
          <p>Pending Requests</p>
          <h2>{pendingRequests.length}</h2>
        </div>

        <div className="coordinator-stat-card">
          <span className="stat-icon">▤</span>
          <p>Total Events</p>
          <h2>{events.length}</h2>
        </div>
      </section>

      <div className="coordinator-dashboard-grid">
        <section className="coordinator-panel">
          <div className="coordinator-panel-header">
            <div>
              <h2>Membership Requests</h2>
              <p>Review students requesting to join your club.</p>
            </div>
            <span className="coordinator-count">
              {pendingRequests.length}
            </span>
          </div>

          {pendingRequests.length === 0 ? (
            <div className="coordinator-empty">
              No pending membership requests.
            </div>
          ) : (
            <div className="coordinator-request-list">
              {pendingRequests.slice(0, 5).map((request) => (
                <div className="coordinator-request" key={request._id}>
                  <div className="coordinator-request-avatar">
                    {(request.student?.name || "S")
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div className="coordinator-request-info">
                    <strong>
                      {request.student?.name || "Student"}
                    </strong>
                    <span>{request.student?.email || "No email"}</span>
                  </div>

                  <div className="coordinator-request-actions">
                    <button
                      disabled={!!actionLoading}
                      onClick={() =>
                        handleMembershipAction(request._id, "approve")
                      }
                    >
                      {actionLoading === request._id + "approve"
                        ? "..."
                        : "Approve"}
                    </button>

                    <button
                      className="reject"
                      disabled={!!actionLoading}
                      onClick={() =>
                        handleMembershipAction(request._id, "reject")
                      }
                    >
                      {actionLoading === request._id + "reject"
                        ? "..."
                        : "Reject"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="coordinator-panel">
          <div className="coordinator-panel-header">
            <div>
              <h2>Upcoming Events</h2>
              <p>Your club's upcoming events.</p>
            </div>
            <Link to="/coordinator/events">View all</Link>
          </div>

          {upcomingEvents.length === 0 ? (
            <div className="coordinator-empty">
              No upcoming events found.
            </div>
          ) : (
            <div className="coordinator-upcoming-list">
              {upcomingEvents.map((event) => (
                <div className="coordinator-upcoming-event" key={event._id}>
                  <div className="event-date-box">
                    <strong>
                      {new Date(Number(event.date)).getDate()}
                    </strong>
                    <span>
                      {new Date(Number(event.date)).toLocaleDateString(
                        "en-IN",
                        { month: "short" }
                      )}
                    </span>
                  </div>

                  <div>
                    <strong>{event.title}</strong>
                    <span>{event.venue || "Venue not specified"}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="coordinator-panel coordinator-club-panel">
        <div>
          <h2>Club Information</h2>
          <p>Details of your assigned club.</p>
        </div>

        {club ? (
          <div className="coordinator-club-info">
            {club.image && (
              <img src={club.image} alt={club.title} />
            )}
            <div>
              <h3>{club.title}</h3>
              <p>{club.description || "No club description available."}</p>
              <span>{club.category || "General"}</span>
            </div>
          </div>
        ) : (
          <div className="coordinator-empty">
            No assigned club information was returned by the server.
          </div>
        )}
      </section>

      <style>{`
        .coordinator-dashboard {
          width: 100%;
          color: #172033;
        }

        .coordinator-page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-bottom: 25px;
        }

        .coordinator-eyebrow {
          color: #2563eb;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.5px;
          margin: 0 0 7px;
        }

        .coordinator-page-header h1 {
          font-size: 27px;
          margin: 0;
        }

        .coordinator-page-header p {
          color: #7b8495;
          margin: 7px 0 0;
        }

        .coordinator-primary-btn {
          background: #2563eb;
          color: white;
          text-decoration: none;
          padding: 12px 18px;
          border-radius: 9px;
          font-weight: 700;
          white-space: nowrap;
        }

        .coordinator-welcome {
          background: linear-gradient(120deg, #172b55, #2563eb);
          color: white;
          border-radius: 15px;
          padding: 27px 30px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 23px;
        }

        .coordinator-welcome span {
          font-size: 10px;
          letter-spacing: 1.5px;
          opacity: .8;
          font-weight: 700;
        }

        .coordinator-welcome h2 {
          margin: 8px 0;
          font-size: 25px;
        }

        .coordinator-welcome p {
          margin: 0;
          opacity: .85;
        }

        .coordinator-welcome-icon {
          width: 65px;
          height: 65px;
          border: 1px solid #ffffff55;
          border-radius: 18px;
          display: grid;
          place-items: center;
          font-size: 30px;
          font-weight: 800;
        }

        .coordinator-stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
          margin-bottom: 23px;
        }

        .coordinator-stat-card,
        .coordinator-panel {
          background: white;
          border: 1px solid #e9edf4;
          border-radius: 13px;
          padding: 20px;
        }

        .coordinator-stat-card p {
          color: #7b8495;
          font-size: 13px;
          margin: 12px 0 7px;
        }

        .coordinator-stat-card h2 {
          font-size: 21px;
          margin: 0;
          overflow-wrap: anywhere;
        }

        .stat-icon {
          display: grid;
          place-items: center;
          width: 37px;
          height: 37px;
          border-radius: 10px;
          background: #edf3ff;
          color: #2563eb;
          font-size: 20px;
        }

        .coordinator-dashboard-grid {
          display: grid;
          grid-template-columns: 1.2fr 1fr;
          gap: 20px;
          margin-bottom: 20px;
        }

        .coordinator-panel-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 18px;
        }

        .coordinator-panel-header h2,
        .coordinator-club-panel h2 {
          margin: 0;
          font-size: 17px;
        }

        .coordinator-panel-header p,
        .coordinator-club-panel > div > p {
          color: #8790a0;
          font-size: 12px;
          margin: 6px 0 0;
        }

        .coordinator-panel-header a {
          color: #2563eb;
          text-decoration: none;
          font-size: 13px;
          font-weight: 700;
        }

        .coordinator-count {
          background: #edf3ff;
          color: #2563eb;
          padding: 6px 10px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 800;
        }

        .coordinator-request {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 13px 0;
          border-top: 1px solid #edf0f5;
        }

        .coordinator-request-avatar {
          width: 37px;
          height: 37px;
          flex-shrink: 0;
          border-radius: 50%;
          display: grid;
          place-items: center;
          background: #edf3ff;
          color: #2563eb;
          font-weight: 800;
        }

        .coordinator-request-info {
          flex: 1;
          min-width: 0;
        }

        .coordinator-request-info strong,
        .coordinator-request-info span {
          display: block;
          overflow-wrap: anywhere;
        }

        .coordinator-request-info strong {
          font-size: 13px;
        }

        .coordinator-request-info span {
          color: #8790a0;
          font-size: 11px;
          margin-top: 4px;
        }

        .coordinator-request-actions {
          display: flex;
          gap: 6px;
        }

        .coordinator-request-actions button {
          border: 0;
          background: #e8f8ef;
          color: #16834b;
          padding: 7px 9px;
          border-radius: 6px;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }

        .coordinator-request-actions button.reject {
          background: #fff0f0;
          color: #d33d3d;
        }

        .coordinator-request-actions button:disabled {
          opacity: .5;
          cursor: not-allowed;
        }

        .coordinator-upcoming-event {
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 12px 0;
          border-top: 1px solid #edf0f5;
        }

        .event-date-box {
          width: 45px;
          height: 48px;
          flex-shrink: 0;
          background: #edf3ff;
          border-radius: 9px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: #2563eb;
        }

        .event-date-box strong {
          font-size: 17px;
        }

        .event-date-box span {
          font-size: 10px;
        }

        .coordinator-upcoming-event > div:last-child strong,
        .coordinator-upcoming-event > div:last-child span {
          display: block;
        }

        .coordinator-upcoming-event > div:last-child strong {
          font-size: 13px;
        }

        .coordinator-upcoming-event > div:last-child span {
          color: #8790a0;
          font-size: 11px;
          margin-top: 5px;
        }

        .coordinator-empty {
          color: #8790a0;
          text-align: center;
          padding: 25px 10px;
          font-size: 13px;
        }

        .coordinator-club-panel {
          margin-bottom: 20px;
        }

        .coordinator-club-info {
          display: flex;
          align-items: center;
          gap: 17px;
          margin-top: 18px;
        }

        .coordinator-club-info img {
          width: 90px;
          height: 75px;
          object-fit: cover;
          border-radius: 9px;
        }

        .coordinator-club-info h3 {
          margin: 0 0 6px;
        }

        .coordinator-club-info p {
          color: #7b8495;
          font-size: 13px;
          margin: 0 0 7px;
        }

        .coordinator-club-info span {
          color: #2563eb;
          font-size: 12px;
          font-weight: 700;
        }

        .coordinator-error {
          padding: 12px 15px;
          background: #fff4e5;
          color: #9a5b00;
          border-radius: 8px;
          margin-bottom: 18px;
          font-size: 13px;
        }

        .coordinator-loading {
          padding: 50px;
          text-align: center;
          color: #64748b;
        }

        @media (max-width: 1050px) {
          .coordinator-stats {
            grid-template-columns: repeat(2, 1fr);
          }

          .coordinator-dashboard-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 600px) {
          .coordinator-page-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .coordinator-stats {
            grid-template-columns: 1fr 1fr;
          }

          .coordinator-welcome {
            padding: 20px;
          }

          .coordinator-request {
            flex-wrap: wrap;
          }

          .coordinator-request-actions {
            width: 100%;
            padding-left: 47px;
          }
        }
      `}</style>
    </div>
  );
};

export default CoordinatorDashboard;
