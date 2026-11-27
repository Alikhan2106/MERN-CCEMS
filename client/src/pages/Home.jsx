
import React, { useEffect, useMemo, useState } from "react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const EVENTS_ENDPOINT = `${API_URL}/events`;
const CLUBS_ENDPOINT = `${API_URL}/clubs`;


const categories = [
  "All",
  "Technical",
  "Cultural",
  "Sports",
  "Workshop",
  "Seminar",
  "Other",
];

const Home = () => {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [clubs, setClubs] = useState([]);
  const [clubsLoading, setClubsLoading] = useState(true);
  const [clubsError, setClubsError] = useState("");
  const [selectedClub, setSelectedClub] = useState(null);

  // Fetch events from backend
  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(EVENTS_ENDPOINT);

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();

      // Your controller returns a direct array
      setEvents(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Fetch events error:", err);
      setError("Unable to load events. Please try again.");
    } finally {
      setLoading(false);
    }
  };


  const fetchClubs = async () => {
    try {
      setClubsLoading(true);
      setClubsError("");

      const response = await fetch(CLUBS_ENDPOINT);

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();

      setClubs(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Fetch clubs error:", error);
      setClubsError("Unable to load clubs. Please try again.");
    } finally {
      setClubsLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
    fetchClubs();
  }, []);

  // Date formatting (milliseconds timestamp)
  const formatDate = (date) => {
    if (date === undefined || date === null) {
      return "Date TBA";
    }

    const parsedDate = new Date(Number(date));

    if (Number.isNaN(parsedDate.getTime())) {
      return "Invalid Date";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Filter events
  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const query = search.toLowerCase();

      const matchesSearch =
        event.title?.toLowerCase().includes(query) ||
        event.description?.toLowerCase().includes(query) ||
        event.category?.toLowerCase().includes(query) ||
        event.venue?.toLowerCase().includes(query);

      const matchesCategory =
        activeCategory === "All" ||
        event.category?.toLowerCase() === activeCategory.toLowerCase();

      return matchesSearch && matchesCategory;
    });
  }, [events, search, activeCategory]);

  // Upcoming events
  const upcomingEvents = useMemo(() => {
    const today = new Date().setHours(0, 0, 0, 0);

    return filteredEvents
      .filter((event) => Number(event.date) >= today)
      .sort((a, b) => Number(a.date) - Number(b.date));
  }, [filteredEvents]);

  // Featured events: latest events
  const featuredEvents = upcomingEvents.slice(0, 3);

  // Navigate to event details
  const handleRegister = (event) => {
    window.location.href = `/events/${event._id}`;
  };

  const handleRetry = () => {
    fetchEvents();
  };

  return (
    <div className="ccems">

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=Outfit:wght@400;500;600;700;800&display=swap');

        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }

        html {
          scroll-behavior: smooth;
        }

        .ccems {
          min-height: 100vh;
          background: #080f1d;
          color: #f8fafc;
          font-family: 'DM Sans', sans-serif;
          overflow-x: hidden;
        }

        .ccems a {
          text-decoration: none;
          color: inherit;
        }

        .ccems button {
          font-family: inherit;
          cursor: pointer;
        }

        .container {
          width: min(1160px, 90%);
          margin: auto;
        }

        /* NAVBAR */

        .navbar {
          min-height: 78px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 5%;
          background: rgba(8, 15, 29, 0.95);
          border-bottom: 1px solid rgba(255,255,255,0.08);
          position: sticky;
          top: 0;
          z-index: 100;
          backdrop-filter: blur(15px);
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 11px;
          font-family: 'Outfit', sans-serif;
          font-size: 23px;
          font-weight: 800;
          letter-spacing: -1px;
        }

        .logo-icon {
          width: 42px;
          height: 42px;
          display: grid;
          place-items: center;
          background: linear-gradient(135deg,#2563eb,#60a5fa);
          border-radius: 12px;
          font-size: 21px;
          color: white;
        }

        .logo span {
          color: #60a5fa;
        }

        .nav-links {
          display: flex;
          align-items: center;
          gap: 32px;
          color: #a8b4c7;
          font-size: 14px;
          font-weight: 600;
        }

        .nav-links a:hover,
        .footer-links a:hover {
          color: #60a5fa;
          transition: 0.2s;
        }

        .nav-buttons {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .login-btn {
          color: #e2e8f0;
          font-size: 14px;
          font-weight: 600;
          padding: 10px 16px;
        }

        .signup-btn {
          background: #2563eb;
          color: white;
          padding: 11px 19px;
          border-radius: 9px;
          font-size: 14px;
          font-weight: 700;
          transition: 0.25s;
        }

        .signup-btn:hover,
        .primary-btn:hover {
          background: #1d4ed8;
          transform: translateY(-2px);
        }

        /* HERO */

        .hero {
          position: relative;
          padding: 105px 0 90px;
          background:
            radial-gradient(ellipse at 80% 40%,rgba(37,99,235,0.19),transparent 45%),
            radial-gradient(ellipse at 10% 80%,rgba(14,165,233,0.09),transparent 40%);
        }

        .hero-content {
          max-width: 780px;
        }

        .hero-tag {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          padding: 9px 15px;
          border: 1px solid rgba(96,165,250,0.3);
          background: rgba(37,99,235,0.12);
          color: #93c5fd;
          border-radius: 30px;
          font-size: 13px;
          font-weight: 700;
          margin-bottom: 26px;
        }

        .hero-tag span {
          width: 7px;
          height: 7px;
          background: #60a5fa;
          border-radius: 50%;
        }

        .hero h1 {
          font-family: 'Outfit', sans-serif;
          font-size: clamp(42px, 6vw, 70px);
          line-height: 1.08;
          letter-spacing: -2.5px;
          font-weight: 800;
          margin-bottom: 23px;
        }

        .hero h1 span {
          color: #60a5fa;
        }

        .hero p {
          max-width: 610px;
          color: #9caec4;
          font-size: 16px;
          line-height: 1.8;
          margin-bottom: 32px;
        }

        .hero-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 14px;
        }

        .primary-btn {
          background: #2563eb;
          color: white;
          border: none;
          padding: 15px 24px;
          border-radius: 10px;
          font-weight: 700;
          font-size: 14px;
          transition: 0.25s;
        }

        .secondary-btn {
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.13);
          color: #e2e8f0;
          padding: 15px 24px;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 700;
        }

        .secondary-btn:hover {
          border-color: #60a5fa;
        }

        /* STATS */

        .stats {
          display: grid;
          grid-template-columns: repeat(3,1fr);
          gap: 20px;
          padding-bottom: 70px;
        }

        .stat-card {
          background: #101b2d;
          border: 1px solid rgba(255,255,255,0.07);
          padding: 25px;
          border-radius: 15px;
        }

        .stat-card h2 {
          font-family: 'Outfit', sans-serif;
          font-size: 30px;
          color: #60a5fa;
          margin-bottom: 5px;
        }

        .stat-card p {
          color: #94a3b8;
          font-size: 13px;
        }

        /* SECTION */

        .section {
          padding: 65px 0;
        }

        .section-header {
          display: flex;
          align-items: end;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 32px;
        }

        .section-label {
          color: #60a5fa;
          text-transform: uppercase;
          letter-spacing: 2px;
          font-size: 11px;
          font-weight: 800;
          margin-bottom: 11px;
        }

        .section-header h2 {
          font-family: 'Outfit', sans-serif;
          font-size: clamp(28px,4vw,38px);
          letter-spacing: -1px;
        }

        .section-header p {
          color: #94a3b8;
          font-size: 14px;
          margin-top: 9px;
        }

        .view-all {
          color: #60a5fa;
          font-size: 14px;
          font-weight: 700;
          white-space: nowrap;
        }

        /* SEARCH */

        .search-box {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 15px 19px;
          background: #101b2d;
          border: 1px solid #263750;
          border-radius: 12px;
          margin-bottom: 22px;
        }

        .search-box span {
          color: #60a5fa;
          font-size: 20px;
        }

        .search-box input {
          flex: 1;
          background: transparent;
          border: none;
          outline: none;
          color: white;
          font-size: 14px;
          min-width: 0;
        }

        .search-box input::placeholder {
          color: #718096;
        }

        /* CATEGORY */

        .category-list {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 35px;
        }

        .category-btn {
          border: 1px solid #263750;
          background: #101b2d;
          color: #9caec4;
          padding: 10px 18px;
          border-radius: 30px;
          font-size: 13px;
          font-weight: 600;
          transition: 0.2s;
        }

        .category-btn.active,
        .category-btn:hover {
          background: #2563eb;
          color: white;
          border-color: #2563eb;
        }

        /* EVENT CARDS */

        .event-grid {
          display: grid;
          grid-template-columns: repeat(3,minmax(0,1fr));
          gap: 23px;
        }

        .event-card {
          background: #101b2d;
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 16px;
          overflow: hidden;
          transition: 0.3s;
        }

        .event-card:hover {
          transform: translateY(-6px);
          border-color: rgba(96,165,250,0.5);
          box-shadow: 0 15px 40px rgba(0,0,0,0.2);
        }

        .event-image {
          height: 195px;
          position: relative;
          overflow: hidden;
          background: linear-gradient(135deg,#172e50,#2563eb);
        }

        .event-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: 0.4s;
        }

        .event-card:hover .event-image img {
          transform: scale(1.06);
        }

        .image-placeholder {
          height: 100%;
          display: grid;
          place-items: center;
          font-size: 55px;
          color: #bfdbfe;
        }

        .event-badge {
          position: absolute;
          top: 14px;
          left: 14px;
          background: #2563eb;
          color: white;
          padding: 6px 12px;
          border-radius: 30px;
          font-size: 11px;
          font-weight: 700;
        }

        .event-body {
          padding: 21px;
        }

        .event-date {
          color: #60a5fa;
          font-size: 12px;
          font-weight: 700;
          margin-bottom: 12px;
        }

        .event-body h3 {
          font-family: 'Outfit', sans-serif;
          font-size: 20px;
          margin-bottom: 10px;
        }

        .event-description {
          color: #94a3b8;
          font-size: 13px;
          line-height: 1.7;
          min-height: 44px;
          margin-bottom: 17px;
        }

        .event-info {
          display: flex;
          justify-content: space-between;
          gap: 8px;
          color: #a8b4c7;
          font-size: 12px;
          margin-bottom: 18px;
        }

        .event-info span {
          overflow-wrap: anywhere;
        }

        .register-btn {
          width: 100%;
          padding: 12px;
          border: 1px solid rgba(96,165,250,0.35);
          background: rgba(37,99,235,0.12);
          color: #93c5fd;
          border-radius: 9px;
          font-weight: 700;
          font-size: 13px;
          transition: 0.2s;
        }

        .register-btn:hover {
          background: #2563eb;
          color: white;
        }

        /* EMPTY / LOADING */

        .empty-state {
          text-align: center;
          padding: 55px 20px;
          background: #101b2d;
          border: 1px solid #263750;
          border-radius: 15px;
          color: #94a3b8;
          grid-column: 1/-1;
        }

        .empty-state h3 {
          color: white;
          margin-bottom: 10px;
        }

        .empty-state button {
          margin-top: 15px;
        }

        /* CTA */

        .cta {
          margin: 60px 0 80px;
          padding: 55px 35px;
          text-align: center;
          border-radius: 20px;
          background:
            radial-gradient(circle at 80% 20%,rgba(96,165,250,0.25),transparent 40%),
            linear-gradient(120deg,#142c50,#1d4ed8);
          border: 1px solid rgba(147,197,253,0.2);
        }

        .cta h2 {
          font-family: 'Outfit', sans-serif;
          font-size: clamp(28px,4vw,40px);
          margin-bottom: 14px;
        }

        .cta p {
          color: #dbeafe;
          font-size: 14px;
          margin-bottom: 25px;
        }

        .cta a {
          display: inline-block;
          background: white;
          color: #1d4ed8;
          padding: 13px 25px;
          border-radius: 9px;
          font-weight: 800;
          font-size: 14px;
        }

        /* FOOTER */

        .footer {
          background: #060c17;
          border-top: 1px solid rgba(255,255,255,0.08);
          padding: 40px 0;
        }

        .footer-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 20px;
        }

        .footer p {
          color: #718096;
          font-size: 13px;
        }

        .footer-links {
          display: flex;
          gap: 22px;
          color: #94a3b8;
          font-size: 13px;
        }

        /* CLUB SECTION */

.club-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 23px;
}

.club-card {
  overflow: hidden;
  background: #101b2d;
  border: 1px solid rgba(255,255,255,0.08);
  border-radius: 16px;
  transition: 0.3s;
}

.club-card:hover {
  transform: translateY(-6px);
  border-color: rgba(96,165,250,0.5);
}

.club-image {
  height: 180px;
  background: linear-gradient(135deg, #172e50, #2563eb);
}

.club-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.club-content {
  padding: 21px;
}

.club-category {
  display: inline-block;
  padding: 6px 12px;
  background: rgba(37,99,235,0.2);
  color: #93c5fd;
  border-radius: 20px;
  font-size: 11px;
  margin-bottom: 13px;
}

.club-content h3 {
  font-family: 'Outfit', sans-serif;
  font-size: 21px;
  margin-bottom: 10px;
}

.club-content p {
  color: #94a3b8;
  font-size: 13px;
  line-height: 1.7;
  min-height: 45px;
  margin-bottom: 18px;
}

.club-actions {
  display: flex;
  gap: 10px;
}

.club-actions button,
.club-join-btn {
  flex: 1;
  padding: 11px 8px;
  border-radius: 8px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.club-view-btn {
  background: transparent;
  color: #93c5fd;
  border: 1px solid #2563eb;
}

.club-join-btn {
  display: inline-block;
  text-align: center;
  text-decoration: none;
  background: #2563eb;
  color: white;
  border: none;
}

.club-modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 500;
  background: rgba(0,0,0,0.8);
  display: grid;
  place-items: center;
  padding: 20px;
}

.club-modal {
  width: min(520px, 100%);
  background: #101b2d;
  border: 1px solid #263750;
  border-radius: 16px;
  padding: 25px;
  position: relative;
}

.club-modal h2 {
  font-family: 'Outfit', sans-serif;
  margin-bottom: 15px;
}

.club-modal p {
  color: #a8b4c7;
  line-height: 1.8;
  margin-bottom: 15px;
}

.club-close {
  position: absolute;
  right: 18px;
  top: 15px;
  background: transparent;
  border: none;
  color: white;
  font-size: 25px;
}

.club-fee {
  color: #60a5fa;
  font-size: 13px;
  font-weight: 700;
  margin-bottom: 16px;
}

@media(max-width: 900px) {
  .club-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media(max-width: 650px) {
  .club-grid {
    grid-template-columns: 1fr;
  }
}

        /* RESPONSIVE */

        @media(max-width:900px) {
          .nav-links {
            gap: 17px;
          }

          .event-grid {
            grid-template-columns: repeat(2,minmax(0,1fr));
          }
        }

        @media(max-width:650px) {
          .navbar {
            height: auto;
            padding: 15px 5%;
            flex-wrap: wrap;
            gap: 15px;
          }

          .logo {
            font-size: 20px;
          }

          .nav-links {
            order: 3;
            width: 100%;
            justify-content: space-between;
            overflow-x: auto;
            padding: 8px 0;
            gap: 20px;
          }

          .nav-links a {
            white-space: nowrap;
            font-size: 12px;
          }

          .nav-buttons {
            gap: 4px;
          }

          .login-btn {
            padding: 8px;
            font-size: 12px;
          }

          .signup-btn {
            padding: 9px 12px;
            font-size: 12px;
          }

          .hero {
            padding: 75px 0 60px;
          }

          .hero h1 {
            letter-spacing: -1.5px;
          }

          .hero p {
            font-size: 14px;
          }

          .stats {
            grid-template-columns: 1fr;
            gap: 12px;
          }

          .stat-card {
            padding: 18px;
          }

          .event-grid {
            grid-template-columns: 1fr;
          }

          .section-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .cta {
            padding: 40px 20px;
          }

          .footer-content {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>

      {/* NAVBAR */}

      <nav className="navbar">
        <a href="#home" className="logo">
          <div className="logo-icon">✦</div>
          <div>CC<span>EMS</span></div>
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#events">Events</a>
          <a href="#clubs">Clubs</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </div>

        <div className="nav-buttons">
          <a href="/login" className="login-btn">Login</a>
          <a href="/signup" className="signup-btn">Sign Up ↗</a>
        </div>
      </nav>

      {/* HERO */}

      <section className="hero" id="home">
        <div className="container">
          <div className="hero-content">

            <div className="hero-tag">
              <span></span>
              CAMPUS EVENTS • ONE PLATFORM
            </div>

            <h1>
              Your Campus.
              <br />
              Your Events.
              <br />
              <span>Your Experience.</span>
            </h1>

            <p>
              Discover exciting college events, explore new opportunities,
              connect with your campus community and never miss a moment
              worth remembering.
            </p>

            <div className="hero-actions">
              <a href="#events">
                <button className="primary-btn">
                  Explore Events →
                </button>
              </a>

              <a href="/signup">
                <button className="secondary-btn">
                  Get Started
                </button>
              </a>
            </div>

          </div>
        </div>
      </section>

      {/* STATS */}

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
          <h2>{new Set(events.map((event) => event.category).filter(Boolean)).size}</h2>
          <p>Event Categories</p>
        </div>

      </section>

      {/* FEATURED EVENTS */}

      {!loading && !error && featuredEvents.length > 0 && (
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
      )}

      {/* ALL EVENTS */}

      <section className="section container" id="events">

        <div className="section-header">
          <div>
            <div className="section-label">DISCOVER YOUR NEXT EXPERIENCE</div>
            <h2>Explore Events</h2>
            <p>Find events that match your interests.</p>
          </div>

          <a href="#events" className="view-all">
            Explore all events →
          </a>
        </div>

        {/* SEARCH */}

        <div className="search-box">
          <span>⌕</span>

          <input
            type="text"
            placeholder="Search events by title, category or venue..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* CATEGORY FILTER */}

        <div className="category-list">
          {categories.map((category) => (
            <button
              key={category}
              className={`category-btn ${activeCategory === category ? "active" : ""
                }`}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {/* EVENT DISPLAY */}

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

        ) : upcomingEvents.length === 0 ? (
          <div className="empty-state">
            <h3>No Upcoming Events Found</h3>
            <p>Try another search or category.</p>
          </div>

        ) : (
          <div className="event-grid">
            {upcomingEvents.map((event) => (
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

      {/* CLUBS SECTION */}

      <section className="section container" id="clubs">

        <div className="section-header">
          <div>
            <div className="section-label">FIND YOUR COMMUNITY</div>
            <h2>Explore College Clubs</h2>
            <p>
              Discover your interests, connect with students
              and become part of a campus community.
            </p>
          </div>
        </div>

        {clubsLoading ? (
          <div className="empty-state">
            <h3>Loading Clubs...</h3>
            <p>Please wait while we fetch college clubs.</p>
          </div>
        ) : clubsError ? (
          <div className="empty-state">
            <h3>Unable to Load Clubs</h3>
            <p>{clubsError}</p>

            <button
              className="primary-btn"
              onClick={fetchClubs}
            >
              Try Again
            </button>
          </div>
        ) : clubs.length === 0 ? (
          <div className="empty-state">
            <h3>No Clubs Available</h3>
            <p>New clubs will appear here when added by the admin.</p>
          </div>
        ) : (
          <div className="club-grid">

            {clubs.map((club) => (
              <div className="club-card" key={club._id}>

                <div className="club-image">
                  {club.image ? (
                    <img
                      src={club.image}
                      alt={club.title}
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                        e.currentTarget.parentElement.innerHTML =
                          '<div class="image-placeholder">✦</div>';
                      }}
                    />
                  ) : (
                    <div className="image-placeholder">✦</div>
                  )}
                </div>

                <div className="club-content">


                  <span className="club-category">
                    {club.category || "College Club"}
                  </span>

                  <h3>{club.title || "Untitled Club"}</h3>

                  <p>
                    {club.description || "Discover this club and its activities."}
                  </p>
                  <div className="club-fee">
                    {club.Fees === 0
                      ? "Free Membership"
                      : club.Fees != null
                        ? `Membership Fee: ₹${club.Fees}`
                        : "Fee not specified"}
                  </div>

                  <div className="club-actions">

                    <button
                      className="club-view-btn"
                      onClick={() => setSelectedClub(club)}
                    >
                      View Details
                    </button>

                    <a
                      className="club-join-btn"
                      href={`/signup?club=${club._id}`}
                    >
                      Join Club →
                    </a>

                  </div>
                </div>
              </div>
            ))}

          </div>
        )}
      </section>

      {/* CLUB DETAILS MODAL */}

      {selectedClub && (
        <div
          className="club-modal-overlay"
          onClick={() => setSelectedClub(null)}
        >
          <div
            className="club-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="club-close"
              onClick={() => setSelectedClub(null)}
            >
              ×
            </button>

            <span className="club-category">
              {selectedClub.category || "College Club"}
            </span>

            <h2>{selectedClub.title}</h2>

            <p>
              {selectedClub.description ||
                "No club description available."}
            </p>

            <a
              className="club-join-btn"
              href={`/signup?club=${selectedClub._id}`}
            >
              Join This Club →
            </a>
          </div>
        </div>
      )}

      {/* ABOUT */}

      <section className="container" id="about">
        <div className="cta">

          <h2>Make Your College Life Count.</h2>

          <p>
            Discover opportunities, participate in events and create
            unforgettable campus memories with CCEMS.
          </p>

          <a href="/signup">Join the Community →</a>

        </div>
      </section>

      {/* FOOTER */}

      <footer className="footer" id="contact">
        <div className="container footer-content">

          <a href="#home" className="logo">
            <div className="logo-icon">✦</div>
            <div>CC<span>EMS</span></div>
          </a>

          <p>
            © {new Date().getFullYear()} CCEMS. All rights reserved.
          </p>

          <div className="footer-links">
            <a href="#home">Home</a>
            <a href="#events">Events</a>
            <a href="/login">Login</a>
            <a href="/contact">Contact</a>
          </div>

        </div>
      </footer>

    </div>
  );
};


// REUSABLE EVENT CARD

const EventCard = ({ event, formatDate, handleRegister }) => {

  const [imageError, setImageError] = useState(false);

  return (
    <div className="event-card">

      <div className="event-image">

        {event.image && !imageError ? (
          <img
            src={event.image}
            alt={event.title}
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="image-placeholder">✦</div>
        )}

        <span className="event-badge">
          {event.category || "Other"}
        </span>

      </div>

      <div className="event-body">

        <div className="event-date">
          ◷ {formatDate(event.date)}
        </div>

        <h3>{event.title || "Untitled Event"}</h3>

        <p className="event-description">
          {event.description || "Join us and be part of this exciting event."}
        </p>

        <div className="event-info">

          <span>
            📍 {event.venue || "Venue TBA"}
          </span>

          <span>
            {event.Fees === 0
              ? "Free"
              : event.Fees != null
                ? `₹${event.Fees}`
                : "Fee TBA"}
          </span>

        </div>

        <button
          className="register-btn"
          onClick={() => handleRegister(event)}
        >
          Register Now →
        </button>

      </div>

    </div>
  );
};

export default Home;
