
import React, { useEffect, useMemo, useState } from "react";
import "./Home.css";

import Navbar from "../components/home/Navbar";
import Hero from "../components/home/Hero";
import Stats from "../components/home/Stats";
import FeaturedEvents from "../components/home/FeaturedEvents";
import EventsSection from "../components/home/EventsSection";
import ClubsSection from "../components/home/ClubsSection";
import AboutSection from "../components/home/AboutSection";
import Footer from "../components/home/Footer";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const EVENTS_ENDPOINT = `${API_URL}/events`;
const CLUBS_ENDPOINT = `${API_URL}/clubs`;

const Home = () => {
  // EVENTS STATE
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // CLUBS STATE
  const [clubs, setClubs] = useState([]);
  const [clubsLoading, setClubsLoading] = useState(true);
  const [clubsError, setClubsError] = useState("");
  const [selectedClub, setSelectedClub] = useState(null);

  // FETCH EVENTS
  const fetchEvents = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(EVENTS_ENDPOINT);

      if (!response.ok) {
        throw new Error("Failed to fetch events.");
      }

      const data = await response.json();

      setEvents(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Events fetch error:", err);
      setError(err.message || "Unable to load events.");
    } finally {
      setLoading(false);
    }
  };

  // FETCH CLUBS
  const fetchClubs = async () => {
    try {
      setClubsLoading(true);
      setClubsError("");

      const response = await fetch(CLUBS_ENDPOINT);

      if (!response.ok) {
        throw new Error("Failed to fetch clubs.");
      }

      const data = await response.json();

      setClubs(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Clubs fetch error:", err);
      setClubsError(err.message || "Unable to load clubs.");
    } finally {
      setClubsLoading(false);
    }
  };

  // INITIAL API REQUESTS
  useEffect(() => {
    fetchEvents();
    fetchClubs();
  }, []);

  // SCROLL REVEAL ANIMATION
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("active");
          } else {
            // Remove the class when leaving the viewport.
            // This allows the animation to replay in either direction.
            entry.target.classList.remove("active");
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    const elements = document.querySelectorAll(
      ".ccems .section, .ccems .stat-card, .ccems .cta, .ccems .hero-content"
    );

    elements.forEach((element) => {
      element.classList.add("reveal");
      observer.observe(element);
    });

    return () => observer.disconnect();
  }, [events, clubs, loading, clubsLoading]);

  // DATE FORMATTER
  const formatDate = (date) => {
    if (!date) return "Date TBA";

    const parsedDate = new Date(Number(date));

    if (Number.isNaN(parsedDate.getTime())) {
      return "Date TBA";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // UPCOMING EVENTS
  const upcomingEvents = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return events
      .filter((event) => {
        const eventDate = Number(event.date);
        return Number.isFinite(eventDate) && eventDate >= today.getTime();
      })
      .sort((a, b) => Number(a.date) - Number(b.date));
  }, [events]);

  // FILTER EVENTS BY SEARCH AND CATEGORY
  const filteredEvents = useMemo(() => {
    return upcomingEvents.filter((event) => {
      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        !searchText ||
        event.title?.toLowerCase().includes(searchText) ||
        event.description?.toLowerCase().includes(searchText) ||
        event.category?.toLowerCase().includes(searchText) ||
        event.venue?.toLowerCase().includes(searchText);

      const matchesCategory =
        activeCategory === "All" ||
        event.category?.toLowerCase() === activeCategory.toLowerCase();

      return matchesSearch && matchesCategory;
    });
  }, [upcomingEvents, search, activeCategory]);

  // FEATURED EVENTS
  const featuredEvents = useMemo(
    () => upcomingEvents.slice(0, 3),
    [upcomingEvents]
  );

  // REGISTER / EVENT DETAILS
  const handleRegister = (event) => {
    window.location.href = `/events/${event._id}`;
  };

  return (
    <div className="ccems">
      <Navbar />

      <Hero />

      <Stats
        events={events}
        upcomingEvents={upcomingEvents}
      />

      {!loading && !error && (
        <FeaturedEvents
          featuredEvents={featuredEvents}
          formatDate={formatDate}
          handleRegister={handleRegister}
        />
      )}

      <EventsSection
        search={search}
        setSearch={setSearch}
        activeCategory={activeCategory}
        setActiveCategory={setActiveCategory}
        loading={loading}
        error={error}
        filteredEvents={filteredEvents}
        formatDate={formatDate}
        handleRegister={handleRegister}
        handleRetry={fetchEvents}
      />

      <ClubsSection
        clubs={clubs}
        clubsLoading={clubsLoading}
        clubsError={clubsError}
        fetchClubs={fetchClubs}
        selectedClub={selectedClub}
        setSelectedClub={setSelectedClub}
      />

      <AboutSection />

      <Footer />
    </div>
  );
};

export default Home;
