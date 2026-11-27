
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const API_URL = "http://localhost:5000/api";

const StudentDashboard = () => {
  const { user, logout } = useAuth();

  const [events, setEvents] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const [eventResponse, clubResponse] = await Promise.all([
          fetch(`${API_URL}/events`),
          fetch(`${API_URL}/clubs`),
        ]);

        if (!eventResponse.ok || !clubResponse.ok) {
          throw new Error("Unable to load dashboard data.");
        }

        const eventData = await eventResponse.json();
        const clubData = await clubResponse.json();

        setEvents(Array.isArray(eventData) ? eventData : eventData.events || []);
        setClubs(Array.isArray(clubData) ? clubData : clubData.clubs || []);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const upcomingEvents = events
    .filter((event) => Number(event.date) >= Date.now())
    .sort((a, b) => Number(a.date) - Number(b.date));

  const recentEvents = upcomingEvents.slice(0, 3);
  const featuredClubs = clubs.slice(0, 3);

  const formatDate = (timestamp) => {
    if (!timestamp) return "Date not available";

    return new Date(Number(timestamp)).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getInitials = (name) => {
    return (name || "Student")
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="student-dashboard">
      {/* Sidebar */}
      <aside className="student-sidebar">
        <Link to="/student/dashboard" className="student-brand">
          <div className="student-brand-logo">C</div>
          <div>
            <h2>CCEMS</h2>
            <span>STUDENT PORTAL</span>
          </div>
        </Link>

        <div className="student-nav-label">MENU</div>

        <nav className="student-navigation">
          <a href="#overview" className="student-nav-link active">
            <span>⌂</span>
            Dashboard
          </a>

          <a href="#events" className="student-nav-link">
            <span>▤</span>
            Explore Events
          </a>

          <a href="#clubs" className="student-nav-link">
            <span>◈</span>
            Explore Clubs
          </a>

          <a href="#activities" className="student-nav-link">
            <span>▣</span>
            Activities
          </a>
        </nav>

        <div className="student-sidebar-bottom">
          <div className="student-sidebar-profile">
            <div className="student-avatar">
              {getInitials(user?.name)}
            </div>

            <div className="student-profile-info">
              <strong>{user?.name || "Student"}</strong>
              <span>Student Account</span>
            </div>
          </div>

          <button className="student-logout" onClick={handleLogout}>
            <span>↪</span>
            Logout
          </button>

          <div className="student-sidebar-footer">
            CCEMS · Student Workspace
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="student-main" id="overview">
        {/* Topbar */}
        <header className="student-topbar">
          <div>
            <span className="student-breadcrumb">STUDENT PORTAL / DASHBOARD</span>
            <h2>Dashboard</h2>
          </div>

          <div className="student-topbar-right">
            <div className="student-date">
              {new Date().toLocaleDateString("en-IN", {
                weekday: "short",
                day: "numeric",
                month: "short",
                year: "numeric",
              })}
            </div>

            <div className="student-top-avatar">
              {getInitials(user?.name)}
            </div>
          </div>
        </header>

        {/* Welcome Banner */}
        <section className="student-welcome">
          <div className="student-welcome-content">
            <span className="welcome-tag">YOUR CAMPUS, YOUR COMMUNITY</span>

            <h1>
              Welcome back, {user?.name?.split(" ")[0] || "Student"}!
            </h1>

            <p>
              Discover what's happening on campus. Explore events,
              connect with clubs, and make your college experience memorable.
            </p>

            <a href="#events" className="welcome-button">
              Explore Events <span>→</span>
            </a>
          </div>

          <div className="welcome-decoration">
            <div className="welcome-circle circle-one"></div>
            <div className="welcome-circle circle-two"></div>
            <div className="welcome-symbol">✦</div>
          </div>
        </section>

        {/* Statistics */}
        <section className="student-stats">
          <div className="student-stat-card">
            <div className="stat-icon stat-purple">▤</div>
            <div>
              <span>Total Events</span>
              <h3>{loading ? "—" : events.length}</h3>
              <small>Available on campus</small>
            </div>
          </div>

          <div className="student-stat-card">
            <div className="stat-icon stat-blue">◈</div>
            <div>
              <span>Available Clubs</span>
              <h3>{loading ? "—" : clubs.length}</h3>
              <small>Explore communities</small>
            </div>
          </div>

          <div className="student-stat-card">
            <div className="stat-icon stat-green">✦</div>
            <div>
              <span>Upcoming Events</span>
              <h3>{loading ? "—" : upcomingEvents.length}</h3>
              <small>Coming soon</small>
            </div>
          </div>
        </section>

        {error && (
          <div className="student-error">
            {error} Please check whether your backend server is running.
          </div>
        )}

        {/* Events */}
        <section className="student-content-section" id="events">
          <div className="student-section-heading">
            <div>
              <span className="section-eyebrow">CAMPUS HIGHLIGHTS</span>
              <h2>Upcoming Events</h2>
              <p>Don't miss what's happening around your campus.</p>
            </div>

            <span className="section-count">
              {upcomingEvents.length} events
            </span>
          </div>

          {loading ? (
            <div className="student-empty">Loading events...</div>
          ) : recentEvents.length > 0 ? (
            <div className="student-event-grid">
              {recentEvents.map((event) => (
                <article className="student-event-card" key={event._id}>
                  <div className="event-image">
                    {event.image ? (
                      <img src={event.image} alt={event.title} />
                    ) : (
                      <div className="event-image-placeholder">✦</div>
                    )}

                    <span className="event-category">
                      {event.category || "Campus Event"}
                    </span>
                  </div>

                  <div className="event-card-body">
                    <div className="event-date">
                      <span>▣</span>
                      {formatDate(event.date)}
                    </div>

                    <h3>{event.title}</h3>

                    <p>
                      {event.description || "Join this exciting campus event."}
                    </p>

                    <div className="event-card-details">
                      <span>⌖ {event.venue || "Venue to be announced"}</span>
                      <strong>
                        {Number(event.Fees) > 0
                          ? `₹${event.Fees}`
                          : "Free"}
                      </strong>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="student-empty">
              <span>▤</span>
              <h3>No upcoming events</h3>
              <p>New college events will appear here when available.</p>
            </div>
          )}
        </section>

        {/* Clubs */}
        <section className="student-content-section" id="clubs">
          <div className="student-section-heading">
            <div>
              <span className="section-eyebrow">FIND YOUR COMMUNITY</span>
              <h2>Explore Clubs</h2>
              <p>Discover communities that match your interests.</p>
            </div>

            <span className="section-count">
              {clubs.length} clubs
            </span>
          </div>

          {loading ? (
            <div className="student-empty">Loading clubs...</div>
          ) : featuredClubs.length > 0 ? (
            <div className="student-club-grid">
              {featuredClubs.map((club) => (
                <article className="student-club-card" key={club._id}>
                  <div className="club-card-icon">
                    {club.image ? (
                      <img src={club.image} alt={club.title} />
                    ) : (
                      <span>◈</span>
                    )}
                  </div>

                  <div className="club-card-content">
                    <span className="club-category">
                      {club.category || "Student Community"}
                    </span>

                    <h3>{club.title}</h3>

                    <p>
                      {club.description || "Explore this college community."}
                    </p>

                    <div className="club-card-footer">
                      <span>
                        {Number(club.Fees) > 0
                          ? `Membership fee: ₹${club.Fees}`
                          : "Free membership"}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="student-empty">
              <span>◈</span>
              <h3>No clubs available</h3>
              <p>College clubs will appear here when added by the admin.</p>
            </div>
          )}
        </section>

        {/* Activities */}
        <section className="student-activity-section" id="activities">
          <div>
            <span className="section-eyebrow">STAY INVOLVED</span>
            <h2>Make the Most of Your Campus Life</h2>
            <p>
              Keep checking the dashboard for new events and club
              announcements from your college.
            </p>
          </div>

          <div className="activity-decoration">✦</div>
        </section>

        <footer className="student-footer">
          © {new Date().getFullYear()} CCEMS. College Club & Event Management System.
        </footer>
      </main>
    
    <style>{`
    
* {
  box-sizing: border-box;
}

.student-dashboard {
  min-height: 100vh;
  display: flex;
  background: #f5f6fb;
  color: #1e293b;
  font-family: "Inter", "Segoe UI", sans-serif;
}

/* Sidebar */

.student-sidebar {
  width: 255px;
  min-width: 255px;
  min-height: 100vh;
  position: sticky;
  top: 0;
  height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 28px 19px 18px;
  background: linear-gradient(165deg, #172554, #111827 75%);
  color: white;
}

.student-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  color: white;
  padding: 0 8px 35px;
}

.student-brand-logo {
  width: 43px;
  height: 43px;
  display: grid;
  place-items: center;
  border-radius: 13px;
  background: linear-gradient(135deg, #818cf8, #4f46e5);
  font-size: 23px;
  font-weight: 800;
  box-shadow: 0 6px 20px #6366f155;
}

.student-brand h2 {
  margin: 0;
  font-size: 19px;
  letter-spacing: 1px;
}

.student-brand span {
  display: block;
  margin-top: 4px;
  color: #a5b4fc;
  font-size: 9px;
  letter-spacing: 1.5px;
  font-weight: 700;
}

.student-nav-label {
  padding: 0 12px;
  margin-bottom: 13px;
  color: #64748b;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 2px;
}

.student-navigation {
  display: grid;
  gap: 7px;
}

.student-nav-link {
  min-height: 47px;
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 0 13px;
  border-radius: 10px;
  color: #aab7d0;
  text-decoration: none;
  font-size: 13px;
  font-weight: 600;
  transition: 0.25s ease;
}

.student-nav-link > span {
  width: 20px;
  text-align: center;
  font-size: 19px;
}

.student-nav-link:hover,
.student-nav-link.active {
  color: white;
  background: linear-gradient(100deg, #6366f1, #4f46e5);
  box-shadow: 0 6px 18px #4f46e544;
}

.student-sidebar-bottom {
  margin-top: auto;
}

.student-sidebar-profile {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 16px 5px;
  border-top: 1px solid #ffffff17;
}

.student-avatar,
.student-top-avatar {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  border-radius: 50%;
  background: linear-gradient(135deg, #818cf8, #4f46e5);
  color: white;
  font-weight: 800;
}

.student-avatar {
  width: 39px;
  height: 39px;
  font-size: 13px;
}

.student-profile-info {
  min-width: 0;
}

.student-profile-info strong {
  display: block;
  overflow: hidden;
  color: white;
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.student-profile-info span {
  display: block;
  margin-top: 5px;
  color: #94a3b8;
  font-size: 10px;
}

.student-logout {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 0;
  border-radius: 9px;
  background: #ffffff0d;
  color: #cbd5e1;
  font-size: 13px;
  cursor: pointer;
  transition: 0.2s;
}

.student-logout:hover {
  background: #ef444422;
  color: #fca5a5;
}

.student-logout span {
  font-size: 18px;
}

.student-sidebar-footer {
  margin-top: 20px;
  text-align: center;
  color: #64748b;
  font-size: 9px;
  letter-spacing: 0.5px;
}

/* Main */

.student-main {
  flex: 1;
  min-width: 0;
  padding: 30px 38px;
}

.student-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 28px;
}

.student-breadcrumb {
  color: #818cf8;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 1.6px;
}

.student-topbar h2 {
  margin: 7px 0 0;
  font-size: 23px;
  color: #172554;
}

.student-topbar-right {
  display: flex;
  align-items: center;
  gap: 17px;
}

.student-date {
  color: #64748b;
  font-size: 12px;
}

.student-top-avatar {
  width: 39px;
  height: 39px;
  font-size: 12px;
}

/* Welcome banner */

.student-welcome {
  position: relative;
  min-height: 235px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  overflow: hidden;
  padding: 35px 43px;
  border-radius: 19px;
  background: linear-gradient(110deg, #312e81, #4338ca 65%, #6366f1);
  color: white;
  box-shadow: 0 12px 30px #4338ca25;
}

.student-welcome-content {
  position: relative;
  z-index: 2;
  max-width: 590px;
}

.welcome-tag {
  color: #c7d2fe;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 2px;
}

.student-welcome h1 {
  margin: 15px 0 10px;
  font-size: clamp(25px, 3vw, 35px);
  letter-spacing: -1px;
}

.student-welcome p {
  max-width: 510px;
  color: #e0e7ff;
  font-size: 13px;
  line-height: 1.8;
}

.welcome-button {
  display: inline-flex;
  align-items: center;
  gap: 17px;
  margin-top: 14px;
  padding: 12px 18px;
  border-radius: 9px;
  background: white;
  color: #4338ca;
  text-decoration: none;
  font-size: 12px;
  font-weight: 800;
  transition: 0.25s;
}

.welcome-button:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px #11182733;
}

.welcome-button span {
  font-size: 18px;
}

.welcome-decoration {
  position: absolute;
  width: 300px;
  height: 300px;
  right: 25px;
  top: -35px;
}

.welcome-circle {
  position: absolute;
  border: 1px solid #ffffff30;
  border-radius: 50%;
}

.circle-one {
  width: 250px;
  height: 250px;
  right: 0;
  top: 10px;
}

.circle-two {
  width: 175px;
  height: 175px;
  right: 38px;
  top: 48px;
  background: #ffffff0b;
}

.welcome-symbol {
  position: absolute;
  top: 88px;
  right: 92px;
  color: #ffffffbb;
  font-size: 75px;
}

/* Statistics */

.student-stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 19px;
  margin: 25px 0 37px;
}

.student-stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 21px;
  border: 1px solid #e9eaf2;
  border-radius: 14px;
  background: white;
  box-shadow: 0 4px 15px #17255408;
}

.stat-icon {
  width: 47px;
  height: 47px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  border-radius: 13px;
  font-size: 21px;
}

.stat-purple {
  background: #ede9fe;
  color: #7c3aed;
}

.stat-blue {
  background: #dbeafe;
  color: #2563eb;
}

.stat-green {
  background: #dcfce7;
  color: #16a34a;
}

.student-stat-card span {
  color: #64748b;
  font-size: 11px;
  font-weight: 600;
}

.student-stat-card h3 {
  margin: 5px 0;
  color: #172554;
  font-size: 25px;
}

.student-stat-card small {
  color: #94a3b8;
  font-size: 10px;
}

/* Content sections */

.student-content-section {
  margin-top: 36px;
  scroll-margin-top: 25px;
}

.student-section-heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 15px;
  margin-bottom: 20px;
}

.section-eyebrow {
  color: #818cf8;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 1.7px;
}

.student-section-heading h2,
.student-activity-section h2 {
  margin: 7px 0;
  color: #172554;
  font-size: 21px;
}

.student-section-heading p,
.student-activity-section p {
  margin: 0;
  color: #94a3b8;
  font-size: 12px;
  line-height: 1.7;
}

.section-count {
  padding: 8px 12px;
  border-radius: 20px;
  background: #eef2ff;
  color: #4f46e5;
  font-size: 10px;
  font-weight: 700;
  white-space: nowrap;
}

/* Event cards */

.student-event-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 19px;
}

.student-event-card {
  overflow: hidden;
  border: 1px solid #e9eaf2;
  border-radius: 14px;
  background: white;
  box-shadow: 0 4px 15px #17255408;
  transition: 0.25s ease;
}

.student-event-card:hover,
.student-club-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 25px #17255412;
}

.event-image {
  position: relative;
  height: 155px;
  overflow: hidden;
  background: linear-gradient(135deg, #c7d2fe, #e0e7ff);
}

.event-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.event-image-placeholder {
  display: grid;
  place-items: center;
  width: 100%;
  height: 100%;
  color: #6366f1;
  font-size: 48px;
}

.event-category {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 6px 10px;
  border-radius: 20px;
  background: #ffffffed;
  color: #4338ca;
  font-size: 9px;
  font-weight: 800;
}

.event-card-body {
  padding: 17px;
}

.event-date {
  color: #6366f1;
  font-size: 10px;
  font-weight: 700;
}

.event-date span {
  margin-right: 6px;
}

.event-card-body h3 {
  margin: 11px 0 8px;
  color: #172554;
  font-size: 16px;
}

.event-card-body > p {
  min-height: 40px;
  margin: 0;
  color: #94a3b8;
  font-size: 11px;
  line-height: 1.7;
}

.event-card-details {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 17px;
  padding-top: 13px;
  border-top: 1px solid #f1f2f7;
}

.event-card-details span {
  overflow: hidden;
  color: #64748b;
  font-size: 10px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.event-card-details strong {
  color: #4338ca;
  font-size: 12px;
  white-space: nowrap;
}

/* Club cards */

.student-club-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 19px;
}

.student-club-card {
  display: flex;
  gap: 15px;
  padding: 19px;
  border: 1px solid #e9eaf2;
  border-radius: 14px;
  background: white;
  transition: 0.25s ease;
}

.club-card-icon {
  width: 52px;
  height: 52px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  overflow: hidden;
  border-radius: 13px;
  background: #eef2ff;
  color: #6366f1;
  font-size: 25px;
}

.club-card-icon img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.club-card-content {
  min-width: 0;
}

.club-category {
  color: #818cf8;
  font-size: 9px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.club-card-content h3 {
  margin: 7px 0;
  color: #172554;
  font-size: 15px;
}

.club-card-content p {
  margin: 0;
  color: #94a3b8;
  font-size: 11px;
  line-height: 1.7;
}

.club-card-footer {
  margin-top: 13px;
  padding-top: 10px;
  border-top: 1px solid #f1f2f7;
  color: #64748b;
  font-size: 10px;
}

/* Empty/error states */

.student-empty {
  padding: 35px 20px;
  border: 1px dashed #c7d2fe;
  border-radius: 14px;
  background: white;
  text-align: center;
  color: #64748b;
  font-size: 12px;
}

.student-empty > span {
  color: #818cf8;
  font-size: 30px;
}

.student-empty h3 {
  margin: 10px 0 6px;
  color: #172554;
  font-size: 15px;
}

.student-empty p {
  margin: 0;
}

.student-error {
  margin: 20px 0;
  padding: 14px 17px;
  border: 1px solid #fecaca;
  border-radius: 10px;
  background: #fef2f2;
  color: #b91c1c;
  font-size: 12px;
}

/* Activities */

.student-activity-section {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  overflow: hidden;
  margin-top: 38px;
  padding: 27px 30px;
  border: 1px solid #e0e7ff;
  border-radius: 15px;
  background: linear-gradient(110deg, #eef2ff, #f8faff);
  scroll-margin-top: 25px;
}

.student-activity-section > div:first-child {
  max-width: 580px;
}

.activity-decoration {
  padding-right: 25px;
  color: #a5b4fc;
  font-size: 55px;
}

.student-footer {
  padding: 27px 0 8px;
  color: #94a3b8;
  text-align: center;
  font-size: 10px;
}

/* Responsive */

@media (max-width: 1100px) {
  .student-main {
    padding: 25px;
  }

  .student-event-grid,
  .student-club-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 850px) {
  .student-dashboard {
    display: block;
  }

  .student-sidebar {
    position: relative;
    width: 100%;
    min-width: 0;
    height: auto;
    min-height: auto;
    padding: 16px 20px;
  }

  .student-brand {
    padding: 0 5px 15px;
  }

  .student-navigation {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .student-nav-label,
  .student-sidebar-bottom {
    display: none;
  }

  .student-nav-link {
    min-height: 39px;
    padding: 0 10px;
    font-size: 11px;
  }

  .student-nav-link > span {
    font-size: 15px;
  }

  .student-main {
    padding: 22px;
  }
}

@media (max-width: 600px) {
  .student-main {
    padding: 17px;
  }

  .student-topbar h2 {
    font-size: 20px;
  }

  .student-date {
    display: none;
  }

  .student-welcome {
    min-height: 250px;
    padding: 27px 23px;
  }

  .welcome-decoration {
    opacity: 0.35;
    right: -130px;
  }

  .student-welcome h1 {
    font-size: 26px;
  }

  .student-welcome p {
    font-size: 12px;
  }

  .student-stats {
    grid-template-columns: 1fr;
    gap: 11px;
    margin: 18px 0 30px;
  }

  .student-stat-card {
    padding: 15px;
  }

  .student-event-grid,
  .student-club-grid {
    grid-template-columns: 1fr;
  }

  .student-section-heading {
    align-items: flex-start;
  }

  .student-section-heading h2 {
    font-size: 19px;
  }

  .section-count {
    font-size: 9px;
  }

  .student-activity-section {
    padding: 22px;
  }

  .activity-decoration {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .student-event-card,
  .student-club-card,
  .student-nav-link,
  .welcome-button {
    transition: none;
  }
}



    `}</style>
    </div>
  );
};

export default StudentDashboard;
