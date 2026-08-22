import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { login, resetPassword } from "../api";
import "./Auth.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await login(email, password);
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="authPage">
      <form className="authCard" onSubmit={handleSubmit}>
        <div className="authLogo">
         
          <span className="logoText">DayNest</span>
        </div>
        <h2>Welcome back</h2>

        {error && <p className="authError">{error}</p>}

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          maxLength={8}
          required
        />

        {/* Forgot Password Button */}
        <div style={{ textAlign: "right", marginBottom: "12px" }}>
          <button
            type="button"
            onClick={() => setShowForgotModal(true)}
            style={{
              background: "none",
              border: "none",
              color: "#a78bfa",
              cursor: "pointer",
              fontSize: "13px",
              textDecoration: "underline"
            }}
          >
            Forgot Password?
          </button>
        </div>

        <button type="submit" disabled={loading}>
          {loading ? "Log in..." : "Log In"}
        </button>

        <p className="authSwitch">
          Don't have an account? <Link to="/signup">Sign up</Link>
        </p>
      </form>

      {/* Popup Modal */}
      {showForgotModal && (
        <ForgotPasswordModal onClose={() => setShowForgotModal(false)} />
      )}
    </div>
  );
}

function ForgotPasswordModal({ onClose }) {
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReset = async (e) => {
    e.preventDefault();
    setMsg("");
    setLoading(true);
    try {
      const res = await resetPassword(email, newPassword);
      alert(res.message || "Password updated successfully!");
      onClose();
    } catch (err) {
      setMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" style={{
      position: "fixed", top: 0, left: 0, width: "100%", height: "100%",
      backgroundColor: "rgba(0,0,0,0.6)", display: "flex", justifyContent: "center", alignItems: "center", zIndex: 1000
    }}>
      <div className="modal-content" style={{
        background: "#2d2b42", padding: "24px", borderRadius: "16px", color: "#fff", width: "320px", border: "1px solid rgba(255,255,255,0.1)"
      }}>
        <h3 style={{ marginTop: 0, color: "#e9d5ff" }}>Reset Password</h3>
        {msg && <p style={{ color: "#f87171", fontSize: "13px" }}>{msg}</p>}
        <form onSubmit={handleReset} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <input
            type="email"
            placeholder="Enter your registered email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ padding: "10px", borderRadius: "8px", border: "1px solid #4a456e", background: "#1f1d2b", color: "#fff" }}
          />
          <input
            type="password"
            placeholder="Enter new password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            style={{ padding: "10px", borderRadius: "8px", border: "1px solid #4a456e", background: "#1f1d2b", color: "#fff" }}
          />
          <div style={{ display: "flex", gap: "10px", marginTop: "10px" && "10px" }}>
            <button type="submit" disabled={loading} style={{ flex: 1, padding: "8px", background: "#8b5cf6", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer" }}>
              {loading ? "Updating..." : "Update"}
            </button>
            <button type="button" onClick={onClose} style={{ flex: 1, padding: "8px", background: "#4a456e", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer" }}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Login;