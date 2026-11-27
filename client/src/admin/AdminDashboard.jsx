
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API } from "./adminApi";
import { useAuth } from "../context/AuthContext";

export default function AdminDashboard() {
  const [events, setEvents] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [eventResponse, clubResponse] = await Promise.all([
          API.get("/events"),
          API.get("/clubs"),
        ]);

        const eventData = eventResponse.data;
        const clubData = clubResponse.data;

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
      } catch (error) {
        console.error("Dashboard error:", error);
      } finally {
        setLoading(false);
      }
    };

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
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (loading) {
    return <h2 style={{ padding: "30px" }}>Loading Dashboard...</h2>;
  }


  return (
    <div className="admin-layout">

      {/* Main Dashboard */}
      <main className="admin-main">

        {/* Header */}
        <header className="dashboard-header">
          <div className="header-title">
            <div className="breadcrumb">Workspace <span>/</span> Dashboard</div>
            <h1>Dashboard Overview</h1>
            <p>Here's what's happening with your college community.</p>
          </div>

          <div className="admin-profile">
            <div className="profile-avatar">
              {(user?.name || "A").charAt(0).toUpperCase()}
            </div>
            <div className="profile-details">
              <strong>{user?.name || "Administrator"}</strong>
              <span><i></i> Administrator</span>
            </div>
          </div>
        </header>

        {/* Welcome Banner */}
        <section className="dashboard-welcome">
          <div className="welcome-content">
            <span className="welcome-tag">ADMIN WORKSPACE</span>
            <h2>Welcome back, {user?.name?.split(" ")[0] || "Admin"}!</h2>
            <p>
              Your campus activity overview is ready. Track events,
              clubs and upcoming activities from here.
            </p>

            <Link to="/admin/Events/add" className="welcome-btn">
              + Create New Event
              <span>→</span>
            </Link>
          </div>

          <div className="welcome-decoration">
            <div className="decoration-circle circle-one"></div>
            <div className="decoration-circle circle-two"></div>
            <div className="decoration-symbol">✦</div>
          </div>
        </section>

        {/* Statistics */}
        <section className="dashboard-stats">

          <div className="stat-card stat-events">
            <div className="stat-top">
              <div className="stat-icon">▤</div>
              <span className="stat-label">ALL RECORDS</span>
            </div>
            <div className="stat-value">{events.length}</div>
            <h3>Total Events</h3>
            <p>Events registered in the system</p>
            <Link to="/admin/Events" className="stat-link">
              View events <span>→</span>
            </Link>
          </div>

          <div className="stat-card stat-clubs">
            <div className="stat-top">
              <div className="stat-icon">◈</div>
              <span className="stat-label">COMMUNITIES</span>
            </div>
            <div className="stat-value">{clubs.length}</div>
            <h3>Total Clubs</h3>
            <p>Clubs available in the system</p>
            <Link to="/admin/Clubs" className="stat-link">
              View clubs <span>→</span>
            </Link>
          </div>

          <div className="stat-card stat-upcoming">
            <div className="stat-top">
              <div className="stat-icon">◷</div>
              <span className="stat-label">SCHEDULE</span>
            </div>
            <div className="stat-value">{upcomingEvents.length}</div>
            <h3>Upcoming Events</h3>
            <p>Events scheduled for the future</p>
            <Link to="/admin/Events" className="stat-link">
              Explore schedule <span>→</span>
            </Link>
          </div>

        </section>

        {/* Recent Events */}
        <section className="recent-section">

          <div className="section-heading">
            <div>
              <span className="section-eyebrow">ACTIVITY</span>
              <h2>Recent Events</h2>
              <p>Keep track of the latest event entries.</p>
            </div>

            <Link to="/admin/Events" className="view-all-btn">
              View All Events <span>→</span>
            </Link>
          </div>

          {recentEvents.length === 0 ? (
            <div className="dashboard-empty">
              <div className="empty-symbol">▤</div>
              <h3>No events available</h3>
              <p>Create your first event to see it listed here.</p>
              <Link to="/admin/Events/add">Create an Event →</Link>
            </div>
          ) : (
            <div className="recent-table">
              <table>
                <thead>
                  <tr>
                    <th>EVENT NAME</th>
                    <th>CATEGORY</th>
                    <th>DATE</th>
                    <th>VENUE</th>
                    <th>STATUS</th>
                  </tr>
                </thead>

                <tbody>
                  {recentEvents.map((event) => {
                    const isUpcoming =
                      Number(event.date) >= Date.now();

                    return (
                      <tr key={event._id}>
                        <td>
                          <div className="dashboard-event-name">
                            <div className="event-table-avatar">
                              {event.title?.charAt(0).toUpperCase() || "E"}
                            </div>
                            <strong>{event.title}</strong>
                          </div>
                        </td>

                        <td>
                          <span className="dashboard-category">
                            {event.category || "Other"}
                          </span>
                        </td>

                        <td>
                          {event.date
                            ? new Date(Number(event.date)).toLocaleDateString(
                              "en-IN",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              }
                            )
                            : "Not specified"}
                        </td>

                        <td>{event.venue || "Not specified"}</td>

                        <td>
                          <span
                            className={`dashboard-status ${isUpcoming ? "status-upcoming" : "status-completed"
                              }`}
                          >
                            <i></i>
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

        {/* Quick Actions */}
        <section className="quick-actions">

          <div className="section-heading">
            <div>
              <span className="section-eyebrow">SHORTCUTS</span>
              <h2>Quick Actions</h2>
              <p>Get things done faster.</p>
            </div>
          </div>

          <div className="quick-action-grid">

            <Link to="/admin/Events/add" className="quick-action-card">
              <div className="quick-action-icon purple-icon">＋</div>
              <div>
                <h3>Create New Event</h3>
                <p>Add a new event to your campus calendar.</p>
              </div>
              <span className="quick-arrow">→</span>
            </Link>

            <Link to="/admin/Events" className="quick-action-card">
              <div className="quick-action-icon blue-icon">▤</div>
              <div>
                <h3>Manage Events</h3>
                <p>Edit, update or remove existing events.</p>
              </div>
              <span className="quick-arrow">→</span>
            </Link>

            <Link to="/admin/Clubs" className="quick-action-card">
              <div className="quick-action-icon orange-icon">◈</div>
              <div>
                <h3>Manage Clubs</h3>
                <p>Organize your college clubs and communities.</p>
              </div>
              <span className="quick-arrow">→</span>
            </Link>

          </div>
        </section>

        <footer className="dashboard-footer">
          <span>CCEMS Admin Workspace</span>
          <span>College Club & Event Management System</span>
        </footer>

      </main>

      <style>{`

/* =========================================
   GLOBAL
========================================= */

.admin-layout {
  --primary: #6558e8;
  --primary-dark: #5145cd;
  --text-main: #19213a;
  --text-muted: #8490a7;
  --border: #edf0f6;

  display: flex;
  min-height: 100vh;
  background: #f6f7fb;
  color: var(--text-main);
  font-family: "Inter", "Segoe UI", Arial, sans-serif;
}

.admin-layout * {
  box-sizing: border-box;
}

.admin-layout a {
  text-decoration: none;
}

/* =========================================
   SIDEBAR
========================================= */

.admin-sidebar {
  width: 265px;
  min-height: 100vh;
  padding: 28px 19px 20px;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  color: white;
  background:
    radial-gradient(circle at 10% 5%, rgba(105, 91, 226, 0.25), transparent 35%),
    linear-gradient(165deg, #17182f 0%, #202344 55%, #171a34 100%);
  position: sticky;
  top: 0;
  height: 100vh;
  overflow-y: auto;
  z-index: 10;
}

.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 5px 7px 32px;
}

.brand-logo {
  width: 43px;
  height: 43px;
  border-radius: 13px;
  display: grid;
  place-items: center;
  font-size: 23px;
  font-weight: 800;
  background: linear-gradient(135deg, #8b7cff, #5545d9);
  box-shadow: 0 5px 20px rgba(105, 91, 226, 0.4);
}

.sidebar-brand h2 {
  margin: 0;
  font-size: 22px;
  letter-spacing: 1px;
  font-weight: 800;
}

.sidebar-brand span {
  display: block;
  color: #9399c0;
  font-size: 8px;
  letter-spacing: 1.4px;
  margin-top: 4px;
  font-weight: 700;
}

.sidebar-section-label {
  padding: 0 12px;
  color: #777eaa;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.5px;
  margin-bottom: 14px;
}

.admin-nav {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.admin-nav-link {
  min-height: 48px;
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 0 13px;
  border-radius: 11px;
  color: #b9bfd9;
  font-size: 13px;
  font-weight: 600;
  position: relative;
  transition:
    background 0.25s ease,
    color 0.25s ease,
    transform 0.25s ease,
    box-shadow 0.25s ease;
}

.admin-nav-link:hover {
  background: rgba(255, 255, 255, 0.08);
  color: white;
  transform: translateX(4px);
}

.admin-nav-link.active {
  background: linear-gradient(100deg, #6558e8, #5145c9);
  color: white;
  box-shadow: 0 7px 20px rgba(82, 69, 205, 0.28);
}

.nav-icon {
  width: 22px;
  text-align: center;
  font-size: 19px;
}

.nav-indicator {
  width: 5px;
  height: 5px;
  background: white;
  border-radius: 50%;
  margin-left: auto;
}

/* Sidebar Bottom */

.sidebar-bottom {
  margin-top: auto;
}

.sidebar-help-card {
  padding: 17px;
  border: 1px solid rgba(255, 255, 255, 0.09);
  background: rgba(255, 255, 255, 0.045);
  border-radius: 13px;
  margin-bottom: 20px;
}

.help-icon {
  width: 30px;
  height: 30px;
  display: grid;
  place-items: center;
  border-radius: 9px;
  background: rgba(133, 119, 255, 0.2);
  color: #b6aaff;
  margin-bottom: 12px;
}

.sidebar-help-card strong {
  font-size: 12px;
}

.sidebar-help-card p {
  font-size: 11px;
  color: #9ca4c5;
  line-height: 1.6;
  margin: 7px 0 0;
}

.logout-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 10px;
  background: rgba(239, 68, 68, 0.1);
  color: #ffb1b1;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.25s ease;
}

.logout-btn:hover {
  background: #dc4545;
  color: white;
  border-color: #dc4545;
  transform: translateY(-2px);
}

.sidebar-version {
  color: #71799e;
  font-size: 10px;
  text-align: center;
  margin-top: 18px;
}

/* =========================================
   MAIN CONTENT
========================================= */

.admin-main {
  flex: 1;
  min-width: 0;
  max-width: 100%;
  padding: 34px 4.2%;
  overflow: hidden;
}

/* =========================================
   HEADER
========================================= */

.dashboard-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  margin-bottom: 27px;
}

.breadcrumb {
  color: #939bb0;
  font-size: 11px;
  font-weight: 600;
  margin-bottom: 12px;
}

.breadcrumb span {
  padding: 0 7px;
  color: #c1c7d5;
}

.header-title h1 {
  margin: 0;
  color: #19213a;
  font-size: clamp(24px, 3vw, 31px);
  letter-spacing: -0.8px;
  font-weight: 800;
}

.header-title > p {
  color: #8b94a9;
  font-size: 13px;
  margin: 8px 0 0;
}

.admin-profile {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 9px 14px;
  background: white;
  border: 1px solid var(--border);
  border-radius: 12px;
  box-shadow: 0 3px 12px rgba(30, 40, 80, 0.025);
}

.profile-avatar {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  color: white;
  font-size: 16px;
  font-weight: 800;
  background: linear-gradient(135deg, #8175f7, #5145c9);
}

.profile-details strong {
  display: block;
  font-size: 12px;
  color: #29324d;
}

.profile-details span {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #929bb0;
  font-size: 10px;
  margin-top: 5px;
}

.profile-details span i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #20bf83;
}

/* =========================================
   WELCOME BANNER
========================================= */

.dashboard-welcome {
  min-height: 225px;
  padding: 32px 38px;
  border-radius: 18px;
  background:
    radial-gradient(circle at 90% 20%, rgba(173, 161, 255, 0.28), transparent 27%),
    linear-gradient(115deg, #5145c9 0%, #6558e8 48%, #8174f5 100%);
  color: white;
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  margin-bottom: 27px;
  box-shadow: 0 12px 30px rgba(94, 79, 220, 0.17);
}

.welcome-content {
  position: relative;
  z-index: 2;
  max-width: 570px;
}

.welcome-tag {
  display: inline-block;
  padding: 6px 10px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.15);
  font-size: 9px;
  letter-spacing: 1.5px;
  font-weight: 800;
}

.welcome-content h2 {
  font-size: clamp(23px, 3vw, 31px);
  margin: 16px 0 9px;
  letter-spacing: -0.7px;
}

.welcome-content p {
  max-width: 480px;
  color: rgba(255, 255, 255, 0.78);
  font-size: 12px;
  line-height: 1.8;
}

.welcome-btn {
  display: inline-flex;
  align-items: center;
  gap: 17px;
  margin-top: 12px;
  padding: 11px 16px;
  border-radius: 8px;
  background: white;
  color: #5145c9;
  font-size: 11px;
  font-weight: 800;
  transition: all 0.25s ease;
}

.welcome-btn:hover {
  background: #f0eeff;
  transform: translateY(-3px);
  box-shadow: 0 8px 18px rgba(20, 15, 80, 0.2);
}

.welcome-decoration {
  position: absolute;
  width: 300px;
  height: 250px;
  right: 5%;
  top: 50%;
  transform: translateY(-50%);
}

.decoration-circle {
  position: absolute;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 50%;
}

.circle-one {
  width: 210px;
  height: 210px;
  right: 0;
  top: 10px;
}

.circle-two {
  width: 145px;
  height: 145px;
  right: 32px;
  top: 42px;
  background: rgba(255, 255, 255, 0.07);
}

.decoration-symbol {
  position: absolute;
  right: 79px;
  top: 83px;
  font-size: 65px;
  color: rgba(255, 255, 255, 0.85);
  animation: welcomeFloat 4s ease-in-out infinite;
}

@keyframes welcomeFloat {
  0%, 100% {
    transform: translateY(0) rotate(0deg);
  }
  50% {
    transform: translateY(-10px) rotate(8deg);
  }
}

/* =========================================
   STAT CARDS
========================================= */

.dashboard-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 19px;
  margin-bottom: 28px;
}

.stat-card {
  background: white;
  border: 1px solid #edf0f6;
  padding: 22px;
  border-radius: 15px;
  position: relative;
  overflow: hidden;
  transition:
    transform 0.3s ease,
    box-shadow 0.3s ease,
    border-color 0.3s ease;
}

.stat-card::after {
  content: "";
  position: absolute;
  width: 100px;
  height: 100px;
  border-radius: 50%;
  right: -38px;
  bottom: -48px;
  background: var(--card-glow, rgba(101, 88, 232, 0.07));
  transition: transform 0.35s ease;
}

.stat-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 15px 35px rgba(37, 46, 90, 0.08);
  border-color: #e1e4fa;
}

.stat-card:hover::after {
  transform: scale(1.7);
}

.stat-events {
  --card-glow: rgba(101, 88, 232, 0.12);
}

.stat-clubs {
  --card-glow: rgba(25, 184, 139, 0.12);
}

.stat-upcoming {
  --card-glow: rgba(244, 158, 67, 0.13);
}

.stat-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-icon {
  width: 43px;
  height: 43px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  font-size: 21px;
  color: #6558e8;
  background: #f0efff;
}

.stat-clubs .stat-icon {
  background: #e7faf3;
  color: #13a77d;
}

.stat-upcoming .stat-icon {
  background: #fff4e8;
  color: #e8973f;
}

.stat-label {
  font-size: 8px;
  letter-spacing: 1.2px;
  color: #a0a8b9;
  font-weight: 800;
}

.stat-value {
  margin-top: 19px;
  font-size: 36px;
  font-weight: 800;
  letter-spacing: -1.5px;
  color: #202945;
}

.stat-card h3 {
  font-size: 13px;
  margin: 5px 0;
  color: #35405d;
}

.stat-card > p {
  color: #9ba3b5;
  font-size: 10px;
  margin: 7px 0 17px;
}

.stat-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #6558e8;
  font-size: 10px;
  font-weight: 800;
  position: relative;
  z-index: 1;
  transition: gap 0.2s ease;
}

.stat-link:hover {
  gap: 13px;
}

/* =========================================
   SECTION HEADINGS
========================================= */

.recent-section,
.quick-actions {
  padding: 25px;
  background: white;
  border: 1px solid #edf0f6;
  border-radius: 15px;
  margin-bottom: 25px;
  box-shadow: 0 3px 15px rgba(30, 40, 80, 0.025);
}

.section-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-bottom: 21px;
}

.section-eyebrow {
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 1.4px;
  color: #8175ed;
}

.section-heading h2 {
  margin: 7px 0 5px;
  font-size: 19px;
  color: #222b46;
}

.section-heading p {
  margin: 0;
  color: #9aa2b4;
  font-size: 11px;
}

.view-all-btn {
  padding: 10px 13px;
  border: 1px solid #e8e8fa;
  border-radius: 8px;
  color: #6558e8;
  font-size: 10px;
  font-weight: 800;
  white-space: nowrap;
  transition: all 0.25s ease;
}

.view-all-btn:hover {
  background: #6558e8;
  color: white;
  border-color: #6558e8;
  transform: translateY(-2px);
}

/* =========================================
   RECENT EVENTS TABLE
========================================= */

.recent-table {
  overflow-x: auto;
  width: 100%;
}

.recent-table table {
  width: 100%;
  min-width: 720px;
  border-collapse: collapse;
  text-align: left;
}

.recent-table th {
  padding: 14px 13px;
  background: #f8f9fd;
  color: #939bb0;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 0.8px;
  border-bottom: 1px solid #edf0f6;
}

.recent-table td {
  padding: 15px 13px;
  font-size: 11px;
  color: #657089;
  border-bottom: 1px solid #f0f2f7;
  transition: background 0.2s ease;
}

.recent-table tbody tr {
  transition: background 0.2s ease;
}

.recent-table tbody tr:hover {
  background: #fafaff;
}

.recent-table tbody tr:last-child td {
  border-bottom: none;
}

.dashboard-event-name {
  display: flex;
  align-items: center;
  gap: 10px;
}

.event-table-avatar {
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  background: #efedff;
  color: #6558e8;
  border-radius: 9px;
  font-size: 13px;
  font-weight: 800;
}

.dashboard-event-name strong {
  color: #35405d;
  font-size: 11px;
}

.dashboard-category {
  padding: 6px 9px;
  border-radius: 6px;
  background: #f1f0ff;
  color: #6558e8;
  font-size: 9px;
  font-weight: 700;
}

.dashboard-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 9px;
  border-radius: 20px;
  font-size: 9px;
  font-weight: 700;
  white-space: nowrap;
}

.dashboard-status i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

.status-upcoming {
  background: #e9faf2;
  color: #149b70;
}

.status-upcoming i {
  background: #17b981;
}

.status-completed {
  background: #f0f2f6;
  color: #778198;
}

.status-completed i {
  background: #9ba3b4;
}

/* =========================================
   EMPTY STATE
========================================= */

.dashboard-empty {
  padding: 40px 15px;
  text-align: center;
}

.empty-symbol {
  width: 55px;
  height: 55px;
  display: grid;
  place-items: center;
  margin: 0 auto 14px;
  border-radius: 16px;
  background: #f0efff;
  color: #6558e8;
  font-size: 25px;
}

.dashboard-empty h3 {
  font-size: 15px;
  color: #35405d;
}

.dashboard-empty p {
  font-size: 11px;
  color: #9ba3b5;
}

.dashboard-empty a {
  display: inline-block;
  margin-top: 10px;
  color: #6558e8;
  font-size: 11px;
  font-weight: 800;
}

/* =========================================
   QUICK ACTIONS
========================================= */

.quick-action-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 13px;
}

.quick-action-card {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 17px 14px;
  border: 1px solid #edf0f6;
  border-radius: 12px;
  background: #fff;
  transition: all 0.25s ease;
  min-width: 0;
}

.quick-action-card:hover {
  border-color: #d8d3ff;
  background: #fbfaff;
  transform: translateY(-4px);
  box-shadow: 0 9px 22px rgba(65, 57, 145, 0.07);
}

.quick-action-icon {
  width: 39px;
  height: 39px;
  display: grid;
  place-items: center;
  border-radius: 11px;
  flex-shrink: 0;
  font-size: 20px;
  font-weight: 700;
}

.purple-icon {
  color: #6558e8;
  background: #efedff;
}

.blue-icon {
  color: #3289d7;
  background: #eaf5ff;
}

.orange-icon {
  color: #e3943e;
  background: #fff3e5;
}

.quick-action-card h3 {
  color: #303a57;
  font-size: 11px;
  margin: 2px 0 7px;
}

.quick-action-card p {
  color: #9ba3b5;
  font-size: 9px;
  line-height: 1.6;
  margin: 0;
}

.quick-arrow {
  margin-left: auto;
  color: #9a91ed;
  font-size: 17px;
  transition: transform 0.25s ease;
}

.quick-action-card:hover .quick-arrow {
  transform: translateX(4px);
}

/* =========================================
   FOOTER
========================================= */

.dashboard-footer {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  color: #a2a9b9;
  font-size: 9px;
  padding: 7px 2px 0;
}

/* =========================================
   RESPONSIVE DESIGN
========================================= */

@media (max-width: 1100px) {
  .admin-sidebar {
    width: 235px;
  }

  .admin-main {
    padding: 28px 3%;
  }

  .quick-action-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 850px) {
  .admin-layout {
    display: block;
  }

  .admin-sidebar {
    position: relative;
    width: 100%;
    height: auto;
    min-height: auto;
    padding: 17px 20px;
  }

  .sidebar-brand {
    padding-bottom: 17px;
  }

  .sidebar-section-label {
    margin-bottom: 9px;
  }

  .admin-nav {
    flex-direction: row;
    flex-wrap: wrap;
  }

  .admin-nav-link {
    flex: 1 1 145px;
  }

  .sidebar-help-card,
  .sidebar-version {
    display: none;
  }

  .logout-btn {
    width: auto;
    padding: 10px 18px;
    margin-top: 15px;
  }

  .dashboard-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .welcome-decoration {
    right: -30px;
    opacity: 0.65;
  }
}

@media (max-width: 600px) {
  .admin-main {
    padding: 22px 15px;
  }

  .dashboard-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .admin-profile {
    align-self: flex-start;
  }

  .dashboard-welcome {
    padding: 25px 22px;
    min-height: 245px;
  }

  .welcome-content {
    max-width: 100%;
  }

  .welcome-content p {
    max-width: 100%;
  }

  .welcome-decoration {
    opacity: 0.18;
    right: -100px;
  }

  .dashboard-stats {
    grid-template-columns: 1fr;
    gap: 13px;
  }

  .stat-card {
    padding: 19px;
  }

  .recent-section,
  .quick-actions {
    padding: 18px 14px;
  }

  .section-heading {
    align-items: flex-start;
    flex-direction: column;
  }

  .quick-action-grid {
    grid-template-columns: 1fr;
  }

  .dashboard-footer {
    flex-direction: column;
  }
}

/* =========================================
   ACCESSIBILITY
========================================= */

@media (prefers-reduced-motion: reduce) {
  .admin-layout *,
  .admin-layout *::before,
  .admin-layout *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}

    
    `}</style>
    </div>
  );

}
