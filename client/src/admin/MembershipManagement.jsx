import React, { useEffect, useState } from "react";

const API_URL = "http://localhost:5000/api";

const MembershipManagement = () => {
  const [memberships, setMemberships] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [statistics, setStatistics] = useState({
    totalMemberships: 0,
    activeMemberships: 0,
    leftMemberships: 0,
    totalClubs: 0,
  });

  const [search, setSearch] = useState("");
  const [clubId, setClubId] = useState("");
  const [status, setStatus] = useState("all");

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
    limit: 10,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch available clubs for the filter
  useEffect(() => {
    const fetchClubs = async () => {
      try {
        const response = await fetch(`${API_URL}/clubs`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch clubs");
        }

        setClubs(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Club fetch error:", err);
      }
    };

    fetchClubs();
  }, []);

  // Fetch memberships whenever filters or page change
  useEffect(() => {
    const controller = new AbortController();

    const fetchMemberships = async () => {
      try {
        setLoading(true);
        setError("");

        const token = localStorage.getItem("token");

        if (!token) {
          throw new Error("Admin authentication token not found");
        }

        const params = new URLSearchParams({
          page: String(page),
          limit: "10",
          search,
          status,
        });

        if (clubId) {
          params.append("clubId", clubId);
        }

        const response = await fetch(
          `${API_URL}/memberships/admin?${params.toString()}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            signal: controller.signal,
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to fetch memberships");
        }

        setMemberships(
          Array.isArray(data.memberships) ? data.memberships : []
        );

        setPagination(
          data.pagination || {
            total: 0,
            totalPages: 0,
            limit: 10,
          }
        );

        setStatistics(
          data.statistics || {
            totalMemberships: 0,
            activeMemberships: 0,
            leftMemberships: 0,
            totalClubs: 0,
          }
        );
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchMemberships();

    return () => controller.abort();
  }, [page, search, clubId, status]);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const resetFilters = () => {
    setSearch("");
    setClubId("");
    setStatus("all");
    setPage(1);
  };

  return (
    <div className="membership-admin-page">
      <style>{`
        .membership-admin-page {
          color: #e5e7eb;
          width: 100%;
          min-height: 100%;
        }

        .membership-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          margin-bottom: 28px;
          flex-wrap: wrap;
        }

        .membership-header h1 {
          font-size: 27px;
          font-weight: 750;
          letter-spacing: -0.8px;
          color: #f8fafc;
          margin: 0 0 7px;
        }

        .membership-header p {
          color: #94a3b8;
          font-size: 13px;
          margin: 0;
        }

        .membership-header-tag {
          padding: 9px 14px;
          border: 1px solid rgba(96,165,250,.2);
          background: rgba(59,130,246,.08);
          border-radius: 10px;
          color: #60a5fa;
          font-size: 12px;
          font-weight: 600;
        }

        .membership-stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
          margin-bottom: 28px;
        }

        .membership-stat {
          background: #111827;
          border: 1px solid #263244;
          border-radius: 15px;
          padding: 20px;
          transition: .25s ease;
        }

        .membership-stat:hover {
          transform: translateY(-3px);
          border-color: #3b82f6;
        }

        .membership-stat-label {
          font-size: 12px;
          color: #94a3b8;
          margin-bottom: 13px;
        }

        .membership-stat-value {
          font-size: 27px;
          font-weight: 750;
          color: #f8fafc;
        }

        .membership-stat-note {
          color: #64748b;
          font-size: 11px;
          margin-top: 7px;
        }

        .membership-toolbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 14px;
          flex-wrap: wrap;
          margin-bottom: 18px;
        }

        .membership-search {
          flex: 1;
          min-width: 220px;
          max-width: 380px;
        }

        .membership-search input,
        .membership-filter select {
          width: 100%;
          padding: 12px 14px;
          border-radius: 10px;
          border: 1px solid #334155;
          background: #111827;
          color: #e2e8f0;
          outline: none;
          font-size: 13px;
        }

        .membership-search input:focus,
        .membership-filter select:focus {
          border-color: #3b82f6;
        }

        .membership-filters {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }

        .membership-filter {
          min-width: 145px;
        }

        .membership-reset {
          padding: 11px 15px;
          background: #1e293b;
          border: 1px solid #334155;
          border-radius: 10px;
          color: #cbd5e1;
          font-size: 12px;
          cursor: pointer;
          transition: .2s ease;
        }

        .membership-reset:hover {
          background: #334155;
        }

        .membership-table-container {
          background: #111827;
          border: 1px solid #263244;
          border-radius: 15px;
          overflow: hidden;
        }

        .membership-table-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px;
          border-bottom: 1px solid #263244;
          gap: 10px;
        }

        .membership-table-top h2 {
          font-size: 15px;
          color: #f8fafc;
          margin: 0;
        }

        .membership-table-top span {
          color: #94a3b8;
          font-size: 12px;
        }

        .membership-table-scroll {
          overflow-x: auto;
        }

        .membership-table {
          width: 100%;
          border-collapse: collapse;
          min-width: 720px;
        }

        .membership-table th {
          text-align: left;
          padding: 15px 18px;
          background: #172033;
          color: #94a3b8;
          font-size: 11px;
          font-weight: 650;
          text-transform: uppercase;
          letter-spacing: .6px;
        }

        .membership-table td {
          padding: 16px 18px;
          border-bottom: 1px solid #263244;
          font-size: 12px;
          color: #cbd5e1;
        }

        .membership-table tbody tr:hover {
          background: rgba(59,130,246,.045);
        }

        .membership-student {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .membership-avatar {
          width: 36px;
          height: 36px;
          flex-shrink: 0;
          border-radius: 11px;
          display: grid;
          place-items: center;
          background: rgba(59,130,246,.15);
          color: #60a5fa;
          font-weight: 700;
          font-size: 12px;
        }

        .membership-student-name {
          color: #f1f5f9;
          font-weight: 600;
          margin-bottom: 4px;
        }

        .membership-student-email {
          color: #64748b;
          font-size: 11px;
        }

        .membership-club-name {
          color: #e2e8f0;
          font-weight: 600;
          margin-bottom: 4px;
        }

        .membership-club-category {
          color: #64748b;
          font-size: 11px;
        }

        .membership-status {
          display: inline-flex;
          padding: 6px 10px;
          border-radius: 20px;
          font-size: 10px;
          font-weight: 700;
        }

        .membership-status.joined {
          color: #34d399;
          background: rgba(16,185,129,.12);
        }

        .membership-status.left {
          color: #f87171;
          background: rgba(239,68,68,.12);
        }

        .membership-empty,
        .membership-loading,
        .membership-error {
          padding: 45px 20px;
          text-align: center;
          color: #94a3b8;
          font-size: 13px;
        }

        .membership-error {
          color: #f87171;
        }

        .membership-pagination {
          padding: 17px 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }

        .membership-pagination p {
          color: #94a3b8;
          font-size: 12px;
          margin: 0;
        }

        .membership-pagination-actions {
          display: flex;
          gap: 8px;
        }

        .membership-pagination button {
          padding: 8px 13px;
          background: #1e293b;
          border: 1px solid #334155;
          color: #cbd5e1;
          border-radius: 8px;
          cursor: pointer;
        }

        .membership-pagination button:disabled {
          opacity: .35;
          cursor: not-allowed;
        }

        @media (max-width: 1000px) {
          .membership-stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 600px) {
          .membership-stats {
            grid-template-columns: 1fr 1fr;
            gap: 10px;
          }

          .membership-stat {
            padding: 15px;
          }

          .membership-stat-value {
            font-size: 22px;
          }

          .membership-toolbar {
            align-items: stretch;
          }

          .membership-search {
            max-width: none;
          }

          .membership-filters {
            width: 100%;
          }

          .membership-filter {
            flex: 1;
            min-width: 120px;
          }
        }
      `}</style>

      <div className="membership-header">
        <div>
          <h1>Membership Management</h1>
          <p>Monitor and manage student club memberships.</p>
        </div>

        <div className="membership-header-tag">
          CLUB MEMBERSHIPS
        </div>
      </div>

      {/* Statistics */}
      <div className="membership-stats">
        <div className="membership-stat">
          <div className="membership-stat-label">Total Memberships</div>
          <div className="membership-stat-value">
            {statistics.totalMemberships}
          </div>
          <div className="membership-stat-note">All membership records</div>
        </div>

        <div className="membership-stat">
          <div className="membership-stat-label">Active Members</div>
          <div className="membership-stat-value">
            {statistics.activeMemberships}
          </div>
          <div className="membership-stat-note">Currently joined</div>
        </div>

        <div className="membership-stat">
          <div className="membership-stat-label">Left Memberships</div>
          <div className="membership-stat-value">
            {statistics.leftMemberships}
          </div>
          <div className="membership-stat-note">Students who left clubs</div>
        </div>

        <div className="membership-stat">
          <div className="membership-stat-label">Total Clubs</div>
          <div className="membership-stat-value">
            {statistics.totalClubs}
          </div>
          <div className="membership-stat-note">Available club records</div>
        </div>
      </div>

      {/* Filters */}
      <div className="membership-toolbar">
        <div className="membership-search">
          <input
            type="search"
            placeholder="Search student, email or club..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <div className="membership-filters">
          <div className="membership-filter">
            <select
              value={clubId}
              onChange={(e) => {
                setClubId(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Clubs</option>
              {clubs.map((club) => (
                <option key={club._id} value={club._id}>
                  {club.title}
                </option>
              ))}
            </select>
          </div>

          <div className="membership-filter">
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Status</option>
              <option value="joined">Joined</option>
              <option value="left">Left</option>
            </select>
          </div>

          <button className="membership-reset" onClick={resetFilters}>
            Reset Filters
          </button>
        </div>
      </div>

      {/* Membership table */}
      <div className="membership-table-container">
        <div className="membership-table-top">
          <h2>All Membership Records</h2>
          <span>{pagination.total} records found</span>
        </div>

        {loading ? (
          <div className="membership-loading">
            Loading membership records...
          </div>
        ) : error ? (
          <div className="membership-error">{error}</div>
        ) : memberships.length === 0 ? (
          <div className="membership-empty">
            No membership records found.
          </div>
        ) : (
          <div className="membership-table-scroll">
            <table className="membership-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Student ID</th>
                  <th>Club</th>
                  <th>Category</th>
                  <th>Joined On</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {memberships.map((membership) => {
                  const student = membership.student;
                  const club = membership.club;

                  const initials = student?.name
                    ? student.name
                        .split(" ")
                        .map((part) => part[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase()
                    : "?";

                  return (
                    <tr key={membership._id}>
                      <td>
                        <div className="membership-student">
                          <div className="membership-avatar">
                            {initials}
                          </div>

                          <div>
                            <div className="membership-student-name">
                              {student?.name || "Unknown Student"}
                            </div>
                            <div className="membership-student-email">
                              {student?.email || "No email available"}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td>{student?.studentId || "—"}</td>

                      <td>
                        <div className="membership-club-name">
                          {club?.title || "Club unavailable"}
                        </div>
                      </td>

                      <td>{club?.category || "—"}</td>

                      <td>{formatDate(membership.createdAt)}</td>

                      <td>
                        <span
                          className={`membership-status ${
                            membership.status === "joined"
                              ? "joined"
                              : "left"
                          }`}
                        >
                          {membership.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && (
          <div className="membership-pagination">
            <p>
              Page {pagination.totalPages ? page : 0} of{" "}
              {pagination.totalPages}
            </p>

            <div className="membership-pagination-actions">
              <button
                disabled={page <= 1 || loading}
                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              >
                Previous
              </button>

              <button
                disabled={page >= pagination.totalPages || loading}
                onClick={() =>
                  setPage((prev) =>
                    Math.min(pagination.totalPages, prev + 1)
                  )
                }
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MembershipManagement;