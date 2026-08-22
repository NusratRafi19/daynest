import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getProfile, updateProfile, changePassword as changePasswordAPI } from "../api";
import "./profile.css";

function Profile() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  const [user, setUser] = useState(null);
  const [name, setName] = useState("");

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [changingPassword, setChangingPassword] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passMsg, setPassMsg] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem("darkMode");
    const isDark = saved ? JSON.parse(saved) : false;
    document.body.classList.toggle("dark", isDark);
  }, []);

  async function loadProfile() {
    const currentToken = localStorage.getItem("token");
    if (!currentToken) {
      navigate("/login");
      return;
    }
    
    try {
      const data = await getProfile(currentToken);
      setUser(data);
      setName(data.name);
    } catch (err) {
      console.error("Profileload failed:", err.message);
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      navigate("/login");
      alert(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function saveProfile() {
    try {
      const updated = await updateProfile(name, token);

      setUser((prev) => ({ ...prev, ...updated }));

      localStorage.setItem(
        "user",
        JSON.stringify({ ...user, ...updated })
      );

      setEditing(false);

      alert("Profile updated successfully!");
    } catch (err) {
      alert(err.message);
    }
  }
  async function changePassword() {
    if (!oldPassword || !newPassword) {
      setPassMsg("Please fill in both fields.");
      return;
    }
    if (newPassword.length < 8) {
      setPassMsg("New password must be at least 8 characters.");
      return;
    }
    try {
      await changePasswordAPI(oldPassword, newPassword, token);
      setPassMsg("Password changed successfully!");
      setOldPassword("");
      setNewPassword("");
      setTimeout(() => {
        setChangingPassword(false);
        setPassMsg("");
      }, 2000);
    } catch (err) {
      setPassMsg(err.message);
    }
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");
  }

  if (loading) {
    return <h2 style={{ textAlign: "center" }}>Loading...</h2>;
  }
  if (!user) {
    return <h2 style={{ textAlign: "center" }}>Failed to load profile. Please log in again.</h2>;
  }

  return (
    <div className="profilePage">
      <div className="profileCard">
        <div className="profileAvatar">
          {user && (
            <div className="avatar">
              {(() => {
                const getInitials = (name) => {
                  if (!name) return "?";
                  return name
                    .trim()
                    .split(/\s+/ )
                    .filter(word => word.length > 0)
                    .map((word) => word[0].toUpperCase())
                    .join("");
                };
                return getInitials(user.name);
              })()}
            </div>
          )}
        </div>

        {editing ? (
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        ) : (
          <h2>{user.name}</h2>
        )}

        <p>{user.email}</p>

        <hr />

        <div className="profileInfo">

          <div className="item">
            <span>Name</span>

            <strong>{user.name}</strong>
          </div>

          <div className="item">
            <span>Email</span>

            <strong>{user.email}</strong>
          </div>

          <div className="item">
            <span>Joined</span>

            <strong>
              {new Date(user.createdAt).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "long",
              year: "numeric"
            })}
            </strong>
          </div>

        </div>

        <div className="profileActions">
  {!editing ? (
    <button className="actionItem editAction" onClick={() => setEditing(true)}>
      <span className="actionIcon"></span>
      <span>Edit Profile</span>
      <span className="actionArrow">›</span>
    </button>
  ) : (
    <button className="actionItem editAction" onClick={saveProfile}>
      <span className="actionIcon"></span>
      <span>Save Changes</span>
      <span className="actionArrow">›</span>
    </button>
  )}
  <button className="actionItem" onClick={() => { setChangingPassword(!changingPassword); setPassMsg(""); }}>
  <span className="actionIcon"></span>
  <span>Change Password</span>
  <span className="actionArrow">›</span>
</button>

{changingPassword && (
  <div className="changePassBox">
    <input
      type="password"
      placeholder="Current password"
      value={oldPassword}
      onChange={(e) => setOldPassword(e.target.value)}
    />
    <input
      type="password"
      placeholder="New password"
      value={newPassword}
      onChange={(e) => setNewPassword(e.target.value)}
    />
    {passMsg && <p className="passMsg">{passMsg}</p>}
    <button className="savePassBtn" onClick={changePassword}>
      Save Password
    </button>
  </div>
)}

  <button className="actionItem" onClick={() => navigate("/")}>
    <span className="actionIcon"></span>
    <span>Back to Dashboard</span>
    <span className="actionArrow">›</span>
  </button>

  <button className="actionItem logoutAction" onClick={logout}>
    <span className="actionIcon"></span>
    <span>Logout</span>
    <span className="actionArrow">›</span>
  </button>
</div>


      </div>
    </div>
  );
}

export default Profile;