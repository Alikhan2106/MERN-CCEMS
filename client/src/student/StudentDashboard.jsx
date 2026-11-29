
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
  const [myRegistrations, setMyRegistrations] = useState([]);
  const [registeringEvent, setRegisteringEvent] = useState(null);
  const [registrationMessage, setRegistrationMessage] = useState("");
  const [registrationError, setRegistrationError] = useState("");
  const [cancellingEvent, setCancellingEvent] = useState(null);
  const [myClubs, setMyClubs] = useState([]);
  const [joiningClub, setJoiningClub] = useState(null);
  const [membershipMessage, setMembershipMessage] = useState("");
  const [membershipError, setMembershipError] = useState("");
  const [leavingClub, setLeavingClub] = useState(null);
  const [showAllPanel, setShowAllPanel] = useState(false);
  const [allPanelType, setAllPanelType] = useState("events");
  const [panelSearch, setPanelSearch] = useState("");
  const [coordinatorApplications, setCoordinatorApplications] = useState([]);
  const [selectedCoordinatorClub, setSelectedCoordinatorClub] = useState("");
  const [applyingCoordinator, setApplyingCoordinator] = useState(false);
  const [coordinatorMessage, setCoordinatorMessage] = useState("");
  const [coordinatorError, setCoordinatorError] = useState("");


  const fetchMyRegistrations = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setRegistrationError("Please log in again to view your registrations.");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/registrations/my`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch registrations.");
      }

      setMyRegistrations(Array.isArray(data) ? data : []);
    } catch (err) {
      setRegistrationError(err.message);
    }
  };


  const handleRegister = async (eventId) => {
    const token = localStorage.getItem("token");

    if (!token) {
      setRegistrationError("Please log in again.");
      return;
    }

    try {
      setRegisteringEvent(eventId);
      setRegistrationMessage("");
      setRegistrationError("");

      const response = await fetch(
        `${API_URL}/registrations/${eventId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      setRegistrationMessage(data.message || "Registration successful!");

      await fetchMyRegistrations();
    } catch (err) {
      setRegistrationError(err.message);
    } finally {
      setRegisteringEvent(null);
    }
  };

  const handleCancelRegistration = async (eventId) => {
    const token = localStorage.getItem("token");

    if (!token) {
      setRegistrationError("Please log in again.");
      return;
    }

    try {
      setCancellingEvent(eventId);
      setRegistrationMessage("");
      setRegistrationError("");

      const response = await fetch(
        `${API_URL}/registrations/${eventId}/cancel`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Cancellation failed.");
      }

      setRegistrationMessage(
        data.message || "Registration cancelled successfully!"
      );

      await fetchMyRegistrations();
    } catch (err) {
      setRegistrationError(err.message);
    } finally {
      setCancellingEvent(null);
    }
  };

  const fetchMyClubs = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/memberships/my-requests`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch membership requests");
      }

      setMyClubs(Array.isArray(data) ? data : []);
    } catch (err) {
      setMembershipError(err.message);
    }
  };

  const fetchCoordinatorApplications = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/coordinators/my-applications`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to fetch coordinator applications"
        );
      }

      setCoordinatorApplications(Array.isArray(data) ? data : []);
    } catch (err) {
      setCoordinatorError(err.message);
    }
  };

  const handleCoordinatorApplication = async (e) => {
    e.preventDefault();

    if (!selectedCoordinatorClub) {
      setCoordinatorError("Please select a club.");
      return;
    }

    try {
      setApplyingCoordinator(true);
      setCoordinatorMessage("");
      setCoordinatorError("");

      const token = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/coordinators/apply`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          clubId: selectedCoordinatorClub,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to submit coordinator application"
        );
      }

      setCoordinatorMessage(
        data.message || "Coordinator application submitted successfully."
      );

      setSelectedCoordinatorClub("");

      await fetchCoordinatorApplications();
    } catch (err) {
      setCoordinatorError(err.message);
    } finally {
      setApplyingCoordinator(false);
    }
  };

  const handleJoinClub = async (clubId) => {
    try {
      setJoiningClub(clubId);
      setMembershipMessage("");
      setMembershipError("");

      const token = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/memberships/${clubId}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to submit membership request");
      }

      setMembershipMessage(
        data.message || "Your membership request has been submitted."
      );

      await fetchMyClubs();
    } catch (err) {
      setMembershipError(err.message);
    } finally {
      setJoiningClub(null);
    }
  };

  const handleLeaveClub = async (clubId) => {
    const confirmed = window.confirm(
      "Are you sure you want to leave this club?"
    );

    if (!confirmed) return;

    try {
      setLeavingClub(clubId);
      setMembershipMessage("");
      setMembershipError("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/memberships/${clubId}/leave`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to leave club");
      }

      setMembershipMessage(data.message);
      await fetchMyClubs();
    } catch (err) {
      setMembershipError(err.message);
    } finally {
      setLeavingClub(null);
    }
  };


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
    fetchMyRegistrations();
    fetchMyClubs();
    fetchCoordinatorApplications();

  }, []);

  const upcomingEvents = events
    .filter((event) => Number(event.date) >= Date.now())
    .sort((a, b) => Number(a.date) - Number(b.date));

  const recentEvents = upcomingEvents.slice(0, 3);
  const featuredClubs = clubs.slice(0, 3);
  const registeredEventIds = new Set(
    myRegistrations
      .filter((registration) => registration.status === "registered")
      .map((registration) => registration.event?._id)
  );
  const membershipByClub = new Map(
    myClubs
      .filter((membership) => membership.club)
      .map((membership) => [
        membership.club._id,
        membership,
      ])
  );

  const joinedClubIds = new Set(
    myClubs
      .filter(
        (membership) =>
          membership.status === "joined" && membership.club
      )
      .map((membership) => membership.club._id)
  );

  const getMembershipStatus = (clubId) => {
    return membershipByClub.get(clubId)?.status || null;
  };

  const getMembershipLabel = (status) => {
    const labels = {
      pending: "Request Pending",
      joined: "Joined",
      rejected: "Request Rejected",
      left: "Previously Left",
    };

    return labels[status] || "Not a Member";
  };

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

  const openAllPanel = (type) => {
    setAllPanelType(type);
    setPanelSearch("");
    setShowAllPanel(true);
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

        <a href="#my-events" className="student-nav-link">
          <span>✓</span>
          My Events
        </a>
        <a href="#my-clubs" className="student-nav-link">
          <span>◈</span>
          My Clubs
        </a>
        <a href="#coordinator-application" className="student-nav-link">
          <span>♛</span>
          Become Coordinator
        </a>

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

          <button className="student-homepage">
            <a href="/">Home Page</a>
          </button>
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
        {registrationMessage && (
          <div className="student-registration-success">
            {registrationMessage}
          </div>
        )}

        {registrationError && (
          <div className="student-error">
            {registrationError}
          </div>
        )}

        {membershipMessage && (
          <div className="membership-success">{membershipMessage}</div>
        )}

        {membershipError && (
          <div className="membership-error">{membershipError}</div>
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


                    <button
                      className={`student-register-btn ${registeredEventIds.has(event._id) ? "registered" : ""
                        }`}
                      disabled={
                        registeredEventIds.has(event._id) ||
                        registeringEvent === event._id
                      }
                      onClick={() => handleRegister(event._id)}
                    >
                      {registeredEventIds.has(event._id)
                        ? "✓ Registered"
                        : registeringEvent === event._id
                          ? "Registering..."
                          : "Register Now →"}
                    </button>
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
        {upcomingEvents.length > 3 && (
          <div className="student-see-all-wrapper">
            <button
              className="student-see-all-btn"
              onClick={() => openAllPanel("events")}
            >
              See All Events <span>↗</span>
            </button>
          </div>
        )}

        {/* My Registered Events */}
        <section className="student-content-section" id="my-events">
          <div className="student-section-heading">
            <div>
              <span className="section-eyebrow">YOUR ACTIVITIES</span>
              <h2>My Registered Events</h2>
              <p>Events you have successfully registered for.</p>
            </div>

            <span className="section-count">
              {myRegistrations.length} registered
            </span>
          </div>

          {myRegistrations.length > 0 ? (
            <div className="student-event-grid">
              {myRegistrations.map((registration) => {
                const event = registration.event;

                if (!event) return null;

                return (
                  <article
                    className="student-event-card"
                    key={registration._id}
                  >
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
                        {formatDate(event.date)}
                      </div>

                      <h3>{event.title}</h3>

                      <p>
                        {event.description || "Registered campus event."}
                      </p>

                      <div className="registered-status">
                        ✓ Registration Confirmed
                      </div>

                      <button
                        className="student-cancel-btn"
                        disabled={cancellingEvent === event._id}
                        onClick={() => handleCancelRegistration(event._id)}
                      >
                        {cancellingEvent === event._id
                          ? "Cancelling..."
                          : "Cancel Registration"}
                      </button>

                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="student-empty">
              <span>▤</span>
              <h3>No registered events yet</h3>
              <p>Register for an upcoming event to see it here.</p>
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
                    <button
                      className={`student-join-btn ${getMembershipStatus(club._id) === "joined" ? "joined" : ""
                        }`}
                      onClick={() => handleJoinClub(club._id)}
                      disabled={
                        ["joined", "pending"].includes(getMembershipStatus(club._id)) ||
                        joiningClub === club._id
                      }
                    >
                      {joiningClub === club._id
                        ? "Submitting..."
                        : getMembershipStatus(club._id) === "joined"
                          ? "✓ Joined"
                          : getMembershipStatus(club._id) === "pending"
                            ? "Request Pending"
                            : getMembershipStatus(club._id) === "rejected"
                              ? "Apply Again"
                              : getMembershipStatus(club._id) === "left"
                                ? "Rejoin Club"
                                : "Join Club"}
                    </button>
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
        {clubs.length > 3 && (
          <div className="student-see-all-wrapper">
            <button
              className="student-see-all-btn"
              onClick={() => openAllPanel("clubs")}
            >
              Explore All Clubs <span>↗</span>
            </button>
          </div>
        )}
        <section className="student-content-section" id="my-clubs">
          <div className="student-section-heading">
            <div>
              <span className="section-eyebrow">YOUR COMMUNITIES</span>
              <h2>My Club Requests</h2>
              <p>Track your club membership applications and memberships.</p>
            </div>

            <span className="section-count">
              {myClubs.length} Requests
            </span>
          </div>

          {myClubs.filter((membership) => membership.club).length === 0 ? (
            <div className="student-empty">
              <h3>No club requests yet</h3>
              <p>Explore available clubs and submit a membership request.</p>
            </div>
          ) : (
            <div className="student-club-grid">
              {myClubs.map((membership) => {
                const club = membership.club;

                if (!club) return null;

                return (
                  <article className="student-club-card" key={membership._id}>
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
                        <strong>
                          Membership Status: {getMembershipLabel(membership.status)}
                        </strong>
                      </div>

                      {membership.status === "joined" && (
                        <div className="my-club-actions">
                          <button className="student-join-btn joined" disabled>
                            ✓ Membership Active
                          </button>

                          <button
                            className="student-leave-btn"
                            onClick={() => handleLeaveClub(club._id)}
                            disabled={leavingClub === club._id}
                          >
                            {leavingClub === club._id
                              ? "Leaving..."
                              : "Leave Club"}
                          </button>
                        </div>
                      )}

                      {membership.status === "pending" && (
                        <button className="student-join-btn" disabled>
                          ⏳ Waiting for Coordinator Approval
                        </button>
                      )}

                      {membership.status === "rejected" && (
                        <button
                          className="student-join-btn"
                          onClick={() => handleJoinClub(club._id)}
                          disabled={joiningClub === club._id}
                        >
                          {joiningClub === club._id
                            ? "Submitting..."
                            : "Apply Again"}
                        </button>
                      )}

                      {membership.status === "left" && (
                        <button
                          className="student-join-btn"
                          onClick={() => handleJoinClub(club._id)}
                          disabled={joiningClub === club._id}
                        >
                          {joiningClub === club._id
                            ? "Submitting..."
                            : "Rejoin Club"}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Become a Club Coordinator */}
        <section className="student-content-section" id="coordinator-application">
          <div className="student-section-heading">
            <div>
              <span className="section-eyebrow">LEAD YOUR COMMUNITY</span>
              <h2>Become a Club Coordinator</h2>
              <p>
                Apply to manage a college club and help organize its activities.
              </p>
            </div>

            <span className="section-count">
              {coordinatorApplications.length} Applications
            </span>
          </div>

          <div className="coordinator-application-box">
            <div className="coordinator-application-info">
              <div className="coordinator-application-icon">♛</div>

              <div>
                <h3>Apply for a Coordinator Position</h3>
                <p>
                  Select a club and submit your application.
                  The college administrator will review your request.
                </p>
              </div>
            </div>

            <form
              className="coordinator-application-form"
              onSubmit={handleCoordinatorApplication}
            >
              <select
                value={selectedCoordinatorClub}
                onChange={(e) => setSelectedCoordinatorClub(e.target.value)}
                required
              >
                <option value="">Select a club</option>

                {clubs.map((club) => (
                  <option key={club._id} value={club._id}>
                    {club.title}
                  </option>
                ))}
              </select>

              <button type="submit" disabled={applyingCoordinator}>
                {applyingCoordinator ? "Submitting..." : "Apply Now →"}
              </button>
            </form>

            {coordinatorMessage && (
              <div className="coordinator-success">
                {coordinatorMessage}
              </div>
            )}

            {coordinatorError && (
              <div className="coordinator-error">
                {coordinatorError}
              </div>
            )}
          </div>

          <div className="coordinator-history">
            <h3>My Coordinator Applications</h3>

            {coordinatorApplications.length === 0 ? (
              <div className="student-empty">
                <h3>No coordinator applications</h3>
                <p>Your submitted applications will appear here.</p>
              </div>
            ) : (
              <div className="coordinator-application-list">
                {coordinatorApplications.map((application) => (
                  <article
                    className="coordinator-application-card"
                    key={application._id}
                  >
                    <div>
                      <span className="club-category">
                        COORDINATOR APPLICATION
                      </span>

                      <h4>{application.club?.title || "Club unavailable"}</h4>

                      <p>
                        Applied on:{" "}
                        {application.createdAt
                          ? new Date(application.createdAt).toLocaleDateString("en-IN")
                          : "Date unavailable"}
                      </p>

                      {application.status === "rejected" &&
                        application.rejectionReason && (
                          <p className="coordinator-rejection-reason">
                            Reason: {application.rejectionReason}
                          </p>
                        )}
                    </div>

                    <span
                      className={`coordinator-status coordinator-status-${application.status}`}
                    >
                      {application.status?.toUpperCase() || "UNKNOWN"}
                    </span>
                  </article>
                ))}
              </div>
            )}
          </div>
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

        {showAllPanel && (
          <div
            className="student-modal-overlay"
            onClick={() => setShowAllPanel(false)}
          >
            <div
              className="student-modal-panel"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="student-modal-header">
                <div>
                  <span className="section-eyebrow">
                    DISCOVER CCEMS
                  </span>

                  <h2>
                    {allPanelType === "events"
                      ? "Explore All Events"
                      : "Explore All Clubs"}
                  </h2>

                  <p>
                    {allPanelType === "events"
                      ? "Discover and register for upcoming college events."
                      : "Find your community and become a member."}
                  </p>
                </div>

                <button
                  className="student-modal-close"
                  onClick={() => setShowAllPanel(false)}
                  aria-label="Close panel"
                >
                  ✕
                </button>
              </div>

              <div className="student-modal-toolbar">
                <input
                  type="search"
                  placeholder={
                    allPanelType === "events"
                      ? "Search events..."
                      : "Search clubs..."
                  }
                  value={panelSearch}
                  onChange={(e) => setPanelSearch(e.target.value)}
                />

                <span>
                  {allPanelType === "events"
                    ? upcomingEvents.filter((event) =>
                      event.title.toLowerCase().includes(panelSearch.toLowerCase())
                    ).length
                    : clubs.filter((club) =>
                      club.title.toLowerCase().includes(panelSearch.toLowerCase())
                    ).length
                  } results
                </span>
              </div>

              <div className="student-modal-content">
                {allPanelType === "events" ? (
                  (() => {
                    const filteredEvents = upcomingEvents.filter((event) =>
                      `${event.title} ${event.category || ""} ${event.venue || ""}`
                        .toLowerCase()
                        .includes(panelSearch.toLowerCase())
                    );

                    return filteredEvents.length === 0 ? (
                      <div className="student-modal-empty">
                        <h3>No events found</h3>
                        <p>Try searching with a different keyword.</p>
                      </div>
                    ) : (
                      <div className="student-modal-grid">
                        {filteredEvents.map((event) => (
                          <article
                            className="student-modal-card"
                            key={event._id}
                          >
                            {event.image ? (
                              <img src={event.image} alt={event.title} />
                            ) : (
                              <div className="student-modal-image-placeholder">
                                EVENT
                              </div>
                            )}

                            <div className="student-modal-card-body">
                              <span className="club-category">
                                {event.category || "College Event"}
                              </span>

                              <h3>{event.title}</h3>

                              <p>{event.description || "Explore this college event."}</p>

                              <div className="student-modal-meta">
                                <span>📅 {formatDate(event.date)}</span>
                                <span>📍 {event.venue || "College Campus"}</span>
                                <span>
                                  {Number(event.Fees) > 0
                                    ? `₹${event.Fees}`
                                    : "Free"}
                                </span>
                              </div>

                              <button
                                className="student-register-btn"
                                onClick={() => handleRegister(event._id)}
                                disabled={registeredEventIds.has(event._id) || registeringEvent === event._id}
                              >
                                {registeringEvent === event._id
                                  ? "Registering..."
                                  : registeredEventIds.has(event._id)
                                    ? "Registered"
                                    : "Register Now"}
                              </button>
                            </div>
                          </article>
                        ))}
                      </div>
                    );
                  })()
                ) : (
                  (() => {
                    const filteredClubs = clubs.filter((club) =>
                      `${club.title} ${club.category || ""} ${club.description || ""}`
                        .toLowerCase()
                        .includes(panelSearch.toLowerCase())
                    );

                    return filteredClubs.length === 0 ? (
                      <div className="student-modal-empty">
                        <h3>No clubs found</h3>
                        <p>Try searching with a different keyword.</p>
                      </div>
                    ) : (
                      <div className="student-modal-grid">
                        {filteredClubs.map((club) => (
                          <article
                            className="student-modal-card"
                            key={club._id}
                          >
                            {club.image ? (
                              <img src={club.image} alt={club.title} />
                            ) : (
                              <div className="student-modal-image-placeholder">
                                CLUB
                              </div>
                            )}

                            <div className="student-modal-card-body">
                              <span className="club-category">
                                {club.category || "Student Community"}
                              </span>

                              <h3>{club.title}</h3>

                              <p>{club.description || "Explore this college community."}</p>

                              <div className="student-modal-meta">
                                <span>
                                  {Number(club.Fees) > 0
                                    ? `Membership fee: ₹${club.Fees}`
                                    : "Free membership"}
                                </span>
                              </div>

                              <button
                                className={`student-join-btn ${getMembershipStatus(club._id) === "joined" ? "joined" : ""
                                  }`}
                                onClick={() => handleJoinClub(club._id)}
                                disabled={
                                  ["joined", "pending"].includes(getMembershipStatus(club._id)) ||
                                  joiningClub === club._id
                                }
                              >
                                {joiningClub === club._id
                                  ? "Submitting..."
                                  : getMembershipStatus(club._id) === "joined"
                                    ? "✓ Joined"
                                    : getMembershipStatus(club._id) === "pending"
                                      ? "Request Pending"
                                      : getMembershipStatus(club._id) === "rejected"
                                        ? "Apply Again"
                                        : getMembershipStatus(club._id) === "left"
                                          ? "Rejoin Club"
                                          : "Join Club"}
                              </button>
                            </div>
                          </article>
                        ))}
                      </div>
                    );
                  })()
                )}
              </div>
            </div>
          </div>
        )}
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

.student-homepage {
width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 0;
  border-radius: 9px;
  background: #ffffff0d;
  color: #000000;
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
/* Event Registration Button */

.student-register-btn {
  width: 100%;
  margin-top: 15px;
  padding: 12px 15px;
  border: none;
  border-radius: 9px;
  background: linear-gradient(110deg, #4f46e5, #6366f1);
  color: white;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: 0.25s ease;
}

.student-register-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 7px 16px #4f46e544;
}

.student-register-btn:disabled {
  cursor: not-allowed;
  opacity: 0.75;
}

.student-register-btn.registered {
  background: #dcfce7;
  color: #15803d;
  opacity: 1;
}

/* Registration Messages */

.student-registration-success {
  margin: 15px 0;
  padding: 13px 16px;
  border: 1px solid #bbf7d0;
  border-radius: 10px;
  background: #f0fdf4;
  color: #15803d;
  font-size: 12px;
  font-weight: 600;
}

/* Registered Event Status */

.registered-status {
  margin-top: 15px;
  padding: 10px;
  border-radius: 8px;
  background: #dcfce7;
  color: #15803d;
  font-size: 11px;
  font-weight: 700;
}


.student-cancel-btn {
  width: 100%;
  margin-top: 10px;
  padding: 11px 15px;
  border: 1px solid #fecaca;
  border-radius: 9px;
  background: #fff1f2;
  color: #dc2626;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: 0.25s ease;
}

.student-cancel-btn:hover:not(:disabled) {
  background: #dc2626;
  color: white;
  transform: translateY(-2px);
}

.student-cancel-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.student-join-btn {
  width: 100%;
  margin-top: 14px;
  padding: 11px 16px;
  border: none;
  border-radius: 10px;
  background: linear-gradient(135deg, #2563eb, #4f46e5);
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.student-join-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 18px rgba(59, 130, 246, 0.25);
}

.student-join-btn:disabled {
  cursor: not-allowed;
  opacity: 0.85;
}

.student-join-btn.joined {
  background: rgba(16, 185, 129, 0.12);
  color: #10b981;
  border: 1px solid rgba(16, 185, 129, 0.3);
}

.membership-success,
.membership-error {
  padding: 12px 16px;
  margin: 12px 0;
  border-radius: 9px;
  font-size: 13px;
}

.membership-success {
  background: rgba(16, 185, 129, 0.1);
  color: #10b981;
}

.membership-error {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
}

.my-club-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 14px;
}

.my-club-actions .student-join-btn {
  margin-top: 0;
}

.student-leave-btn {
  width: 100%;
  padding: 10px 16px;
  border: 1px solid rgba(239, 68, 68, 0.3);
  border-radius: 10px;
  background: rgba(239, 68, 68, 0.08);
  color: #ef4444;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.25s ease;
}

.student-leave-btn:hover:not(:disabled) {
  background: rgba(239, 68, 68, 0.16);
  transform: translateY(-1px);
}

.student-leave-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}


.student-modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 24px;
  background: rgba(2, 6, 23, 0.76);
  backdrop-filter: blur(12px);
  animation: modalFadeIn 0.25s ease;
}

.student-modal-panel {
  width: min(1050px, 100%);
  max-height: 88vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #0e1729;
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: 20px;
  box-shadow: 0 30px 100px rgba(0, 0, 0, 0.55);
  animation: modalSlideUp 0.35s cubic-bezier(.2,.8,.2,1);
}

.student-modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
  padding: 26px 30px;
  border-bottom: 1px solid rgba(148, 163, 184, 0.12);
}

.student-modal-header h2 {
  margin: 8px 0;
  color: #f8fafc;
  font-size: 25px;
}

.student-modal-header p {
  margin: 0;
  color: #94a3b8;
  font-size: 13px;
}

.student-modal-close {
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  color: #cbd5e1;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 10px;
  cursor: pointer;
  transition: 0.2s ease;
}

.student-modal-close:hover {
  color: white;
  background: #334155;
  transform: rotate(90deg);
}

.student-modal-toolbar {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 18px 30px;
}

.student-modal-toolbar input {
  flex: 1;
  min-width: 0;
  padding: 13px 15px;
  color: #f8fafc;
  background: #172238;
  border: 1px solid #293750;
  border-radius: 10px;
  outline: none;
}

.student-modal-toolbar input:focus {
  border-color: #3b82f6;
}

.student-modal-toolbar span {
  flex-shrink: 0;
  color: #94a3b8;
  font-size: 12px;
}

.student-modal-content {
  overflow-y: auto;
  padding: 5px 30px 30px;
  scrollbar-width: thin;
  scrollbar-color: #334155 transparent;
}

.student-modal-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

.student-modal-card {
  min-width: 0;
  overflow: hidden;
  background: #172238;
  border: 1px solid #293750;
  border-radius: 14px;
  transition: transform 0.25s ease, border-color 0.25s ease;
}

.student-modal-card:hover {
  transform: translateY(-4px);
  border-color: rgba(59, 130, 246, 0.6);
}

.student-modal-card > img,
.student-modal-image-placeholder {
  width: 100%;
  height: 145px;
  object-fit: cover;
}

.student-modal-image-placeholder {
  display: grid;
  place-items: center;
  color: #60a5fa;
  background: linear-gradient(135deg, #1e3a5f, #172238);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 3px;
}

.student-modal-card-body {
  padding: 17px;
}

.student-modal-card-body h3 {
  margin: 9px 0;
  color: #f8fafc;
  font-size: 17px;
}

.student-modal-card-body p {
  min-height: 40px;
  margin: 0 0 14px;
  color: #94a3b8;
  font-size: 12px;
  line-height: 1.6;
}

.student-modal-meta {
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin-bottom: 15px;
  color: #a5b4c8;
  font-size: 11px;
}

.student-modal-card-body .student-register-btn,
.student-modal-card-body .student-join-btn {
  width: 100%;
  margin-top: 5px;
}

.student-modal-empty {
  padding: 65px 20px;
  color: #94a3b8;
  text-align: center;
}

.student-modal-empty h3 {
  color: #f8fafc;
}

@keyframes modalFadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes modalSlideUp {
  from {
    opacity: 0;
    transform: translateY(30px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@media (max-width: 800px) {
  .student-modal-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 550px) {
  .student-modal-overlay {
    padding: 10px;
  }

  .student-modal-panel {
    max-height: 94vh;
    border-radius: 15px;
  }

  .student-modal-header,
  .student-modal-toolbar {
    padding: 17px;
  }

  .student-modal-content {
    padding: 5px 17px 20px;
  }

  .student-modal-grid {
    grid-template-columns: 1fr;
  }

  .student-modal-header h2 {
    font-size: 20px;
  }
}


/* See All Button - Right Aligned */
.student-see-all-wrapper {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  width: 100%;
  margin-top: 22px;
}

.student-see-all-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 11px 20px;

  background: transparent;
  color: #60a5fa;

  border: 1px solid rgba(96, 165, 250, 0.4);
  border-radius: 10px;

  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.3px;

  cursor: pointer;
  transition: all 0.3s ease;
}

.student-see-all-btn span {
  font-size: 17px;
  transition: transform 0.3s ease;
}

.student-see-all-btn:hover {
  background: rgba(59, 130, 246, 0.12);
  border-color: #60a5fa;
  color: #93c5fd;
  box-shadow: 0 5px 20px rgba(59, 130, 246, 0.15);
  transform: translateY(-2px);
}

.student-see-all-btn:hover span {
  transform: translate(3px, -3px);
}

@media (max-width: 600px) {
  .student-see-all-wrapper {
    margin-top: 16px;
  }

  .student-see-all-btn {
    padding: 10px 15px;
    font-size: 12px;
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

/* Coordinator Application */

.coordinator-application-box {
  padding: 24px;
  border: 1px solid #e0e7ff;
  border-radius: 15px;
  background: white;
  box-shadow: 0 4px 15px #17255408;
}

.coordinator-application-info {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 22px;
}

.coordinator-application-icon {
  width: 52px;
  height: 52px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  border-radius: 14px;
  background: #eef2ff;
  color: #4f46e5;
  font-size: 27px;
}

.coordinator-application-info h3 {
  margin: 0 0 7px;
  color: #172554;
  font-size: 16px;
}

.coordinator-application-info p {
  margin: 0;
  color: #94a3b8;
  font-size: 12px;
  line-height: 1.7;
}

.coordinator-application-form {
  display: flex;
  gap: 12px;
}

.coordinator-application-form select {
  flex: 1;
  min-width: 0;
  padding: 13px 15px;
  border: 1px solid #dbe2f0;
  border-radius: 9px;
  outline: none;
  background: #f8fafc;
  color: #334155;
  font-size: 13px;
}

.coordinator-application-form select:focus {
  border-color: #6366f1;
}

.coordinator-application-form button {
  padding: 12px 20px;
  border: none;
  border-radius: 9px;
  background: linear-gradient(110deg, #4f46e5, #6366f1);
  color: white;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}

.coordinator-application-form button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.coordinator-success,
.coordinator-error {
  margin-top: 15px;
  padding: 12px 15px;
  border-radius: 9px;
  font-size: 12px;
}

.coordinator-success {
  background: #f0fdf4;
  color: #15803d;
}

.coordinator-error {
  background: #fef2f2;
  color: #b91c1c;
}

.coordinator-history {
  margin-top: 25px;
}

.coordinator-history > h3 {
  margin-bottom: 15px;
  color: #172554;
  font-size: 17px;
}

.coordinator-application-list {
  display: grid;
  gap: 12px;
}

.coordinator-application-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  padding: 18px;
  border: 1px solid #e9eaf2;
  border-radius: 12px;
  background: white;
}

.coordinator-application-card h4 {
  margin: 7px 0;
  color: #172554;
  font-size: 15px;
}

.coordinator-application-card p {
  margin: 0;
  color: #94a3b8;
  font-size: 11px;
  line-height: 1.7;
}

.coordinator-rejection-reason {
  margin-top: 8px !important;
  color: #dc2626 !important;
}

.coordinator-status {
  padding: 7px 11px;
  border-radius: 20px;
  font-size: 10px;
  font-weight: 800;
  white-space: nowrap;
}

.coordinator-status-pending {
  background: #fef3c7;
  color: #92400e;
}

.coordinator-status-approved {
  background: #dcfce7;
  color: #15803d;
}

.coordinator-status-rejected {
  background: #fee2e2;
  color: #b91c1c;
}

@media (max-width: 600px) {
  .coordinator-application-form {
    flex-direction: column;
  }

  .coordinator-application-form button {
    width: 100%;
  }

  .coordinator-application-card {
    align-items: flex-start;
    flex-direction: column;
  }
}



    `}</style>
    </div>
  );
};

export default StudentDashboard;
