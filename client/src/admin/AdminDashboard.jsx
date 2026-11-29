
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API } from "./adminApi";
import { useAuth } from "../context/AuthContext";

export default function AdminDashboard() {
  const { user } = useAuth();

  const [events, setEvents] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [membershipStats, setMembershipStats] = useState({});

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");

  const fetchDashboardData = async () => {
    try {
      setError("");

      const [
        eventResponse,
        clubResponse,
        applicationResponse,
        membershipResponse,
      ] = await Promise.all([
        API.get("/events"),
        API.get("/clubs"),
        API.get("/coordinators/applications?status=pending"),
        API.get("/memberships/admin"),
      ]);

      const eventData = eventResponse.data;
      const clubData = clubResponse.data;
      const applicationData = applicationResponse.data;
      const membershipData = membershipResponse.data;

      setEvents(
        Array.isArray(eventData)
          ? eventData
          : eventData.events || eventData.data || []
      );

      setClubs(
        Array.isArray(clubData)
          ? clubData
          : clubData.clubs || clubData.data || []
      );

      setApplications(
        Array.isArray(applicationData)
          ? applicationData
          : applicationData.applications ||
            applicationData.data ||
            []
      );

      setMembershipStats(membershipData.statistics || {});
    } catch (err) {
      console.error("Admin dashboard error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load dashboard information."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingEvents = events.filter(
    (event) => Number(event.date) >= today.getTime()
  );

  const recentEvents = [...events]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0).getTime() -
        new Date(a.createdAt || 0).getTime()
    )
    .slice(0, 5);

  const handleApplication = async (applicationId, action) => {
    try {
      setActionLoading(applicationId);

      if (action === "approve") {
        await API.patch(
          `/coordinators/applications/${applicationId}/approve`
        );
      } else {
        await API.patch(
          `/coordinators/applications/${applicationId}/reject`,
          { rejectionReason: "Rejected by administrator" }
        );
      }

      await fetchDashboardData();
    } catch (err) {
      alert(
        err.response?.data?.message ||
          `Unable to ${action} this application.`
      );
    } finally {
      setActionLoading("");
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not specified";

    const parsedDate = new Date(Number(date));

    if (Number.isNaN(parsedDate.getTime())) return "Not specified";

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="ad-loading">
        <div className="ad-spinner" />
        <p>Loading Admin Dashboard...</p>
      </div>
    );
  }

  return (
    <div className="ad-page">
      <header className="ad-header">
        <div>
          <div className="ad-breadcrumb">
            Workspace <span>/</span> Dashboard
          </div>
          <h1>Dashboard Overview</h1>
          <p>Monitor your college clubs, events and applications.</p>
        </div>

        <div className="ad-profile">
          <div className="ad-avatar">
            {(user?.name || "A").charAt(0).toUpperCase()}
          </div>
          <div>
            <strong>{user?.name || "Administrator"}</strong>
            <span>Administrator</span>
          </div>
        </div>
      </header>

      {error && (
        <div className="ad-error">
          {error}
          <button onClick={fetchDashboardData}>Retry</button>
        </div>
      )}

      <section className="ad-welcome">
        <div>
          <span className="ad-eyebrow">ADMIN WORKSPACE</span>
          <h2>
            Welcome back, {user?.name?.split(" ")[0] || "Admin"}!
          </h2>
          <p>
            Manage college activities, review coordinator applications
            and keep track of your campus community.
          </p>
          <Link to="/admin/Events/add" className="ad-primary-btn">
            + Create New Event <span>→</span>
          </Link>
        </div>
        <div className="ad-decoration">✦</div>
      </section>

      <section className="ad-stats">
        <div className="ad-stat-card purple">
          <div className="ad-stat-icon">▤</div>
          <span>EVENTS</span>
          <h2>{events.length}</h2>
          <p>Total events in the system</p>
          <Link to="/admin/Events">Manage events →</Link>
        </div>

        <div className="ad-stat-card green">
          <div className="ad-stat-icon">◈</div>
          <span>CLUBS</span>
          <h2>{clubs.length}</h2>
          <p>Registered college clubs</p>
          <Link to="/admin/Clubs">Manage clubs →</Link>
        </div>

        <div className="ad-stat-card orange">
          <div className="ad-stat-icon">◷</div>
          <span>UPCOMING</span>
          <h2>{upcomingEvents.length}</h2>
          <p>Events scheduled from today</p>
          <Link to="/admin/Events">View schedule →</Link>
        </div>

        <div className="ad-stat-card pink">
          <div className="ad-stat-icon">♙</div>
          <span>COORDINATOR REQUESTS</span>
          <h2>{applications.length}</h2>
          <p>Applications awaiting review</p>
          <a href="#ad-applications">Review applications →</a>
        </div>
      </section>

      <section className="ad-membership-section">
        <div className="ad-section-heading">
          <div>
            <span className="ad-eyebrow">MEMBERSHIP OVERVIEW</span>
            <h2>Club Memberships</h2>
            <p>Read-only membership statistics across all clubs.</p>
          </div>
          <Link to="/admin/Memberships" className="ad-outline-btn">
            View All Memberships →
          </Link>
        </div>

        <div className="ad-membership-grid">
          <div>
            <span>Total Memberships</span>
            <strong>{membershipStats.totalMemberships ?? 0}</strong>
          </div>
          <div>
            <span>Pending Requests</span>
            <strong>{membershipStats.pendingMemberships ?? 0}</strong>
          </div>
          <div>
            <span>Active Members</span>
            <strong>{membershipStats.activeMemberships ?? 0}</strong>
          </div>
          <div>
            <span>Rejected Requests</span>
            <strong>{membershipStats.rejectedMemberships ?? 0}</strong>
          </div>
        </div>
      </section>

      <section className="ad-section" id="ad-applications">
        <div className="ad-section-heading">
          <div>
            <span className="ad-eyebrow">COORDINATOR MANAGEMENT</span>
            <h2>Coordinator Applications</h2>
            <p>Review students who have applied to manage a club.</p>
          </div>
        </div>

        {applications.length === 0 ? (
          <div className="ad-empty">
            <div>✓</div>
            <h3>No pending applications</h3>
            <p>New coordinator applications will appear here.</p>
          </div>
        ) : (
          <div className="ad-table-wrap">
            <table className="ad-table">
              <thead>
                <tr>
                  <th>STUDENT</th>
                  <th>EMAIL</th>
                  <th>CLUB</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {applications.map((application) => (
                  <tr key={application._id}>
                    <td>
                      <strong>
                        {application.student?.name || "Unknown Student"}
                      </strong>
                      <small>
                        {application.student?.studentId || ""}
                      </small>
                    </td>

                    <td>{application.student?.email || "—"}</td>

                    <td>
                      {application.club?.title || "Unknown Club"}
                    </td>

                    <td>
                      <span className="ad-status pending">
                        Pending
                      </span>
                    </td>

                    <td>
                      <div className="ad-actions">
                        <button
                          className="ad-approve-btn"
                          disabled={actionLoading === application._id}
                          onClick={() =>
                            handleApplication(application._id, "approve")
                          }
                        >
                          {actionLoading === application._id
                            ? "Please wait..."
                            : "Approve"}
                        </button>

                        <button
                          className="ad-reject-btn"
                          disabled={actionLoading === application._id}
                          onClick={() =>
                            handleApplication(application._id, "reject")
                          }
                        >
                          Reject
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

      <section className="ad-section">
        <div className="ad-section-heading">
          <div>
            <span className="ad-eyebrow">LATEST ACTIVITY</span>
            <h2>Recent Events</h2>
            <p>Recently created events in your college.</p>
          </div>
          <Link to="/admin/Events" className="ad-outline-btn">
            View All Events →
          </Link>
        </div>

        {recentEvents.length === 0 ? (
          <div className="ad-empty">
            <div>▤</div>
            <h3>No events available</h3>
            <p>Create your first event to see it listed here.</p>
            <Link to="/admin/Events/add">Create an Event →</Link>
          </div>
        ) : (
          <div className="ad-table-wrap">
            <table className="ad-table">
              <thead>
                <tr>
                  <th>EVENT</th>
                  <th>CATEGORY</th>
                  <th>DATE</th>
                  <th>VENUE</th>
                  <th>STATUS</th>
                </tr>
              </thead>

              <tbody>
                {recentEvents.map((event) => {
                  const isUpcoming =
                    Number(event.date) >= today.getTime();

                  return (
                    <tr key={event._id}>
                      <td>
                        <strong>{event.title || "Untitled Event"}</strong>
                      </td>
                      <td>{event.category || "Other"}</td>
                      <td>{formatDate(event.date)}</td>
                      <td>{event.venue || "Not specified"}</td>
                      <td>
                        <span
                          className={`ad-status ${
                            isUpcoming ? "upcoming" : "completed"
                          }`}
                        >
                          {isUpcoming ? "Upcoming" : "Completed"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="ad-section">
        <div className="ad-section-heading">
          <div>
            <span className="ad-eyebrow">SHORTCUTS</span>
            <h2>Quick Actions</h2>
            <p>Access important management sections.</p>
          </div>
        </div>

        <div className="ad-quick-grid">
          <Link to="/admin/Events/add" className="ad-quick-card">
            <span>＋</span>
            <div>
              <h3>Create Event</h3>
              <p>Add a new college event.</p>
            </div>
            <b>→</b>
          </Link>

          <Link to="/admin/Events" className="ad-quick-card">
            <span>▤</span>
            <div>
              <h3>Manage Events</h3>
              <p>Edit or delete existing events.</p>
            </div>
            <b>→</b>
          </Link>

          <Link to="/admin/Clubs" className="ad-quick-card">
            <span>◈</span>
            <div>
              <h3>Manage Clubs</h3>
              <p>Organize college clubs.</p>
            </div>
            <b>→</b>
          </Link>

          <Link to="/admin/Memberships" className="ad-quick-card">
            <span>♙</span>
            <div>
              <h3>Memberships</h3>
              <p>View membership records.</p>
            </div>
            <b>→</b>
          </Link>
        </div>
      </section>

      <footer className="ad-footer">
        <span>CCEMS Admin Workspace</span>
        <span>College Club & Event Management System</span>
      </footer>

      <style>{`
        .ad-page {
          --ad-purple: #6558e8;
          --ad-text: #202945;
          --ad-muted: #8993a8;
          color: var(--ad-text);
          font-family: Inter, "Segoe UI", Arial, sans-serif;
          width: 100%;
        }

        .ad-page * { box-sizing: border-box; }

        .ad-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 26px;
        }

        .ad-breadcrumb {
          color: #939bb0;
          font-size: 11px;
          margin-bottom: 10px;
        }

        .ad-breadcrumb span { padding: 0 7px; }

        .ad-header h1 {
          font-size: clamp(24px, 3vw, 32px);
          margin: 0;
          letter-spacing: -1px;
        }

        .ad-header p {
          color: var(--ad-muted);
          font-size: 13px;
          margin: 8px 0 0;
        }

        .ad-profile {
          display: flex;
          align-items: center;
          gap: 11px;
          background: white;
          border: 1px solid #edf0f6;
          padding: 9px 14px;
          border-radius: 12px;
        }

        .ad-avatar {
          width: 40px;
          height: 40px;
          display: grid;
          place-items: center;
          border-radius: 12px;
          background: linear-gradient(135deg, #8175f7, #5145c9);
          color: white;
          font-weight: 800;
        }

        .ad-profile strong, .ad-profile span { display: block; }
        .ad-profile strong { font-size: 12px; }
        .ad-profile span { color: var(--ad-muted); font-size: 10px; margin-top: 4px; }

        .ad-welcome {
          position: relative;
          overflow: hidden;
          display: flex;
          align-items: center;
          min-height: 220px;
          padding: 32px 38px;
          margin-bottom: 25px;
          border-radius: 18px;
          color: white;
          background: linear-gradient(115deg, #5145c9, #6558e8 55%, #8174f5);
          box-shadow: 0 12px 30px rgba(94,79,220,.15);
        }

        .ad-welcome > div:first-child { position: relative; z-index: 1; max-width: 570px; }
        .ad-eyebrow { color: #8175ed; font-size: 9px; font-weight: 800; letter-spacing: 1.4px; }
        .ad-welcome .ad-eyebrow { color: #ddd9ff; }
        .ad-welcome h2 { font-size: clamp(23px,3vw,31px); margin: 14px 0 8px; }
        .ad-welcome p { color: #e2dfff; font-size: 12px; line-height: 1.8; max-width: 470px; }
        .ad-primary-btn {
          display: inline-flex;
          gap: 16px;
          align-items: center;
          padding: 11px 16px;
          margin-top: 10px;
          border-radius: 8px;
          background: white;
          color: #5145c9;
          font-size: 11px;
          font-weight: 800;
          text-decoration: none;
        }
        .ad-primary-btn:hover { background: #f0eeff; transform: translateY(-2px); }
        .ad-decoration { position: absolute; right: 9%; font-size: 115px; color: rgba(255,255,255,.15); }

        .ad-stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0,1fr));
          gap: 16px;
          margin-bottom: 25px;
        }

        .ad-stat-card {
          background: white;
          border: 1px solid #edf0f6;
          border-radius: 15px;
          padding: 20px;
          transition: .25s ease;
        }

        .ad-stat-card:hover { transform: translateY(-4px); box-shadow: 0 12px 25px rgba(30,40,80,.07); }
        .ad-stat-icon { width: 40px; height: 40px; display: grid; place-items: center; border-radius: 11px; font-size: 20px; margin-bottom: 15px; }
        .ad-stat-card > span { font-size: 8px; color: #9aa2b4; font-weight: 800; letter-spacing: 1px; }
        .ad-stat-card h2 { font-size: 32px; margin: 7px 0 3px; }
        .ad-stat-card p { font-size: 10px; color: #9ba3b5; margin: 0 0 15px; }
        .ad-stat-card a { font-size: 10px; font-weight: 800; text-decoration: none; }
        .ad-stat-card.purple .ad-stat-icon { background: #efedff; color: #6558e8; }
        .ad-stat-card.purple a { color: #6558e8; }
        .ad-stat-card.green .ad-stat-icon { background: #e7faf3; color: #13a77d; }
        .ad-stat-card.green a { color: #13a77d; }
        .ad-stat-card.orange .ad-stat-icon { background: #fff4e8; color: #e8973f; }
        .ad-stat-card.orange a { color: #e8973f; }
        .ad-stat-card.pink .ad-stat-icon { background: #fff0f5; color: #d64d85; }
        .ad-stat-card.pink a { color: #d64d85; }

        .ad-section, .ad-membership-section {
          padding: 24px;
          background: white;
          border: 1px solid #edf0f6;
          border-radius: 15px;
          margin-bottom: 23px;
          box-shadow: 0 3px 15px rgba(30,40,80,.025);
        }

        .ad-section-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 20px;
        }

        .ad-section-heading h2 { font-size: 19px; margin: 7px 0 5px; }
        .ad-section-heading p { font-size: 11px; color: #9aa2b4; margin: 0; }

        .ad-outline-btn {
          padding: 10px 13px;
          border: 1px solid #e8e8fa;
          border-radius: 8px;
          color: #6558e8;
          font-size: 10px;
          font-weight: 800;
          text-decoration: none;
          white-space: nowrap;
        }
        .ad-outline-btn:hover { background: #6558e8; color: white; }

        .ad-membership-grid {
          display: grid;
          grid-template-columns: repeat(4,1fr);
          gap: 12px;
        }

        .ad-membership-grid > div {
          background: #f8f9fd;
          padding: 16px;
          border-radius: 11px;
        }

        .ad-membership-grid span { display: block; color: #8c96aa; font-size: 10px; }
        .ad-membership-grid strong { display: block; margin-top: 8px; font-size: 25px; }

        .ad-table-wrap { overflow-x: auto; width: 100%; }
        .ad-table { width: 100%; min-width: 720px; border-collapse: collapse; text-align: left; }
        .ad-table th { padding: 13px; background: #f8f9fd; color: #939bb0; font-size: 9px; letter-spacing: .7px; }
        .ad-table td { padding: 15px 13px; font-size: 11px; color: #657089; border-bottom: 1px solid #f0f2f7; }
        .ad-table tbody tr:last-child td { border-bottom: none; }
        .ad-table td strong { display: block; color: #35405d; font-size: 11px; }
        .ad-table td small { display: block; color: #9ba3b5; margin-top: 4px; }

        .ad-status { display: inline-block; padding: 6px 9px; border-radius: 20px; font-size: 9px; font-weight: 700; white-space: nowrap; }
        .ad-status.pending { color: #b7791f; background: #fff5df; }
        .ad-status.upcoming { color: #149b70; background: #e9faf2; }
        .ad-status.completed { color: #778198; background: #f0f2f6; }

        .ad-actions { display: flex; gap: 7px; }
        .ad-actions button { padding: 8px 11px; border: 0; border-radius: 7px; font-size: 10px; font-weight: 700; cursor: pointer; }
        .ad-actions button:disabled { opacity: .55; cursor: not-allowed; }
        .ad-approve-btn { color: #087b57; background: #e4f8ef; }
        .ad-reject-btn { color: #c43e4e; background: #fff0f1; }

        .ad-empty { text-align: center; padding: 36px 15px; }
        .ad-empty > div { width: 48px; height: 48px; margin: 0 auto 12px; display: grid; place-items: center; border-radius: 14px; background: #efedff; color: #6558e8; font-size: 22px; }
        .ad-empty h3 { font-size: 14px; margin: 8px 0; }
        .ad-empty p { color: #9ba3b5; font-size: 11px; }
        .ad-empty a { color: #6558e8; font-size: 11px; font-weight: 800; text-decoration: none; }

        .ad-quick-grid { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 12px; }
        .ad-quick-card { display: flex; align-items: center; gap: 13px; padding: 16px; border: 1px solid #edf0f6; border-radius: 11px; text-decoration: none; transition: .2s; }
        .ad-quick-card:hover { border-color: #d8d3ff; background: #fbfaff; transform: translateY(-3px); }
        .ad-quick-card > span { width: 40px; height: 40px; flex-shrink: 0; display: grid; place-items: center; background: #efedff; color: #6558e8; border-radius: 10px; font-size: 20px; }
        .ad-quick-card h3 { color: #303a57; font-size: 11px; margin: 0 0 5px; }
        .ad-quick-card p { color: #9ba3b5; font-size: 9px; margin: 0; }
        .ad-quick-card b { margin-left: auto; color: #9a91ed; }

        .ad-footer { display: flex; justify-content: space-between; gap: 12px; color: #a2a9b9; font-size: 9px; padding: 7px 2px 0; }
        .ad-error { padding: 12px 15px; margin-bottom: 18px; background: #fff0f0; color: #b42335; border-radius: 9px; font-size: 12px; }
        .ad-error button { float: right; border: 0; background: transparent; color: inherit; font-weight: 800; cursor: pointer; }
        .ad-loading { min-height: 300px; display: grid; place-content: center; justify-items: center; color: #8993a8; }
        .ad-spinner { width: 32px; height: 32px; border: 3px solid #e8e7fa; border-top-color: #6558e8; border-radius: 50%; animation: adSpin .8s linear infinite; }
        @keyframes adSpin { to { transform: rotate(360deg); } }

        @media(max-width:1100px) {
          .ad-stats { grid-template-columns: repeat(2,minmax(0,1fr)); }
        }

        @media(max-width:650px) {
          .ad-header { align-items: flex-start; flex-direction: column; }
          .ad-welcome { padding: 25px 22px; }
          .ad-decoration { right: -15px; opacity: .5; }
          .ad-stats { grid-template-columns: 1fr; }
          .ad-membership-grid { grid-template-columns: repeat(2,1fr); }
          .ad-section, .ad-membership-section { padding: 18px 13px; }
          .ad-section-heading { align-items: flex-start; flex-direction: column; }
          .ad-quick-grid { grid-template-columns: 1fr; }
          .ad-footer { flex-direction: column; }
        }

        @media(prefers-reduced-motion:reduce) {
          .ad-page *, .ad-page *::before, .ad-page *::after {
            animation-duration: .01ms !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>
    </div>
  );
}
