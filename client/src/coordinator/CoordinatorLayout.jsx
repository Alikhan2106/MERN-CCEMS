
import React from "react";
import { Link, Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const CoordinatorLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();

  const navigation = [
    {
      name: "Dashboard",
      path: "/coordinator/dashboard",
      icon: "⌂",
    },
    {
      name: "Manage Events",
      path: "/coordinator/events",
      icon: "▤",
    },
    {
      name: "Add Event",
      path: "/coordinator/events/add",
      icon: "＋",
    },
    {
      name: "Manage Memberships",
      path: "/coordinator/memberships",
      icon: "♙",
    },
  ];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="coordinator-layout">

      {/* Sidebar */}
      <aside className="coordinator-sidebar">

        <Link
          to="/coordinator/dashboard"
          className="coordinator-brand"
        >
          <div className="coordinator-brand-logo">C</div>

          <div>
            <h2>CCEMS</h2>
            <span>MANAGEMENT SYSTEM</span>
          </div>
        </Link>

        <div className="coordinator-section-label">
          COORDINATOR MENU
        </div>

        {/* Navigation */}
        <nav className="coordinator-nav">
          {navigation.map((item) => {
            const isActive =
              location.pathname === item.path ||
              (item.path !== "/coordinator/dashboard" &&
                location.pathname.startsWith(item.path + "/"));

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`coordinator-nav-link ${
                  isActive ? "active" : ""
                }`}
              >
                <span className="coordinator-nav-icon">
                  {item.icon}
                </span>

                <span>{item.name}</span>

                {isActive && (
                  <span className="coordinator-nav-indicator"></span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Bottom */}
        <div className="coordinator-sidebar-bottom">

          <div className="coordinator-user">
            <div className="coordinator-avatar">
              {(user?.name || "C").charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{user?.name || "Coordinator"}</strong>
              <span>Club Coordinator</span>
            </div>
          </div>

          <Link to="/" className="coordinator-homepage">
            <span>⌂</span>
            Home Page
          </Link>

          <button
            onClick={handleLogout}
            className="coordinator-logout-btn"
          >
            <span>↪</span>
            Logout
          </button>

          <div className="coordinator-version">
            CCEMS · Coordinator Workspace
          </div>

        </div>
      </aside>

      {/* Page Content */}
      <main className="coordinator-main">
        <Outlet />
      </main>

      <style>{`

.coordinator-layout {
  --primary: #6558e8;
  display: flex;
  min-height: 100vh;
  background: #f6f7fb;
  color: #19213a;
  font-family: "Inter", "Segoe UI", Arial, sans-serif;
}

.coordinator-layout * {
  box-sizing: border-box;
}

/* Sidebar */

.coordinator-sidebar {
  width: 265px;
  height: 100vh;
  padding: 28px 19px 20px;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  color: white;
  background:
    radial-gradient(circle at 10% 5%, rgba(105, 91, 226, 0.25), transparent 35%),
    linear-gradient(165deg, #17182f, #202344 55%, #171a34);
  position: sticky;
  top: 0;
  z-index: 10;
  overflow-y: auto;
}

/* Brand */

.coordinator-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 5px 7px 32px;
  color: white;
  text-decoration: none;
}

.coordinator-brand-logo {
  width: 43px;
  height: 43px;
  border-radius: 13px;
  display: grid;
  place-items: center;
  font-size: 23px;
  font-weight: 800;
  background: linear-gradient(135deg, #8b7cff, #5545d9);
}

.coordinator-brand h2 {
  margin: 0;
  font-size: 22px;
  letter-spacing: 1px;
}

.coordinator-brand span {
  display: block;
  color: #9399c0;
  font-size: 8px;
  letter-spacing: 1.4px;
  margin-top: 4px;
}

/* Section Label */

.coordinator-section-label {
  padding: 0 12px;
  color: #777eaa;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 1.5px;
  margin-bottom: 14px;
}

/* Navigation */

.coordinator-nav {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.coordinator-nav-link {
  min-height: 48px;
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 0 13px;
  border-radius: 11px;
  color: #b9bfd9;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.25s ease;
}

.coordinator-nav-link:hover {
  background: rgba(255, 255, 255, 0.08);
  color: white;
  transform: translateX(4px);
}

.coordinator-nav-link.active {
  background: linear-gradient(100deg, #6558e8, #5145c9);
  color: white;
  box-shadow: 0 7px 20px rgba(82, 69, 205, 0.28);
}

.coordinator-nav-icon {
  width: 22px;
  text-align: center;
  font-size: 19px;
}

.coordinator-nav-indicator {
  width: 5px;
  height: 5px;
  background: white;
  border-radius: 50%;
  margin-left: auto;
}

/* Bottom Section */

.coordinator-sidebar-bottom {
  margin-top: auto;
}

.coordinator-user {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 15px 5px;
  margin-bottom: 12px;
  border-top: 1px solid rgba(255,255,255,0.1);
}

.coordinator-avatar {
  width: 37px;
  height: 37px;
  display: grid;
  place-items: center;
  border-radius: 11px;
  background: #6558e8;
  color: white;
  font-weight: 800;
}

.coordinator-user strong {
  display: block;
  font-size: 12px;
}

.coordinator-user span {
  display: block;
  color: #a4abc9;
  font-size: 10px;
  margin-top: 4px;
}

/* Home Page */

.coordinator-homepage {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px;
  margin-bottom: 9px;
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 10px;
  background: rgba(255,255,255,0.05);
  color: #cbd5e1;
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.25s ease;
}

.coordinator-homepage:hover {
  background: rgba(255,255,255,0.12);
  color: white;
}

.coordinator-homepage span {
  font-size: 17px;
}

/* Logout */

.coordinator-logout-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  padding: 12px;
  border: 1px solid rgba(255,255,255,0.1);
  border-radius: 10px;
  background: rgba(239,68,68,0.1);
  color: #ffb1b1;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.25s ease;
}

.coordinator-logout-btn:hover {
  background: #dc4545;
  color: white;
}

/* Version */

.coordinator-version {
  color: #71799e;
  font-size: 10px;
  text-align: center;
  margin-top: 15px;
}

/* Main Content */

.coordinator-main {
  flex: 1;
  min-width: 0;
  padding: 30px;
}

/* Responsive */

@media (max-width: 850px) {
  .coordinator-layout {
    display: block;
  }

  .coordinator-sidebar {
    position: relative;
    width: 100%;
    height: auto;
    padding: 17px 20px;
  }

  .coordinator-brand {
    padding-bottom: 17px;
  }

  .coordinator-nav {
    flex-direction: row;
    flex-wrap: wrap;
  }

  .coordinator-nav-link {
    flex: 1 1 145px;
  }

  .coordinator-sidebar-bottom {
    margin-top: 15px;
  }

  .coordinator-version {
    display: none;
  }

  .coordinator-main {
    padding: 20px 15px;
  }
}

      `}</style>
    </div>
  );
};

export default CoordinatorLayout;
