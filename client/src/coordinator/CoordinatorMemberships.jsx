
import { useCallback, useEffect, useState } from "react";
import { API } from "../admin/adminApi";

const CoordinatorMemberships = () => {
  const [requests, setRequests] = useState([]);
  const [members, setMembers] = useState([]);
  const [activeTab, setActiveTab] = useState("requests");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");

  const fetchMemberships = useCallback(async () => {
    setLoading(true);
    setError("");

    const results = await Promise.allSettled([
      API.get("/memberships/coordinator/requests"),
      API.get("/memberships/coordinator/members"),
    ]);

    if (results[0].status === "fulfilled") {
      setRequests(results[0].value.data.requests || []);
    } else {
      setError("Unable to load membership requests.");
    }

    if (results[1].status === "fulfilled") {
      setMembers(results[1].value.data.members || []);
    } else {
      setError("Unable to load approved members.");
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    fetchMemberships();
  }, [fetchMemberships]);

  const handleAction = async (id, action) => {
    try {
      setActionLoading(id + action);

      await API.patch(
        `/memberships/coordinator/${id}/${action}`
      );

      await fetchMemberships();
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Membership update failed."
      );
    } finally {
      setActionLoading("");
    }
  };

  const pendingRequests = requests.filter(
    (request) => request.status === "pending"
  );

  return (
    <div className="coordinator-memberships">
      <div className="membership-header">
        <div>
          <span>CLUB MANAGEMENT</span>
          <h1>Manage Memberships</h1>
          <p>Manage student requests and approved club members.</p>
        </div>

        <button onClick={fetchMemberships} disabled={loading}>
          ↻ Refresh
        </button>
      </div>

      <div className="membership-stats">
        <div>
          <span>Pending Requests</span>
          <strong>{pendingRequests.length}</strong>
        </div>

        <div>
          <span>Approved Members</span>
          <strong>{members.length}</strong>
        </div>
      </div>

      <div className="membership-tabs">
        <button
          className={activeTab === "requests" ? "active" : ""}
          onClick={() => setActiveTab("requests")}
        >
          Membership Requests ({pendingRequests.length})
        </button>

        <button
          className={activeTab === "members" ? "active" : ""}
          onClick={() => setActiveTab("members")}
        >
          Approved Members ({members.length})
        </button>
      </div>

      {error && <div className="membership-error">{error}</div>}

      {loading ? (
        <p className="membership-empty">Loading memberships...</p>
      ) : activeTab === "requests" ? (
        <section className="membership-panel">
          <h2>Pending Requests</h2>

          {pendingRequests.length === 0 ? (
            <p className="membership-empty">
              No pending membership requests.
            </p>
          ) : (
            <div className="membership-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Email</th>
                    <th>Student ID</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {pendingRequests.map((request) => (
                    <tr key={request._id}>
                      <td>{request.student?.name || "Student"}</td>
                      <td>{request.student?.email || "-"}</td>
                      <td>{request.student?.studentId || "-"}</td>
                      <td>
                        <button
                          disabled={!!actionLoading}
                          onClick={() =>
                            handleAction(request._id, "approve")
                          }
                          className="membership-approve"
                        >
                          {actionLoading === request._id + "approve"
                            ? "..."
                            : "Approve"}
                        </button>

                        <button
                          disabled={!!actionLoading}
                          onClick={() =>
                            handleAction(request._id, "reject")
                          }
                          className="membership-reject"
                        >
                          {actionLoading === request._id + "reject"
                            ? "..."
                            : "Reject"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : (
        <section className="membership-panel">
          <h2>Approved Members</h2>

          {members.length === 0 ? (
            <p className="membership-empty">
              No approved members yet.
            </p>
          ) : (
            <div className="membership-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Email</th>
                    <th>Student ID</th>
                    <th>Status</th>
                  </tr>
                </thead>

                <tbody>
                  {members.map((member) => (
                    <tr key={member._id}>
                      <td>{member.student?.name || "Student"}</td>
                      <td>{member.student?.email || "-"}</td>
                      <td>{member.student?.studentId || "-"}</td>
                      <td>
                        <span className="membership-status">
                          Approved
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      <style>{`
        .coordinator-memberships {
          color: #172033;
          width: 100%;
        }

        .membership-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-bottom: 25px;
        }

        .membership-header span {
          color: #2563eb;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .membership-header h1 {
          font-size: 27px;
          margin: 7px 0;
        }

        .membership-header p {
          color: #8790a0;
          font-size: 13px;
          margin: 0;
        }

        .membership-header button {
          padding: 10px 15px;
          background: white;
          border: 1px solid #dce2eb;
          border-radius: 8px;
          cursor: pointer;
        }

        .membership-stats {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
          margin-bottom: 22px;
        }

        .membership-stats > div,
        .membership-panel {
          background: white;
          border: 1px solid #e9edf4;
          border-radius: 12px;
          padding: 20px;
        }

        .membership-stats span,
        .membership-stats strong {
          display: block;
        }

        .membership-stats span {
          color: #8790a0;
          font-size: 12px;
          margin-bottom: 8px;
        }

        .membership-stats strong {
          font-size: 23px;
        }

        .membership-tabs {
          display: flex;
          gap: 10px;
          margin-bottom: 18px;
          border-bottom: 1px solid #e9edf4;
        }

        .membership-tabs button {
          padding: 13px 16px;
          background: transparent;
          border: 0;
          border-bottom: 2px solid transparent;
          color: #64748b;
          cursor: pointer;
          font-weight: 700;
        }

        .membership-tabs button.active {
          color: #2563eb;
          border-bottom-color: #2563eb;
        }

        .membership-panel h2 {
          font-size: 17px;
          margin: 0 0 18px;
        }

        .membership-table-wrap {
          overflow-x: auto;
        }

        .membership-panel table {
          width: 100%;
          min-width: 650px;
          border-collapse: collapse;
          text-align: left;
        }

        .membership-panel th {
          background: #f7f9fc;
          color: #7b8495;
          font-size: 11px;
          padding: 13px;
          text-transform: uppercase;
        }

        .membership-panel td {
          padding: 14px 13px;
          border-bottom: 1px solid #edf0f5;
          font-size: 12px;
        }

        .membership-approve,
        .membership-reject {
          border: 0;
          padding: 8px 10px;
          border-radius: 6px;
          margin-right: 6px;
          cursor: pointer;
          font-size: 11px;
          font-weight: 700;
        }

        .membership-approve {
          color: #16834b;
          background: #e8f8ef;
        }

        .membership-reject {
          color: #d33d3d;
          background: #fff0f0;
        }

        .membership-approve:disabled,
        .membership-reject:disabled {
          opacity: .5;
          cursor: not-allowed;
        }

        .membership-status {
          color: #16834b;
          background: #e8f8ef;
          padding: 6px 10px;
          border-radius: 15px;
          font-size: 11px;
          font-weight: 700;
        }

        .membership-empty {
          text-align: center;
          padding: 30px;
          color: #8790a0;
          font-size: 13px;
        }

        .membership-error {
          padding: 12px;
          margin-bottom: 15px;
          color: #c53030;
          background: #fff0f0;
          border-radius: 8px;
          font-size: 13px;
        }

        @media (max-width: 600px) {
          .membership-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .membership-tabs {
            overflow-x: auto;
          }
        }
      `}</style>
    </div>
  );
};

export default CoordinatorMemberships;
