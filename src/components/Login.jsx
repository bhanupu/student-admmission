import React, { useState } from "react";
import { db } from "../firebase"; // Ensure this path is correct
import { collection, getDocs, query, where } from "firebase/firestore";

export default function Login({ onLogin }) {
  const [role, setRole] = useState("staff");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setError("");
    setLoading(true);

    try {
      // 1. MASTER ADMIN CHECK (Hardcoded safety fallback)
      if (role === "admin" && username === "bhanu" && password === "bhanu") {
        onLogin({ role: "admin" });
        return;
      }

      // 2. DATABASE CHECK (For Staff added via Admin Panel)
      // It searches the 'staff' collection for a matching username, password, and role
      const staffQuery = query(
        collection(db, "staff"),
        where("username", "==", username),
        where("password", "==", password),
        where("role", "==", role)
      );

      const querySnapshot = await getDocs(staffQuery);

      if (!querySnapshot.empty) {
        // User found in Firestore!
        onLogin({ role });
      } else {
        setError("Invalid username or password for " + role);
      }
    } catch (err) {
      console.error("Login Error:", err);
      setError("Database connection error. Please check your internet.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleLogin();
  };

  // Styles
  const containerStyle = {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "100vh",
    backgroundColor: "#f4f7fe",
    fontFamily: "Arial, sans-serif"
  };

  const boxStyle = {
    background: "#fff",
    padding: "40px",
    borderRadius: "12px",
    boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
    width: "100%",
    maxWidth: "400px",
    display: "flex",
    flexDirection: "column",
    gap: "15px"
  };

  return (
    <div style={containerStyle}>
      <div style={boxStyle} onKeyDown={handleKeyDown}>
        <h2 style={{ textAlign: "center", color: "#2563eb", marginBottom: "10px" }}>
          Coaching Center Login
        </h2>
        
        <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
          <label style={{ fontSize: "14px", fontWeight: "bold", color: "#64748b" }}>Role</label>
          <select 
            value={role} 
            onChange={(e) => setRole(e.target.value)}
            style={{ padding: "10px", borderRadius: "6px", border: "1px solid #ddd" }}
          >
            <option value="staff">Staff</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
          <label style={{ fontSize: "14px", fontWeight: "bold", color: "#64748b" }}>Username</label>
          <input 
            placeholder="Enter username" 
            value={username} 
            onChange={(e) => setUsername(e.target.value)} 
            style={{ padding: "10px", borderRadius: "6px", border: "1px solid #ddd" }}
          />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
          <label style={{ fontSize: "14px", fontWeight: "bold", color: "#64748b" }}>Password</label>
          <input 
            type="password" 
            placeholder="Enter password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            style={{ padding: "10px", borderRadius: "6px", border: "1px solid #ddd" }}
          />
        </div>

        <button 
          onClick={handleLogin}
          disabled={loading}
          style={{ 
            marginTop: "10px", 
            padding: "12px", 
            borderRadius: "6px", 
            border: "none", 
            backgroundColor: loading ? "#94a3b8" : "#2563eb", 
            color: "white", 
            fontWeight: "bold", 
            cursor: loading ? "not-allowed" : "pointer",
            fontSize: "16px"
          }}
        >
          {loading ? "Verifying..." : "Login"}
        </button>

        {error && (
          <p style={{ color: "#ef4444", fontSize: "14px", textAlign: "center", margin: 0 }}>
            {error}
          </p>
        )}
      </div>
    </div>
  );
}