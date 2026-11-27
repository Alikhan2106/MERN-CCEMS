
import React, { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const user = await login(email, password);

      if (user.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/student/dashboard");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
  <div className="auth-page">
    {/* Animated Background */}
    <div className="auth-bg">
      <div className="auth-orb orb-one"></div>
      <div className="auth-orb orb-two"></div>
      <div className="auth-grid"></div>
    </div>

    <div className="auth-wrapper">
      {/* Left Branding Section */}
      <div className="auth-branding">
        <div className="auth-brand-logo">
          <span>C</span>
        </div>

        <span className="auth-brand-name">CCEMS</span>

        <h1>
          Your Campus.
          <br />
          Your Community.
          <br />
          <span>Your Experience.</span>
        </h1>

        <p>
          Connect with college clubs, discover exciting events,
          and make every campus moment count.
        </p>

        <div className="auth-feature-list">
          <div className="auth-feature">
            <span>✦</span>
            Discover campus events
          </div>
          <div className="auth-feature">
            <span>✦</span>
            Explore student communities
          </div>
          <div className="auth-feature">
            <span>✦</span>
            Stay connected with your college
          </div>
        </div>

        <div className="auth-brand-footer">
          COLLEGE CLUB & EVENT MANAGEMENT SYSTEM
        </div>
      </div>

      {/* Right Login Section */}
      <div className="auth-form-section">
        <form className="auth-card" onSubmit={handleSubmit}>
          <div className="auth-card-icon">
            <span>↗</span>
          </div>

          <div className="auth-heading">
            <span className="auth-eyebrow">WELCOME BACK</span>
            <h2>Sign in to your account</h2>
            <p>Enter your credentials to continue.</p>
          </div>

          {error && (
            <div className="auth-error">
              <span>!</span>
              {error}
            </div>
          )}

          <div className="auth-field">
            <label htmlFor="login-email">Email Address</label>
            <div className="auth-input-wrap">
              <span className="input-icon">✉</span>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="name@example.com"
                autoComplete="email"
              />
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="login-password">Password</label>
            <div className="auth-input-wrap">
              <span className="input-icon">⌑</span>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Enter your password"
                autoComplete="current-password"
              />
            </div>
          </div>

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            <span>{loading ? "Signing in..." : "Sign In"}</span>
            {!loading && <span className="submit-arrow">→</span>}
          </button>

          <div className="auth-divider">
            <span></span>
            <small>NEW TO CCEMS?</small>
            <span></span>
          </div>

          <p className="auth-signup">
            Don't have an account?
            <Link to="/signup"> Create account</Link>
          </p>

          <div className="auth-security">
            <span>◆</span>
            Secure college account access
          </div>
        </form>
      </div>
    </div>
  <style>{`

* {
  box-sizing: border-box;
}

.auth-page {
  min-height: 100vh;
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 35px;
  background: #080d1c;
  font-family: "Inter", "Segoe UI", sans-serif;
  isolation: isolate;
}

/* Background */

.auth-bg {
  position: absolute;
  inset: 0;
  overflow: hidden;
  z-index: -1;
}

.auth-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(2px);
  animation: orbFloat 9s ease-in-out infinite alternate;
}

.orb-one {
  width: 480px;
  height: 480px;
  background: radial-gradient(circle, #4338ca55, transparent 70%);
  top: -180px;
  left: -100px;
}

.orb-two {
  width: 500px;
  height: 500px;
  background: radial-gradient(circle, #0891b255, transparent 70%);
  bottom: -200px;
  right: -100px;
  animation-delay: 2s;
}

.auth-grid {
  position: absolute;
  inset: 0;
  opacity: 0.12;
  background-image:
    linear-gradient(#64748b 1px, transparent 1px),
    linear-gradient(90deg, #64748b 1px, transparent 1px);
  background-size: 55px 55px;
  mask-image: linear-gradient(to bottom, black, transparent);
}

@keyframes orbFloat {
  from {
    transform: translate(0, 0);
  }
  to {
    transform: translate(45px, 35px);
  }
}

/* Main layout */

.auth-wrapper {
  width: 100%;
  max-width: 1150px;
  min-height: 690px;
  display: grid;
  grid-template-columns: 1fr 0.9fr;
  background: rgba(15, 23, 42, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 28px;
  overflow: hidden;
  box-shadow: 0 35px 100px rgba(0, 0, 0, 0.45);
  backdrop-filter: blur(25px);
  animation: pageEnter 0.8s ease both;
}

@keyframes pageEnter {
  from {
    opacity: 0;
    transform: translateY(25px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Branding */

.auth-branding {
  position: relative;
  padding: 65px 55px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  background:
    radial-gradient(circle at 15% 20%, #6366f133, transparent 40%),
    linear-gradient(145deg, #172554, #10172f 65%, #0f172a);
  color: white;
}

.auth-brand-logo {
  width: 48px;
  height: 48px;
  display: grid;
  place-items: center;
  border-radius: 14px;
  background: linear-gradient(135deg, #818cf8, #4f46e5);
  box-shadow: 0 8px 25px #6366f155;
  font-size: 25px;
  font-weight: 800;
}

.auth-brand-name {
  margin-top: 15px;
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 4px;
  color: #c7d2fe;
}

.auth-branding h1 {
  margin: 65px 0 20px;
  font-size: clamp(34px, 4vw, 51px);
  line-height: 1.17;
  letter-spacing: -2px;
  font-weight: 800;
}

.auth-branding h1 span {
  color: #818cf8;
}

.auth-branding > p {
  max-width: 410px;
  color: #a5b4cc;
  line-height: 1.8;
  font-size: 15px;
}

.auth-feature-list {
  display: grid;
  gap: 20px;
  margin-top: 38px;
}

.auth-feature {
  display: flex;
  align-items: center;
  gap: 13px;
  color: #dbeafe;
  font-size: 14px;
}

.auth-feature span {
  color: #818cf8;
  font-size: 19px;
}

.auth-brand-footer {
  position: absolute;
  bottom: 30px;
  left: 55px;
  font-size: 9px;
  letter-spacing: 2px;
  color: #64748b;
}

/* Login section */

.auth-form-section {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 55px 45px;
  background: rgba(255, 255, 255, 0.025);
}

.auth-card {
  width: 100%;
  max-width: 390px;
  color: #f8fafc;
}

.auth-card-icon {
  width: 48px;
  height: 48px;
  display: grid;
  place-items: center;
  border-radius: 14px;
  background: #6366f122;
  border: 1px solid #818cf844;
  color: #a5b4fc;
  font-size: 25px;
  margin-bottom: 30px;
}

.auth-eyebrow {
  color: #818cf8;
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 2.5px;
}

.auth-heading h2 {
  font-size: 29px;
  letter-spacing: -0.8px;
  margin: 12px 0 9px;
}

.auth-heading p {
  color: #94a3b8;
  font-size: 13px;
  margin-bottom: 35px;
}

/* Error */

.auth-error {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 13px;
  border-radius: 10px;
  background: #ef444418;
  border: 1px solid #ef444455;
  color: #fca5a5;
  font-size: 13px;
  margin-bottom: 22px;
}

.auth-error span {
  font-weight: 800;
}

/* Input fields */

.auth-field {
  margin-bottom: 23px;
}

.auth-field label {
  display: block;
  color: #cbd5e1;
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 10px;
}

.auth-input-wrap {
  height: 53px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 15px;
  background: #0f172a;
  border: 1px solid #334155;
  border-radius: 11px;
  transition: all 0.3s ease;
}

.auth-input-wrap:focus-within {
  border-color: #818cf8;
  box-shadow: 0 0 0 4px #6366f122;
  background: #111c34;
}

.input-icon {
  color: #818cf8;
  font-size: 17px;
}

.auth-input-wrap input {
  width: 100%;
  height: 100%;
  background: transparent;
  border: none;
  outline: none;
  color: white;
  font-size: 13px;
}

.auth-input-wrap input::placeholder {
  color: #64748b;
}

/* Submit button */

.auth-submit {
  width: 100%;
  height: 54px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-top: 12px;
  border: none;
  border-radius: 11px;
  background: linear-gradient(110deg, #6366f1, #4f46e5);
  color: white;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 10px 25px #4f46e533;
  transition: all 0.3s ease;
}

.auth-submit:hover:not(:disabled) {
  transform: translateY(-3px);
  box-shadow: 0 15px 30px #4f46e155;
  background: linear-gradient(110deg, #818cf8, #6366f1);
}

.auth-submit:active:not(:disabled) {
  transform: scale(0.98);
}

.auth-submit:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.submit-arrow {
  font-size: 20px;
  transition: transform 0.3s ease;
}

.auth-submit:hover .submit-arrow {
  transform: translateX(5px);
}

/* Signup */

.auth-divider {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 32px 0 22px;
}

.auth-divider span {
  height: 1px;
  flex: 1;
  background: #334155;
}

.auth-divider small {
  color: #64748b;
  font-size: 9px;
  letter-spacing: 1.5px;
}

.auth-signup {
  text-align: center;
  color: #94a3b8;
  font-size: 13px;
}

.auth-signup a {
  color: #a5b4fc;
  text-decoration: none;
  font-weight: 700;
  transition: color 0.2s ease;
}

.auth-signup a:hover {
  color: white;
}

.auth-security {
  text-align: center;
  margin-top: 42px;
  color: #64748b;
  font-size: 11px;
}

.auth-security span {
  color: #818cf8;
  margin-right: 7px;
}

/* Responsive */

@media (max-width: 850px) {
  .auth-page {
    padding: 20px;
  }

  .auth-wrapper {
    max-width: 520px;
    grid-template-columns: 1fr;
    min-height: auto;
  }

  .auth-branding {
    padding: 35px;
  }

  .auth-branding h1 {
    font-size: 34px;
    margin-top: 30px;
  }

  .auth-feature-list,
  .auth-brand-footer {
    display: none;
  }

  .auth-form-section {
    padding: 45px 35px;
  }
}

@media (max-width: 480px) {
  .auth-page {
    padding: 12px;
  }

  .auth-wrapper {
    border-radius: 20px;
  }

  .auth-branding {
    padding: 28px 25px;
  }

  .auth-branding h1 {
    font-size: 29px;
  }

  .auth-form-section {
    padding: 35px 24px;
  }

  .auth-heading h2 {
    font-size: 25px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .auth-wrapper,
  .auth-orb {
    animation: none;
  }

  .auth-submit,
  .auth-input-wrap {
    transition: none;
  }
}


  `}</style>
  </div>
);
}
