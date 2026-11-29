import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const Navbar = () => {
  const { user, loading: authLoading } = useAuth();

  const dashboardConfig = {
    admin: {
      label: "Admin Dashboard",
      icon: "🛡️",
      path: "/admin/dashboard",
    },
    clubCoordinator: {
      label: "Coordinator Dashboard",
      icon: "👥",
      path: "/coordinator/dashboard",
    },
    student: {
      label: "Student Dashboard",
      icon: "🎓",
      path: "/student/dashboard",
    },
  };

  const dashboard = user ? dashboardConfig[user.role] : null;

  return (
    <nav className="navbar">
      <a href="#home" className="logo">
        <div className="logo-icon">✦</div>
        <div>
          CC<span>EMS</span>
        </div>
      </a>

      <div className="nav-links">
        <a href="#home">Home</a>
        <a href="#events">Events</a>
        <a href="#clubs">Clubs</a>
        <a href="#about">About</a>
        <a href="#contact">Contact</a>
      </div>

      <div className="nav-buttons">
        {!authLoading && !user && (
          <>
            <Link to="/login" className="login-btn">
              Login
            </Link>

            <Link to="/signup" className="signup-btn">
              Sign Up ↗
            </Link>
          </>
        )}

        {!authLoading && user && dashboard && (
          <Link
            to={dashboard.path}
            className="profile-dashboard-btn"
            title={dashboard.label}
            aria-label={dashboard.label}
          >
            <span className="profile-dashboard-icon">
              {dashboard.icon}
            </span>

            <span className="profile-dashboard-label">
              {dashboard.label}
            </span>

            <span className="profile-dashboard-arrow">↗</span>
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;