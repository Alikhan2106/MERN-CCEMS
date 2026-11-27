import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API } from "./adminApi";

export const ClubList = () => {
  const [clubs, setclubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const fetchClubs = async () => {
    try {
      setLoading(true);

      const response = await API.get("/clubs");

      const data = response.data;

      const clubList = Array.isArray(data)
        ? data
        : data.clubs || data.data || [];

      setclubs(clubList);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load clubs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClubs();
  }, []);

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this club?"
    );

    if (!confirmDelete) return;

    try {
      await API.delete(`/clubs/delete/${id}`);

      setclubs((previous) =>
        previous.filter((club) => club._id !== id)
      );
    } catch (err) {
      alert(err.response?.data?.message || "Unable to delete club.");
    }
  };

  if (loading) return <h2>Loading clubs...</h2>;


return (
  <div className="manage-clubs-page">
    <div className="manage-clubs-wrapper">

      {/* Top Navigation */}
      <div className="clubs-topbar">
        <Link to="/admin/dashboard" className="back-link">
          ← Back to Dashboard
        </Link>

        <span className="admin-label">CCEMS / ADMIN</span>
      </div>

      {/* Page Heading */}
      <div className="clubs-heading">
        <div>
          <span className="eyebrow">CLUB MANAGEMENT</span>
          <h1>Manage Clubs</h1>
          <p>Organize, update and manage your college communities.</p>
        </div>

        <Link to="/admin/Clubs/add" className="add-club-btn">
          <span>＋</span> Add New Club
        </Link>
      </div>

      {/* Statistics */}
      <div className="clubs-stats">
        <div className="club-stat-card">
          <div className="stat-icon">✦</div>
          <div>
            <p>Total Clubs</p>
            <h2>{clubs.length}</h2>
          </div>
        </div>

        <div className="club-stat-card">
          <div className="stat-icon">₹</div>
          <div>
            <p>Free Clubs</p>
            <h2>
              {clubs.filter((club) => Number(club.Fees || 0) === 0).length}
            </h2>
          </div>
        </div>

        <div className="club-stat-card">
          <div className="stat-icon">◈</div>
          <div>
            <p>Paid Clubs</p>
            <h2>
              {clubs.filter((club) => Number(club.Fees || 0) > 0).length}
            </h2>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="clubs-content-card">

        <div className="clubs-content-heading">
          <div>
            <h2>All Clubs</h2>
            <p>View and manage your registered college clubs.</p>
          </div>

          <span className="club-count">
            {clubs.length} Clubs
          </span>
        </div>

        {error && (
          <div className="clubs-error">
            {error}
          </div>
        )}

        {clubs.length === 0 ? (
          <div className="empty-clubs">
            <div className="empty-icon">✦</div>
            <h3>No clubs found</h3>
            <p>Start building your college community by creating your first club.</p>

            <Link to="/admin/Clubs/add" className="add-club-btn">
              ＋ Create First Club
            </Link>
          </div>
        ) : (
          <div className="clubs-table-wrapper">
            <table className="clubs-table">
              <thead>
                <tr>
                  <th>Club Details</th>
                  <th>Category</th>
                  <th>Registration Fees</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {clubs.map((club) => (
                  <tr key={club._id}>

                    <td>
                      <div className="club-details">
                        {club.image ? (
                          <img
                            src={club.image}
                            alt={club.title}
                            className="club-thumbnail"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          <div className="club-placeholder">
                            {club.title?.charAt(0).toUpperCase() || "C"}
                          </div>
                        )}

                        <div>
                          <strong>{club.title}</strong>
                          <small>
                            {club.description
                              ? club.description.slice(0, 45) +
                                (club.description.length > 45 ? "..." : "")
                              : "No description"}
                          </small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="category-badge">
                        {club.category || "Other"}
                      </span>
                    </td>

                    <td>
                      <strong className="club-fee">
                        {Number(club.Fees || 0) === 0
                          ? "Free"
                          : `₹${club.Fees}`}
                      </strong>
                    </td>

                    <td>
                      <span className="club-status">
                        Active
                      </span>
                    </td>

                    <td>
                      <div className="club-actions">
                        <button
                          className="edit-club-action"
                          onClick={() =>
                            navigate(`/admin/clubs/edit/${club._id}`)
                          }
                        >
                          ✎ Edit
                        </button>

                        <button
                          className="delete-club-action"
                          onClick={() => handleDelete(club._id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="clubs-footer">
        CCEMS · College Club & Event Management System
      </p>
    </div>

    <style>{`
      .manage-clubs-page {
        min-height: 100vh;
        padding: 35px 25px;
        background: #f5f7fc;
        font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        color: #172554;
      }

      .manage-clubs-wrapper {
        max-width: 1250px;
        margin: auto;
      }

      .clubs-topbar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 42px;
      }

      .back-link {
        color: #475569;
        text-decoration: none;
        font-size: 14px;
        font-weight: 600;
      }

      .back-link:hover {
        color: #4f46e5;
      }

      .admin-label {
        color: #64748b;
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 1.5px;
      }

      .clubs-heading {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 20px;
        margin-bottom: 30px;
      }

      .eyebrow {
        color: #6366f1;
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 1.7px;
      }

      .clubs-heading h1 {
        margin: 7px 0;
        font-size: clamp(26px, 4vw, 34px);
        letter-spacing: -1px;
      }

      .clubs-heading p {
        color: #64748b;
        font-size: 14px;
        margin: 0;
      }

      .add-club-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 9px;
        padding: 13px 19px;
        background: #4f46e5;
        color: white;
        text-decoration: none;
        border-radius: 9px;
        font-size: 13px;
        font-weight: 700;
        white-space: nowrap;
        transition: 0.2s ease;
      }

      .add-club-btn:hover {
        background: #4338ca;
        transform: translateY(-2px);
      }

      .add-club-btn span {
        font-size: 19px;
      }

      .clubs-stats {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 18px;
        margin-bottom: 25px;
      }

      .club-stat-card {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 22px;
        background: white;
        border: 1px solid #e8ecf4;
        border-radius: 13px;
        box-shadow: 0 4px 15px rgba(15, 23, 42, 0.03);
      }

      .stat-icon {
        width: 48px;
        height: 48px;
        display: grid;
        place-items: center;
        background: #e0e7ff;
        color: #4f46e5;
        border-radius: 12px;
        font-size: 22px;
      }

      .club-stat-card p {
        margin: 0 0 5px;
        color: #64748b;
        font-size: 12px;
        font-weight: 600;
      }

      .club-stat-card h2 {
        margin: 0;
        font-size: 26px;
        color: #172554;
      }

      .clubs-content-card {
        background: white;
        border: 1px solid #e8ecf4;
        border-radius: 15px;
        padding: 25px;
        box-shadow: 0 5px 20px rgba(15, 23, 42, 0.03);
      }

      .clubs-content-heading {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 15px;
        margin-bottom: 22px;
      }

      .clubs-content-heading h2 {
        margin: 0 0 6px;
        font-size: 19px;
      }

      .clubs-content-heading p {
        margin: 0;
        color: #94a3b8;
        font-size: 12px;
      }

      .club-count {
        padding: 7px 12px;
        border-radius: 20px;
        background: #eef2ff;
        color: #4f46e5;
        font-size: 12px;
        font-weight: 700;
      }

      .clubs-table-wrapper {
        overflow-x: auto;
      }

      .clubs-table {
        width: 100%;
        border-collapse: collapse;
        text-align: left;
        min-width: 750px;
      }

      .clubs-table th {
        padding: 15px 13px;
        background: #f8fafc;
        color: #64748b;
        font-size: 11px;
        text-transform: uppercase;
        letter-spacing: 0.7px;
        font-weight: 700;
      }

      .clubs-table td {
        padding: 17px 13px;
        border-bottom: 1px solid #eef0f5;
        font-size: 13px;
      }

      .clubs-table tbody tr:hover {
        background: #fafbff;
      }

      .club-details {
        display: flex;
        align-items: center;
        gap: 12px;
        min-width: 200px;
      }

      .club-thumbnail,
      .club-placeholder {
        width: 43px;
        height: 43px;
        flex-shrink: 0;
        border-radius: 10px;
        object-fit: cover;
      }

      .club-placeholder {
        display: grid;
        place-items: center;
        background: #e0e7ff;
        color: #4f46e5;
        font-size: 18px;
        font-weight: 800;
      }

      .club-details strong {
        display: block;
        color: #1e293b;
        font-size: 13px;
      }

      .club-details small {
        display: block;
        color: #94a3b8;
        font-size: 11px;
        margin-top: 5px;
      }

      .category-badge {
        padding: 6px 10px;
        background: #f1f5f9;
        color: #475569;
        border-radius: 20px;
        font-size: 11px;
        font-weight: 700;
      }

      .club-fee {
        color: #334155;
      }

      .club-status {
        display: inline-block;
        padding: 6px 10px;
        border-radius: 20px;
        background: #dcfce7;
        color: #15803d;
        font-size: 11px;
        font-weight: 700;
      }

      .club-actions {
        display: flex;
        gap: 8px;
      }

      .club-actions button {
        padding: 8px 11px;
        border-radius: 7px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
        transition: 0.2s ease;
      }

      .edit-club-action {
        background: #eef2ff;
        color: #4338ca;
        border: 1px solid #e0e7ff;
      }

      .edit-club-action:hover {
        background: #e0e7ff;
      }

      .delete-club-action {
        background: #fff1f2;
        color: #e11d48;
        border: 1px solid #ffe4e6;
      }

      .delete-club-action:hover {
        background: #ffe4e6;
      }

      .clubs-error {
        padding: 12px;
        margin-bottom: 15px;
        background: #fef2f2;
        color: #dc2626;
        border-radius: 8px;
        font-size: 13px;
      }

      .empty-clubs {
        text-align: center;
        padding: 55px 15px;
      }

      .empty-icon {
        width: 60px;
        height: 60px;
        margin: auto auto 17px;
        display: grid;
        place-items: center;
        background: #e0e7ff;
        color: #4f46e5;
        border-radius: 18px;
        font-size: 25px;
      }

      .empty-clubs h3 {
        margin-bottom: 8px;
      }

      .empty-clubs p {
        color: #94a3b8;
        font-size: 13px;
        margin-bottom: 22px;
      }

      .clubs-footer {
        text-align: center;
        color: #94a3b8;
        font-size: 11px;
        margin-top: 25px;
      }

      @media (max-width: 700px) {
        .manage-clubs-page {
          padding: 22px 13px;
        }

        .clubs-heading {
          align-items: flex-start;
          flex-direction: column;
        }

        .clubs-stats {
          grid-template-columns: 1fr;
        }

        .clubs-content-card {
          padding: 17px 12px;
        }
      }
    `}</style>
  </div>
);
}
