
import React from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const AdminLayout = () => {
    const { user, logout } = useAuth();
    const location = useLocation();

    const navigation = [
        {
            name: "Dashboard",
            path: "/admin/dashboard",
            icon: "⌂",
        },
        {
            name: "Manage Events",
            path: "/admin/Events",
            icon: "▤",
        },
        {
            name: "Add Event",
            path: "/admin/Events/add",
            icon: "＋",
        },
        {
            name: "Manage Clubs",
            path: "/admin/Clubs",
            icon: "◈",
        },
        {
            name: "Add Club",
            path: "/admin/Clubs/add",
            icon: "＋",
        },
    ];

    const handleLogout = () => {
        logout();
    };

    return (
        <div className="admin-layout">

            {/* Sidebar */}
            <aside className="admin-sidebar">

                <Link to="/admin/dashboard" className="sidebar-brand">
                    <div className="brand-logo">C</div>

                    <div>
                        <h2>CCEMS</h2>
                        <span>MANAGEMENT SYSTEM</span>
                    </div>
                </Link>

                <div className="sidebar-section-label">
                    MAIN MENU
                </div>

                <nav className="admin-nav">
                    {navigation.map((item) => {
                        const isActive =
                            location.pathname === item.path ||
                            (item.path !== "/admin/dashboard" &&
                                location.pathname.startsWith(item.path + "/"));

                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`admin-nav-link ${isActive ? "active" : ""
                                    }`}
                            >
                                <span className="nav-icon">{item.icon}</span>
                                <span>{item.name}</span>
                                {isActive && <span className="nav-indicator"></span>}
                            </Link>
                        );
                    })}
                </nav>

                <div className="sidebar-bottom">

                    <div className="sidebar-user">
                        <div className="sidebar-avatar">
                            {(user?.name || "A").charAt(0).toUpperCase()}
                        </div>

                        <div>
                            <strong>{user?.name || "Administrator"}</strong>
                            <span>Administrator</span>
                        </div>
                    </div>

                    <button onClick={handleLogout} className="logout-btn">
                        <span>↪</span>
                        Logout
                    </button>

                    <div className="sidebar-version">
                        CCEMS · Admin Workspace
                    </div>

                </div>
            </aside>

            {/* Page Content */}
            <main className="admin-main">
                <Outlet />
            </main>


            <style>{`

.admin-layout {
  --primary: #6558e8;
  display: flex;
  min-height: 100vh;
  background: #f6f7fb;
  color: #19213a;
  font-family: "Inter", "Segoe UI", Arial, sans-serif;
}

.admin-layout * {
  box-sizing: border-box;
}

.admin-sidebar {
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
}

.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 5px 7px 32px;
  color: white;
  text-decoration: none;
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
}

.sidebar-brand h2 {
  margin: 0;
  font-size: 22px;
  letter-spacing: 1px;
}

.sidebar-brand span {
  display: block;
  color: #9399c0;
  font-size: 8px;
  letter-spacing: 1.4px;
  margin-top: 4px;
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
  text-decoration: none;
  transition: all 0.25s ease;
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

.sidebar-bottom {
  margin-top: auto;
}

.sidebar-user {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 15px 5px;
  margin-bottom: 12px;
  border-top: 1px solid rgba(255,255,255,0.1);
}

.sidebar-avatar {
  width: 37px;
  height: 37px;
  display: grid;
  place-items: center;
  border-radius: 11px;
  background: #6558e8;
  color: white;
  font-weight: 800;
}

.sidebar-user strong {
  display: block;
  font-size: 12px;
}

.sidebar-user span {
  display: block;
  color: #a4abc9;
  font-size: 10px;
  margin-top: 4px;
}

.logout-btn {
  width: 100%;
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

.logout-btn:hover {
  background: #dc4545;
  color: white;
}

.sidebar-version {
  color: #71799e;
  font-size: 10px;
  text-align: center;
  margin-top: 15px;
}

.admin-main {
  flex: 1;
  min-width: 0;
  padding: 30px;
}

@media (max-width: 850px) {
  .admin-layout {
    display: block;
  }

  .admin-sidebar {
    position: relative;
    width: 100%;
    height: auto;
    padding: 17px 20px;
  }

  .sidebar-brand {
    padding-bottom: 17px;
  }

  .admin-nav {
    flex-direction: row;
    flex-wrap: wrap;
  }

  .admin-nav-link {
    flex: 1 1 145px;
  }

  .sidebar-bottom {
    margin-top: 15px;
  }

  .sidebar-version {
    display: none;
  }

  .admin-main {
    padding: 20px 15px;
  }
}

        `}
            </style>
        </div>
    );
};

export default AdminLayout;
