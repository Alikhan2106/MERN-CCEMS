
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


  // Reveal sections and cards smoothly as they enter the viewport.
  useEffect(() => {
    const elements = document.querySelectorAll(
      ".ccems .section, .ccems .stat-card, .ccems .cta, .ccems .hero-content"
    );

    if (!("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -35px 0px" }
    );

    elements.forEach((element) => {
      element.classList.add("reveal-on-scroll");
      observer.observe(element);
    });

    return () => observer.disconnect();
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

        /* =========================================================
           CCEMS PREMIUM VISUAL LAYER
           Keeps the existing API, filters, routes and interactions.
        ========================================================= */

        .ccems {
          --accent: #4f8cff;
          --accent-bright: #78adff;
          --surface: rgba(16, 29, 50, 0.78);
          --surface-strong: #101d32;
          --muted: #9aabc2;
          position: relative;
          isolation: isolate;
          background:
            radial-gradient(ellipse at 50% -15%, rgba(37, 99, 235, .19), transparent 48%),
            radial-gradient(ellipse at 100% 48%, rgba(14, 165, 233, .07), transparent 35%),
            #070d18;
            padding-top: 85px;
        }

        .ccems::before {
          content: "";
          position: absolute;
          inset: 0;
          z-index: -1;
          pointer-events: none;
          opacity: .18;
          background-image: radial-gradient(rgba(148, 181, 231, .45) .7px, transparent .7px);
          background-size: 27px 27px;
          mask-image: linear-gradient(to bottom, black, transparent 72%);
        }

        .ccems .container {
          width: min(1220px, 90%);
        }

        .ccems .navbar {
          min-height: 82px;
          padding-inline: max(5%, calc((100% - 1320px) / 2));
          background: rgba(6, 12, 24, .76);
          border-bottom: 1px solid rgba(148, 177, 220, .12);
          box-shadow: 0 10px 40px rgba(0, 0, 0, .12);
          transition: background .3s ease, border-color .3s ease;
        }

        .ccems .logo {
          letter-spacing: -1.2px;
          transition: transform .3s ease;
        }

        .ccems .logo:hover {
          transform: translateY(-2px);
        }

        .ccems .logo-icon {
          width: 44px;
          height: 44px;
          border: 1px solid rgba(255,255,255,.25);
          border-radius: 14px;
          background: linear-gradient(145deg, #73b2ff, #2865e9 58%, #1745b7);
          box-shadow: 0 8px 26px rgba(37, 99, 235, .38), inset 0 1px 0 rgba(255,255,255,.35);
        }

        .ccems .nav-links {
          gap: clamp(17px, 2.2vw, 34px);
        }

        .ccems .nav-links a,
        .ccems .footer-links a {
          position: relative;
          transition: color .25s ease;
        }

        .ccems .nav-links a::after {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          bottom: -9px;
          height: 2px;
          border-radius: 2px;
          background: var(--accent-bright);
          transform: scaleX(0);
          transform-origin: right;
          transition: transform .28s cubic-bezier(.2,.8,.2,1);
        }

        .ccems .nav-links a:hover::after {
          transform: scaleX(1);
          transform-origin: left;
        }

        .ccems .signup-btn,
        .ccems .primary-btn {
          position: relative;
          overflow: hidden;
          border: 1px solid rgba(151, 190, 255, .35);
          background: linear-gradient(135deg, #438bff, #2459dc);
          box-shadow: 0 8px 24px rgba(37, 99, 235, .24), inset 0 1px 0 rgba(255,255,255,.2);
          transition: transform .3s ease, box-shadow .3s ease, filter .3s ease;
        }

        .ccems .signup-btn:hover,
        .ccems .primary-btn:hover {
          background: linear-gradient(135deg, #65a5ff, #3269ec);
          transform: translateY(-3px);
          box-shadow: 0 14px 34px rgba(37, 99, 235, .38);
          filter: saturate(1.12);
        }

        .ccems .hero {
          min-height: 590px;
          display: flex;
          align-items: center;
          padding: clamp(90px, 11vw, 145px) 0 clamp(85px, 10vw, 125px);
          overflow: hidden;
          background:
            radial-gradient(ellipse at 78% 44%, rgba(37, 99, 235, .25), transparent 34%),
            radial-gradient(ellipse at 13% 90%, rgba(14, 165, 233, .12), transparent 38%),
            linear-gradient(180deg, rgba(8, 18, 36, .1), rgba(7, 13, 24, .2));
        }

        .ccems .hero::before,
        .ccems .hero::after {
          content: "";
          position: absolute;
          pointer-events: none;
          border-radius: 50%;
          filter: blur(2px);
        }

        .ccems .hero::before {
          width: 430px;
          height: 430px;
          right: -95px;
          top: 5%;
          border: 1px solid rgba(104, 165, 255, .13);
          box-shadow: 0 0 90px rgba(37, 99, 235, .13), inset 0 0 80px rgba(37, 99, 235, .08);
          animation: ccems-orbit 18s linear infinite;
        }

        .ccems .hero::after {
          width: 230px;
          height: 230px;
          right: 10%;
          top: 24%;
          background: rgba(42, 111, 255, .12);
          filter: blur(70px);
          animation: ccems-float 7s ease-in-out infinite;
        }

        .ccems .hero-content {
          position: relative;
          z-index: 1;
          max-width: 850px;
        }

        .ccems .hero-tag {
          border-color: rgba(111, 169, 255, .34);
          background: rgba(42, 105, 220, .13);
          box-shadow: 0 0 30px rgba(37, 99, 235, .1);
          backdrop-filter: blur(12px);
        }

        .ccems .hero-tag span {
          box-shadow: 0 0 0 5px rgba(96, 165, 250, .1), 0 0 16px #60a5fa;
          animation: ccems-pulse 2s ease-in-out infinite;
        }

        .ccems .hero h1 {
          font-size: clamp(48px, 7.2vw, 86px);
          line-height: 1.015;
          letter-spacing: -4px;
          text-wrap: balance;
          text-shadow: 0 10px 50px rgba(0, 0, 0, .2);
        }

        .ccems .hero h1 span {
          color: transparent;
          background: linear-gradient(100deg, #a7d0ff 0%, #5e9cff 48%, #7a8dff 100%);
          background-clip: text;
          -webkit-background-clip: text;
        }

        .ccems .hero p {
          max-width: 650px;
          font-size: 16px;
          color: #a9bad1;
        }

        .ccems .secondary-btn {
          border-color: rgba(157, 184, 225, .22);
          background: rgba(255,255,255,.045);
          backdrop-filter: blur(12px);
          transition: border-color .3s ease, background .3s ease, transform .3s ease;
        }

        .ccems .secondary-btn:hover {
          border-color: rgba(113, 171, 255, .7);
          background: rgba(49, 103, 196, .14);
          transform: translateY(-3px);
        }

        .ccems .stats {
          position: relative;
          z-index: 2;
          gap: 18px;
          padding-bottom: 76px;
        }

        .ccems .stat-card {
          position: relative;
          overflow: hidden;
          padding: 27px 29px;
          border: 1px solid rgba(142, 177, 229, .13);
          border-radius: 19px;
          background: linear-gradient(145deg, rgba(20, 36, 61, .88), rgba(11, 22, 40, .88));
          box-shadow: 0 18px 45px rgba(0,0,0,.15), inset 0 1px 0 rgba(255,255,255,.035);
          backdrop-filter: blur(16px);
          transition: transform .35s ease, border-color .35s ease, box-shadow .35s ease;
        }

        .ccems .stat-card::after {
          content: "";
          position: absolute;
          width: 130px;
          height: 130px;
          right: -55px;
          top: -65px;
          border-radius: 50%;
          background: rgba(61, 130, 255, .13);
          filter: blur(25px);
        }

        .ccems .stat-card:hover {
          transform: translateY(-7px);
          border-color: rgba(104, 165, 255, .38);
          box-shadow: 0 24px 55px rgba(0,0,0,.24), 0 0 28px rgba(37,99,235,.08);
        }

        .ccems .stat-card h2 {
          position: relative;
          z-index: 1;
          font-size: 35px;
          letter-spacing: -1px;
          background: linear-gradient(100deg, #b5d7ff, #5799ff);
          color: transparent;
          background-clip: text;
          -webkit-background-clip: text;
        }

        .ccems .section {
          padding: 78px 0;
        }

        .ccems .section-header {
          margin-bottom: 36px;
        }

        .ccems .section-label {
          letter-spacing: 2.5px;
          color: #78adff;
        }

        .ccems .section-header h2 {
          font-size: clamp(31px, 4.3vw, 44px);
          letter-spacing: -1.7px;
        }

        .ccems .section-header p {
          color: #9aabc2;
        }

        .ccems .search-box {
          border: 1px solid rgba(133, 168, 220, .18);
          border-radius: 15px;
          background: rgba(15, 28, 48, .78);
          box-shadow: 0 12px 35px rgba(0,0,0,.12), inset 0 1px 0 rgba(255,255,255,.025);
          transition: border-color .3s ease, box-shadow .3s ease, transform .3s ease;
          backdrop-filter: blur(14px);
        }

        .ccems .search-box:focus-within {
          border-color: rgba(96, 165, 250, .7);
          box-shadow: 0 0 0 4px rgba(59, 130, 246, .1), 0 14px 40px rgba(0,0,0,.18);
          transform: translateY(-2px);
        }

        .ccems .category-btn {
          border-color: rgba(133, 168, 220, .17);
          background: rgba(16, 29, 50, .75);
          transition: color .25s ease, background .25s ease, border-color .25s ease, transform .25s ease, box-shadow .25s ease;
        }

        .ccems .category-btn:hover {
          transform: translateY(-2px);
          border-color: rgba(96, 165, 250, .55);
          background: rgba(37, 99, 235, .2);
        }

        .ccems .category-btn.active {
          background: linear-gradient(135deg, #438bff, #2459dc);
          border-color: #4d8dff;
          box-shadow: 0 6px 20px rgba(37, 99, 235, .25);
        }

        .ccems .event-grid,
        .ccems .club-grid {
          gap: 24px;
        }

        .ccems .event-card,
        .ccems .club-card {
          position: relative;
          border: 1px solid rgba(139, 173, 222, .13);
          border-radius: 19px;
          background: linear-gradient(150deg, rgba(18, 33, 56, .96), rgba(10, 20, 36, .98));
          box-shadow: 0 16px 40px rgba(0,0,0,.15), inset 0 1px 0 rgba(255,255,255,.035);
          transition: transform .42s cubic-bezier(.2,.8,.2,1), border-color .35s ease, box-shadow .4s ease;
        }

        .ccems .event-card:hover,
        .ccems .club-card:hover {
          transform: translateY(-9px);
          border-color: rgba(105, 166, 255, .48);
          box-shadow: 0 28px 60px rgba(0,0,0,.28), 0 0 30px rgba(37,99,235,.1);
        }

        .ccems .event-image,
        .ccems .club-image {
          height: 210px;
          background:
            radial-gradient(circle at 70% 20%, rgba(113, 174, 255, .3), transparent 35%),
            linear-gradient(135deg, #142c50, #2459b9 65%, #14284b);
        }

        .ccems .event-image::after,
        .ccems .club-image::after {
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;
          background: linear-gradient(180deg, transparent 55%, rgba(5, 12, 24, .28));
        }

        .ccems .event-image img,
        .ccems .club-image img {
          transition: transform .75s cubic-bezier(.2,.8,.2,1), filter .5s ease;
        }

        .ccems .event-card:hover .event-image img,
        .ccems .club-card:hover .club-image img {
          transform: scale(1.09);
          filter: saturate(1.12);
        }

        .ccems .event-badge {
          z-index: 1;
          border: 1px solid rgba(255,255,255,.22);
          background: rgba(27, 87, 190, .82);
          box-shadow: 0 5px 18px rgba(0,0,0,.2);
          backdrop-filter: blur(12px);
        }

        .ccems .event-body,
        .ccems .club-content {
          padding: 23px;
        }

        .ccems .event-body h3,
        .ccems .club-content h3 {
          letter-spacing: -.45px;
          transition: color .25s ease;
        }

        .ccems .event-card:hover .event-body h3,
        .ccems .club-card:hover .club-content h3 {
          color: #a9ceff;
        }

        .ccems .event-description,
        .ccems .club-content p {
          color: #9aabc2;
        }

        .ccems .event-info {
          color: #b1bfd2;
        }

        .ccems .register-btn,
        .ccems .club-view-btn {
          border: 1px solid rgba(101, 160, 255, .35);
          background: rgba(45, 104, 207, .12);
          transition: background .3s ease, color .3s ease, transform .3s ease, box-shadow .3s ease;
        }

        .ccems .register-btn:hover,
        .ccems .club-view-btn:hover {
          background: linear-gradient(135deg, #438bff, #2459dc);
          color: #fff;
          transform: translateY(-2px);
          box-shadow: 0 9px 22px rgba(37, 99, 235, .22);
        }

        .ccems .club-category {
          border: 1px solid rgba(111, 169, 255, .17);
          background: rgba(37, 99, 235, .15);
        }

        .ccems .club-join-btn {
          border: 1px solid rgba(151, 190, 255, .25);
          background: linear-gradient(135deg, #438bff, #2459dc);
          box-shadow: 0 7px 18px rgba(37, 99, 235, .18);
          transition: transform .3s ease, box-shadow .3s ease, filter .3s ease;
        }

        .ccems .club-join-btn:hover {
          color: #fff;
          transform: translateY(-2px);
          box-shadow: 0 12px 25px rgba(37, 99, 235, .3);
          filter: brightness(1.12);
        }

        .ccems .empty-state {
          border: 1px solid rgba(133, 168, 220, .16);
          border-radius: 19px;
          background: linear-gradient(145deg, rgba(18, 33, 56, .9), rgba(10, 20, 36, .95));
          box-shadow: 0 18px 45px rgba(0,0,0,.13);
        }

        .ccems .cta {
          position: relative;
          overflow: hidden;
          margin: 70px 0 90px;
          padding: clamp(45px, 7vw, 76px) 35px;
          border: 1px solid rgba(147, 197, 253, .25);
          border-radius: 26px;
          background:
            radial-gradient(circle at 85% 15%, rgba(132, 185, 255, .27), transparent 32%),
            radial-gradient(circle at 10% 100%, rgba(14, 165, 233, .17), transparent 38%),
            linear-gradient(120deg, #102342, #1749a2 62%, #153a83);
          box-shadow: 0 30px 80px rgba(0,0,0,.22), inset 0 1px 0 rgba(255,255,255,.08);
        }

        .ccems .cta::before {
          content: "";
          position: absolute;
          width: 320px;
          height: 320px;
          top: -210px;
          left: calc(50% - 160px);
          border: 1px solid rgba(255,255,255,.13);
          border-radius: 50%;
          box-shadow: 0 0 0 35px rgba(255,255,255,.025), 0 0 0 75px rgba(255,255,255,.02);
        }

        .ccems .cta h2,
        .ccems .cta p,
        .ccems .cta a {
          position: relative;
          z-index: 1;
        }

        .ccems .cta a {
          box-shadow: 0 10px 25px rgba(0,0,0,.18);
          transition: transform .3s ease, box-shadow .3s ease;
        }

        .ccems .cta a:hover {
          transform: translateY(-3px);
          box-shadow: 0 16px 35px rgba(0,0,0,.25);
        }

        .ccems .footer {
          background: rgba(4, 9, 18, .88);
          border-top-color: rgba(148, 177, 220, .12);
        }

        .ccems .club-modal-overlay {
          background: rgba(2, 7, 16, .78);
          backdrop-filter: blur(12px);
          animation: ccems-fade-in .25s ease both;
        }

        .ccems .club-modal {
          border: 1px solid rgba(129, 174, 245, .25);
          border-radius: 22px;
          background: linear-gradient(145deg, #142642, #0b172a);
          box-shadow: 0 30px 100px rgba(0,0,0,.48), 0 0 45px rgba(37,99,235,.1);
          animation: ccems-modal-in .35s cubic-bezier(.2,.8,.2,1) both;
        }

        .ccems .club-close {
          width: 36px;
          height: 36px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(148, 177, 220, .16);
          border-radius: 10px;
          background: rgba(255,255,255,.05);
          transition: background .25s ease, transform .25s ease;
        }

        .ccems .club-close:hover {
          background: rgba(37, 99, 235, .35);
          transform: rotate(90deg);
        }

        .ccems .reveal-on-scroll {
          opacity: 0;
          transform: translateY(28px);
          transition: opacity .75s cubic-bezier(.2,.8,.2,1), transform .75s cubic-bezier(.2,.8,.2,1);
        }

        .ccems .reveal-on-scroll.is-visible {
          opacity: 1;
          transform: translateY(0);
        }

        .ccems .hero-content {
          animation: ccems-hero-in .9s cubic-bezier(.2,.8,.2,1) both;
        }

        .ccems .event-card,
        .ccems .club-card {
          animation: ccems-card-in .65s cubic-bezier(.2,.8,.2,1) both;
        }

        .ccems .event-card:nth-child(2),
        .ccems .club-card:nth-child(2) { animation-delay: .08s; }

        .ccems .event-card:nth-child(3),
        .ccems .club-card:nth-child(3) { animation-delay: .16s; }

        @keyframes ccems-hero-in {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes ccems-card-in {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes ccems-fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes ccems-modal-in {
          from { opacity: 0; transform: translateY(18px) scale(.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        @keyframes ccems-float {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(-18px, 22px, 0); }
        }

        @keyframes ccems-orbit {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes ccems-pulse {
          0%, 100% { box-shadow: 0 0 0 5px rgba(96, 165, 250, .1), 0 0 16px #60a5fa; }
          50% { box-shadow: 0 0 0 8px rgba(96, 165, 250, .04), 0 0 24px #60a5fa; }
        }

        @media (max-width: 900px) {
          .ccems .hero { min-height: auto; }
          .ccems .hero::before { right: -220px; }
          .ccems .event-grid,
          .ccems .club-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
          
        @media (max-width: 640px) {
  .ccems .navbar {
    top: 7px;
    width: calc(100% - 20px);
    padding: 11px 14px;
  }

  .ccems {
    padding-top: 70px;
  }
}
        

        @media (max-width: 650px) {
          .ccems .navbar {
            background: rgba(6, 12, 24, .94);
          }

          .ccems .hero {
            padding: 78px 0 70px;
          }

          .ccems .hero h1 {
            font-size: clamp(43px, 12vw, 62px);
            letter-spacing: -2.5px;
          }

          .ccems .hero p {
            font-size: 14px;
          }

          .ccems .stats {
            grid-template-columns: 1fr;
            padding-bottom: 45px;
          }

          .ccems .stat-card {
            padding: 21px 23px;
          }

          .ccems .section {
            padding: 55px 0;
          }

          .ccems .event-grid,
          .ccems .club-grid {
            grid-template-columns: 1fr;
          }

          .ccems .event-image,
          .ccems .club-image {
            height: 220px;
          }

          .ccems .cta {
            margin: 45px 0 60px;
            border-radius: 20px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .ccems *,
          .ccems *::before,
          .ccems *::after {
            scroll-behavior: auto !important;
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: .01ms !important;
          }

          .ccems .reveal-on-scroll {
            opacity: 1;
            transform: none;
          }
        }


/* =========================================================
   CCEMS — FUTURE LUXE EXPERIENCE
   Visual-only enhancement: existing React logic is untouched.
   ========================================================= */
.ccems {
  --lux-bg: #070910;
  --lux-panel: rgba(17, 21, 34, .72);
  --lux-panel-strong: rgba(20, 25, 41, .94);
  --lux-line: rgba(196, 208, 255, .13);
  --lux-text: #f4f5fb;
  --lux-muted: #9ba4bb;
  --lux-cyan: #70e7ff;
  --lux-blue: #6478ff;
  --lux-gold: #d7bd8b;
  position: relative;
  isolation: isolate;
  overflow: hidden;
  color: var(--lux-text);
  background:
    radial-gradient(ellipse at 14% 8%, rgba(65, 83, 190, .19), transparent 34rem),
    radial-gradient(ellipse at 88% 34%, rgba(22, 183, 211, .10), transparent 32rem),
    linear-gradient(180deg, #080a12 0%, #090d18 48%, #070910 100%);
  font-family: Inter, "Segoe UI", sans-serif;
}
.ccems::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  opacity: .19;
  background-image:
    linear-gradient(rgba(143, 169, 255, .10) 1px, transparent 1px),
    linear-gradient(90deg, rgba(143, 169, 255, .10) 1px, transparent 1px);
  background-size: 76px 76px;
  mask-image: linear-gradient(to bottom, #000 0%, transparent 82%);
  animation: lux-grid-drift 34s linear infinite;
}
.ccems::after {
  content: "";
  position: absolute;
  z-index: -1;
  width: 34rem;
  height: 34rem;
  top: 28rem;
  right: -19rem;
  border: 1px solid rgba(112, 231, 255, .12);
  border-radius: 50%;
  box-shadow: 0 0 0 45px rgba(112,231,255,.018), 0 0 0 90px rgba(112,231,255,.014), inset 0 0 90px rgba(100,120,255,.07);
  animation: lux-orbit 28s linear infinite;
  pointer-events: none;
}
.ccems a { color: inherit; }
.ccems .container { position: relative; z-index: 1; }
.ccems .navbar {
  position: fixed;
  top: 14px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1000;

  width: min(calc(100% - 42px), 1380px);
  margin: 0;

  padding: 13px 22px;
  border: 1px solid rgba(197, 211, 255, .14);
  border-radius: 22px;

  background: rgba(8, 11, 21, .78);
  backdrop-filter: blur(24px) saturate(160%);
  -webkit-backdrop-filter: blur(24px) saturate(160%);

  box-shadow: 0 16px 55px rgba(0,0,0,.28);

  transition: background .4s ease, box-shadow .4s ease;
}
  width: min( calc(100% - 42px), 1380px );
  margin: 14px auto 0;
  padding: 13px 22px;
  border: 1px solid rgba(197, 211, 255, .14);
  border-radius: 22px;
  background: rgba(8, 11, 21, .72);
  backdrop-filter: blur(24px) saturate(160%);
  -webkit-backdrop-filter: blur(24px) saturate(160%);
  box-shadow: 0 16px 55px rgba(0,0,0,.28), inset 0 1px rgba(255,255,255,.07);
  transition: background .45s ease, border-color .45s ease, transform .45s cubic-bezier(.2,.8,.2,1);
}
.ccems .navbar:hover { background: rgba(12, 17, 31, .91); border-color: rgba(112,231,255,.28); }
.ccems .logo { letter-spacing: .12em; font-weight: 800; }
.ccems .logo-icon {
  display: grid;
  place-items: center;
  color: #08111d;
  background: linear-gradient(135deg, var(--lux-cyan), #b4c4ff 55%, var(--lux-gold));
  box-shadow: 0 0 25px rgba(112,231,255,.35);
  transform: rotate(0deg);
  transition: transform .65s cubic-bezier(.2,.8,.2,1), box-shadow .45s ease;
}
.ccems .logo:hover .logo-icon { transform: rotate(135deg) scale(1.08); box-shadow: 0 0 34px rgba(112,231,255,.58); }
.ccems .nav-links { gap: 34px; }
.ccems .nav-links a, .ccems .footer-links a {
  color: #aab3c8;
  position: relative;
  transition: color .3s ease;
}
.ccems .nav-links a::after {
  content: "";
  position: absolute;
  left: 0; right: 100%; bottom: -9px;
  height: 1px;
  background: linear-gradient(90deg, var(--lux-cyan), var(--lux-blue));
  box-shadow: 0 0 12px rgba(112,231,255,.7);
  transition: right .35s cubic-bezier(.2,.8,.2,1);
}
.ccems .nav-links a:hover { color: #fff; }
.ccems .nav-links a:hover::after { right: 0; }
.ccems .login-btn, .ccems .signup-btn, .ccems .primary-btn,
.ccems .secondary-btn, .ccems .register-btn, .ccems .club-view-btn,
.ccems .club-join-btn {
  position: relative;
  overflow: hidden;
  isolation: isolate;
  border-radius: 999px;
  transition: transform .35s cubic-bezier(.2,.8,.2,1), box-shadow .35s ease, border-color .35s ease, background .35s ease;
}
.ccems .signup-btn, .ccems .primary-btn, .ccems .register-btn, .ccems .club-join-btn {
  color: #07101b;
  border: 1px solid rgba(177,244,255,.65);
  background: linear-gradient(115deg, #9af0ff 0%, #78caff 42%, #a8b7ff 100%);
  box-shadow: 0 8px 28px rgba(74,174,255,.18), inset 0 1px rgba(255,255,255,.72);
}
.ccems .signup-btn::before, .ccems .primary-btn::before, .ccems .register-btn::before,
.ccems .club-join-btn::before {
  content: "";
  position: absolute;
  z-index: -1;
  top: -80%; bottom: -80%; left: -45%;
  width: 28%;
  transform: rotate(22deg);
  background: rgba(255,255,255,.7);
  filter: blur(9px);
  transition: left .7s cubic-bezier(.2,.8,.2,1);
}
.ccems .signup-btn:hover::before, .ccems .primary-btn:hover::before,
.ccems .register-btn:hover::before, .ccems .club-join-btn:hover::before { left: 130%; }
.ccems .signup-btn:hover, .ccems .primary-btn:hover, .ccems .register-btn:hover,
.ccems .club-join-btn:hover { transform: translateY(-4px); box-shadow: 0 14px 38px rgba(74,174,255,.34), 0 0 0 5px rgba(112,231,255,.07); }
.ccems .login-btn, .ccems .secondary-btn, .ccems .club-view-btn {
  color: #e8edff;
  border: 1px solid rgba(194,207,255,.2);
  background: rgba(255,255,255,.035);
  backdrop-filter: blur(12px);
}
.ccems .login-btn:hover, .ccems .secondary-btn:hover, .ccems .club-view-btn:hover {
  transform: translateY(-3px);
  border-color: rgba(112,231,255,.58);
  background: rgba(112,231,255,.08);
  box-shadow: 0 10px 28px rgba(0,0,0,.2), 0 0 24px rgba(112,231,255,.08);
}

/* Cinematic hero */
.ccems .hero {
  min-height: 710px;
  display: flex;
  align-items: center;
  position: relative;
  overflow: hidden;
  padding: 120px 0 135px;
  background:
    radial-gradient(ellipse at 76% 47%, rgba(54,103,255,.18), transparent 24rem),
    radial-gradient(ellipse at 82% 48%, rgba(65,222,245,.10), transparent 35rem);
}
.ccems .hero::before {
  content: "";
  position: absolute;
  width: min(66vw, 790px);
  aspect-ratio: 1;
  right: -4%;
  top: 50%;
  transform: translateY(-50%);
  border-radius: 50%;
  border: 1px solid rgba(143,196,255,.19);
  background:
    radial-gradient(circle at 50% 50%, rgba(112,231,255,.12), transparent 42%),
    conic-gradient(from 20deg, transparent, rgba(112,231,255,.13), transparent 28%, rgba(122,133,255,.18), transparent 70%);
  box-shadow: 0 0 100px rgba(68,112,255,.13), inset 0 0 90px rgba(112,231,255,.08);
  animation: lux-hero-orb 18s linear infinite;
  pointer-events: none;
}
.ccems .hero::after {
  content: "";
  position: absolute;
  right: 13%;
  top: 50%;
  width: min(43vw, 520px);
  aspect-ratio: 1;
  transform: translateY(-50%);
  border-radius: 50%;
  border: 1px solid rgba(112,231,255,.23);
  box-shadow: 0 0 0 22px rgba(112,231,255,.025), 0 0 0 66px rgba(112,231,255,.018), 0 0 85px rgba(112,231,255,.13);
  animation: lux-pulse-ring 5s ease-in-out infinite;
  pointer-events: none;
}
.ccems .hero .container { width: min(100% - 48px, 1280px); }
.ccems .hero-content { max-width: 760px; position: relative; z-index: 3; animation: lux-hero-enter 1.1s cubic-bezier(.16,1,.3,1) both; }
.ccems .hero-tag {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 10px 16px;
  border: 1px solid rgba(112,231,255,.24);
  border-radius: 999px;
  color: #b9eefa;
  background: rgba(112,231,255,.055);
  box-shadow: inset 0 1px rgba(255,255,255,.06), 0 0 28px rgba(112,231,255,.06);
  letter-spacing: .2em;
  font-size: 10px;
}
.ccems .hero-tag span {
  width: 7px; height: 7px; border-radius: 50%;
  background: #7ff2d0;
  box-shadow: 0 0 0 5px rgba(127,242,208,.10), 0 0 17px #7ff2d0;
  animation: lux-status 2s ease-in-out infinite;
}
.ccems .hero h1 {
  max-width: 850px;
  margin: 30px 0 24px;
  color: #f7f8ff;
  font-size: clamp(3.8rem, 8.2vw, 7.5rem);
  line-height: .96;
  letter-spacing: -.075em;
  font-weight: 800;
  text-wrap: balance;
  text-shadow: 0 12px 55px rgba(0,0,0,.35);
}
.ccems .hero h1 span {
  display: inline-block;
  color: transparent;
  background: linear-gradient(100deg, #8cecff 0%, #aabaff 45%, #e0c99f 100%);
  background-clip: text;
  -webkit-background-clip: text;
  filter: drop-shadow(0 0 24px rgba(112,231,255,.17));
  animation: lux-gradient-flow 7s ease-in-out infinite alternate;
  background-size: 200% 200%;
}
.ccems .hero p {
  max-width: 590px;
  color: #a9b2c8;
  font-size: clamp(1rem, 1.4vw, 1.16rem);
  line-height: 1.9;
}
.ccems .hero-actions { display: flex; flex-wrap: wrap; gap: 14px; margin-top: 34px; }
.ccems .hero-actions button { min-height: 54px; padding: 0 27px; font-weight: 700; letter-spacing: .01em; }

/* Content hierarchy */
.ccems .section { padding-top: 112px; padding-bottom: 30px; }
.ccems .section-header { margin-bottom: 38px; }
.ccems .section-label {
  color: var(--lux-cyan);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: .25em;
}
.ccems .section-header h2, .ccems .cta h2 {
  color: #f4f6ff;
  font-size: clamp(2.1rem, 4vw, 3.65rem);
  line-height: 1.06;
  letter-spacing: -.055em;
  margin: 14px 0;
}
.ccems .section-header p { color: var(--lux-muted); line-height: 1.8; max-width: 620px; }
.ccems .event-grid, .ccems .club-grid { gap: 24px; }
.ccems .event-card, .ccems .club-card {
  position: relative;
  overflow: hidden;
  border: 1px solid var(--lux-line);
  border-radius: 25px;
  background: linear-gradient(145deg, rgba(24,30,48,.88), rgba(11,15,26,.88));
  box-shadow: 0 18px 55px rgba(0,0,0,.22), inset 0 1px rgba(255,255,255,.055);
  transform: translateZ(0);
  transition: transform .65s cubic-bezier(.16,1,.3,1), border-color .45s ease, box-shadow .65s ease, background .45s ease;
}
.ccems .event-card::before, .ccems .club-card::before {
  content: "";
  position: absolute;
  z-index: 2;
  inset: 0;
  border-radius: inherit;
  padding: 1px;
  background: linear-gradient(135deg, rgba(112,231,255,.0), rgba(112,231,255,.4), rgba(190,168,255,.18), transparent 65%);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  opacity: 0;
  transition: opacity .5s ease;
  pointer-events: none;
}
.ccems .event-card:hover, .ccems .club-card:hover {
  transform: translateY(-12px) scale(1.012);
  border-color: rgba(112,231,255,.38);
  box-shadow: 0 32px 80px rgba(0,0,0,.38), 0 0 40px rgba(67,160,255,.10);
}
.ccems .event-card:hover::before, .ccems .club-card:hover::before { opacity: 1; }
.ccems .event-image, .ccems .club-image {
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, #18233c, #101523);
}
.ccems .event-image::after, .ccems .club-image::after {
  content: "";
  position: absolute;
  inset: 35% 0 0;
  background: linear-gradient(transparent, rgba(5,8,16,.62));
  pointer-events: none;
}
.ccems .event-image img, .ccems .club-image img {
  transition: transform 1.15s cubic-bezier(.16,1,.3,1), filter .7s ease;
  filter: saturate(.82) contrast(1.04);
}
.ccems .event-card:hover .event-image img, .ccems .club-card:hover .club-image img {
  transform: scale(1.09);
  filter: saturate(1.12) contrast(1.06);
}
.ccems .event-badge, .ccems .club-category {
  position: relative;
  z-index: 3;
  border: 1px solid rgba(151,227,255,.25);
  border-radius: 999px;
  color: #c9f3ff;
  background: rgba(7,16,30,.72);
  backdrop-filter: blur(14px);
  letter-spacing: .08em;
}
.ccems .event-body, .ccems .club-content { padding: 25px; }
.ccems .event-date { color: var(--lux-cyan); font-size: .82rem; letter-spacing: .04em; }
.ccems .event-body h3, .ccems .club-content h3 {
  color: #f2f5ff;
  font-size: 1.35rem;
  letter-spacing: -.035em;
  margin: 13px 0 10px;
}
.ccems .event-description, .ccems .club-content p { color: #9da8c0; line-height: 1.75; }
.ccems .event-info { border-top: 1px solid rgba(195,208,255,.10); padding-top: 17px; color: #c1c9dc; }
.ccems .register-btn, .ccems .club-join-btn { min-height: 45px; font-weight: 750; }
.ccems .club-view-btn { min-height: 45px; }

/* Search and filters */
.ccems .search-box {
  border: 1px solid rgba(187,204,255,.17);
  border-radius: 18px;
  background: rgba(255,255,255,.045);
  box-shadow: inset 0 1px rgba(255,255,255,.04), 0 12px 35px rgba(0,0,0,.13);
  transition: border-color .35s ease, box-shadow .35s ease, background .35s ease;
}
.ccems .search-box:focus-within {
  border-color: rgba(112,231,255,.6);
  background: rgba(112,231,255,.055);
  box-shadow: 0 0 0 4px rgba(112,231,255,.07), 0 0 35px rgba(112,231,255,.08);
}
.ccems .search-box input { color: #f4f6ff; background: transparent; }
.ccems .category-btn {
  border: 1px solid rgba(187,204,255,.16);
  border-radius: 999px;
  color: #aeb8ce;
  background: rgba(255,255,255,.035);
  transition: all .35s cubic-bezier(.2,.8,.2,1);
}
.ccems .category-btn:hover, .ccems .category-btn.active {
  color: #07101b;
  border-color: transparent;
  background: linear-gradient(110deg, #8cecff, #aabaff);
  box-shadow: 0 7px 24px rgba(112,231,255,.18);
  transform: translateY(-2px);
}
.ccems .empty-state {
  border: 1px solid rgba(187,204,255,.13);
  border-radius: 24px;
  background: rgba(17,22,37,.6);
  color: #aeb8ce;
  padding: 45px 25px;
}

/* Premium call to action and footer */
.ccems .cta {
  position: relative;
  overflow: hidden;
  margin-top: 110px;
  margin-bottom: 110px;
  padding: clamp(38px, 6vw, 78px);
  border: 1px solid rgba(112,231,255,.22);
  border-radius: 32px;
  background:
    radial-gradient(ellipse at 90% 15%, rgba(112,231,255,.18), transparent 24rem),
    radial-gradient(ellipse at 10% 100%, rgba(111,119,255,.18), transparent 28rem),
    linear-gradient(130deg, rgba(21,29,51,.96), rgba(11,16,29,.96));
  box-shadow: 0 30px 90px rgba(0,0,0,.3), inset 0 1px rgba(255,255,255,.08);
}
.ccems .cta::after {
  content: "CCEMS";
  position: absolute;
  right: -2%;
  bottom: -28%;
  color: rgba(255,255,255,.025);
  font-size: clamp(7rem, 19vw, 18rem);
  font-weight: 900;
  letter-spacing: -.1em;
  line-height: 1;
  pointer-events: none;
}
.ccems .cta > * { position: relative; z-index: 1; }
.ccems .footer {
  border-top: 1px solid rgba(187,204,255,.12);
  background: rgba(5,7,13,.65);
  backdrop-filter: blur(20px);
}
.ccems .footer-content { padding-top: 32px; padding-bottom: 32px; }
.ccems .footer p { color: #77829a; }
.ccems .footer-links a:hover { color: var(--lux-cyan); }

/* Modal */
.ccems .club-modal-overlay {
  background: rgba(2,4,10,.78);
  backdrop-filter: blur(16px);
  animation: lux-fade-in .35s ease both;
}
.ccems .club-modal {
  border: 1px solid rgba(112,231,255,.24);
  border-radius: 28px;
  background: linear-gradient(145deg, #171e31, #0b101d);
  box-shadow: 0 35px 110px rgba(0,0,0,.62), 0 0 55px rgba(112,231,255,.09);
  animation: lux-modal-in .55s cubic-bezier(.16,1,.3,1) both;
}
.ccems .club-close { transition: transform .3s ease, color .3s ease, background .3s ease; }
.ccems .club-close:hover { transform: rotate(90deg); color: var(--lux-cyan); }

/* Existing reveal classes now have a more cinematic entrance */
.ccems .section, .ccems .stat-card, .ccems .cta, .ccems .hero-content {
  transition: opacity .9s ease, transform 1s cubic-bezier(.16,1,.3,1), filter .9s ease;
}
.ccems .section.reveal-on-scroll:not(.is-visible), .ccems .stat-card:not(.is-visible), .ccems .cta:not(.is-visible) {
  opacity: 0;
  transform: translateY(42px) scale(.985);
  filter: blur(5px);
}
.ccems .section.reveal-on-scroll.is-visible, .ccems .stat-card.is-visible, .ccems .cta.is-visible {
  opacity: 1;
  transform: translateY(0) scale(1);
  filter: blur(0);
}
.ccems .event-card, .ccems .club-card { animation: lux-card-arrive .8s cubic-bezier(.16,1,.3,1) both; }
.ccems .event-card:nth-child(2), .ccems .club-card:nth-child(2) { animation-delay: .08s; }
.ccems .event-card:nth-child(3), .ccems .club-card:nth-child(3) { animation-delay: .16s; }
.ccems .event-card:nth-child(4), .ccems .club-card:nth-child(4) { animation-delay: .24s; }

@keyframes lux-grid-drift { to { background-position: 76px 76px; } }
@keyframes lux-orbit { to { transform: rotate(360deg); } }
@keyframes lux-hero-orb { to { transform: translateY(-50%) rotate(360deg); } }
@keyframes lux-pulse-ring {
  0%, 100% { opacity: .55; transform: translateY(-50%) scale(.96); }
  50% { opacity: 1; transform: translateY(-50%) scale(1.04); }
}
@keyframes lux-status { 0%,100% { box-shadow: 0 0 0 5px rgba(127,242,208,.08), 0 0 12px #7ff2d0; } 50% { box-shadow: 0 0 0 9px rgba(127,242,208,.02), 0 0 23px #7ff2d0; } }
@keyframes lux-gradient-flow { from { background-position: 0% 50%; } to { background-position: 100% 50%; } }
@keyframes lux-hero-enter { from { opacity: 0; transform: translate3d(0,35px,0); filter: blur(8px); } to { opacity: 1; transform: translate3d(0,0,0); filter: blur(0); } }
@keyframes lux-card-arrive { from { opacity: 0; transform: translateY(24px) scale(.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
@keyframes lux-fade-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes lux-modal-in { from { opacity: 0; transform: translateY(24px) scale(.96); } to { opacity: 1; transform: translateY(0) scale(1); } }

@media (max-width: 900px) {
  .ccems .hero { min-height: 620px; padding: 100px 0; }
  .ccems .hero::before { width: 70vw; right: -25%; opacity: .7; }
  .ccems .hero::after { right: -10%; opacity: .55; }
  .ccems .nav-links { gap: 18px; }
  .ccems .section { padding-top: 82px; }
}
@media (max-width: 640px) {
  .ccems .navbar { top: 7px; width: calc(100% - 20px); margin-top: 7px; padding: 11px 14px; border-radius: 16px; }
  .ccems .hero { min-height: 600px; padding: 88px 0 95px; }
  .ccems .hero .container { width: calc(100% - 38px); }
  .ccems .hero h1 { font-size: clamp(3.35rem, 16vw, 5rem); }
  .ccems .hero::before { width: 105vw; right: -65%; top: 58%; opacity: .48; }
  .ccems .hero::after { width: 70vw; right: -36%; top: 58%; opacity: .42; }
  .ccems .hero-actions { gap: 10px; }
  .ccems .hero-actions button { min-height: 49px; padding: 0 19px; }
  .ccems .section { padding-top: 68px; }
  .ccems .event-grid, .ccems .club-grid { gap: 17px; }
  .ccems .event-card, .ccems .club-card { border-radius: 20px; }
  .ccems .event-body, .ccems .club-content { padding: 20px; }
  .ccems .cta { margin-top: 70px; margin-bottom: 70px; border-radius: 24px; }
}
@media (prefers-reduced-motion: reduce) {
  .ccems *, .ccems *::before, .ccems *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
    transition-duration: .01ms !important;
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
          <a href="/admin/dashboard" className="login-btn">Dashboard</a>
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
