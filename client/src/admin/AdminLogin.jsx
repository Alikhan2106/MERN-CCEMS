import { useState } from "react";
import { useNavigate } from "react-router";
import { API } from "./adminApi";

export default function AdminLogin() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await API.post("/admin/login", form);

      // Expected backend response: { token: "JWT_TOKEN" }
      if (!response.data.token) {
        throw new Error("Login response did not contain a token.");
      }

      localStorage.setItem("adminToken", response.data.token);

      navigate("/admin/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <form className="admin-login-card" onSubmit={handleSubmit}>
        <div className="admin-login-icon">🔐</div>

        <h1>Admin Login</h1>
        <p>Sign in to manage college events</p>

        <label>Email Address</label>
        <input
          type="email"
          name="email"
          placeholder="Enter admin email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <label>Password</label>
        <input
          type="password"
          name="password"
          placeholder="Enter password"
          value={form.password}
          onChange={handleChange}
          required
        />

        {error && <div className="admin-error">{error}</div>}

        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login to Dashboard"}
        </button>
      </form>

      <style>{`
        .admin-login-page {
          min-height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
          background: #0f172a;
          font-family: Arial, sans-serif;
        }

        .admin-login-card {
          width: 100%;
          max-width: 400px;
          padding: 35px;
          background: white;
          border-radius: 16px;
          display: flex;
          flex-direction: column;
          gap: 13px;
        }

        .admin-login-icon {
          font-size: 38px;
          text-align: center;
        }

        .admin-login-card h1,
        .admin-login-card p {
          text-align: center;
          margin: 0;
        }

        .admin-login-card p {
          color: #64748b;
          margin-bottom: 15px;
        }

        .admin-login-card label {
          font-weight: 600;
          font-size: 14px;
        }

        .admin-login-card input {
          padding: 12px;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          font-size: 15px;
        }

        .admin-login-card button {
          padding: 13px;
          border: none;
          border-radius: 8px;
          background: #2563eb;
          color: white;
          font-size: 15px;
          cursor: pointer;
          margin-top: 10px;
        }

        .admin-login-card button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .admin-error {
          color: #dc2626;
          font-size: 14px;
        }
      `}</style>
    </div>
  );
}