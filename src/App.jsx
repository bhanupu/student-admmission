import React, { useState, useEffect } from "react";
import Login from "./components/Login";
import AdminDashboard from "./components/AdminDashboard";
import StaffAdmission from "./components/StaffAdmission";

export default function App() {
  // Initialize state by checking localStorage first
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("crmUser");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const handleLogin = (userData) => {
    // Save to local memory
    setUser(userData);
    // Save to browser storage (Persistence)
    localStorage.setItem("crmUser", JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    // Clear browser storage
    localStorage.removeItem("crmUser");
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <>
      {user.role === "admin" ? (
        <AdminDashboard onLogout={handleLogout} />
      ) : (
        <StaffAdmission onLogout={handleLogout} />
      )}
    </>
  );
}