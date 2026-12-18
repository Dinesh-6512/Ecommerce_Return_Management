import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../api.js";

export default function LoginPage({ onAuthSuccess, showToast }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  function fillDemoUser() {
    setEmail("user@shop.com");
    setPassword("User@123");
    setError("");
  }

  function fillDemoAdmin() {
    setEmail("admin@shop.com");
    setPassword("Admin@123");
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await apiRequest("/login", {
        method: "POST",
        body: JSON.stringify({ email: email.trim(), password }),
      });
      onAuthSuccess(data);
      showToast(`Welcome back, ${data.name}!`);
      navigate(data.is_admin ? "/admin/dashboard" : "/");
    } catch (err) {
      setError(err.message);
      showToast(err.message, "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="form-page">
      <div className="page-header">
        <h1 className="page-title">Login</h1>
        <p className="page-subtitle">Sign in to your ShopEasy account.</p>
      </div>

      <div className="card">
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="login-email">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
            <span className="form-hint">Enter your registered email address.</span>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="login-password">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
            <span className="form-hint">Enter your account password.</span>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? "Signing in..." : "Login"}
            </button>
          </div>
        </form>

        <div className="demo-buttons">
          <button type="button" className="btn btn-outline" onClick={fillDemoUser}>
            Use demo user
          </button>
          <button type="button" className="btn btn-outline" onClick={fillDemoAdmin}>
            Use demo admin
          </button>
        </div>

        <p className="page-subtitle" style={{ marginTop: "16px", textAlign: "center" }}>
          New to ShopEasy?{" "}
          <Link to="/register" style={{ color: "var(--primary)", fontWeight: 600 }}>
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
}
