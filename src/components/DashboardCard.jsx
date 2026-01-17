import React from "react";

export default function DashboardCard({ title, value }) {
  return (
    <div style={{ background: "#fff", padding: 20, borderRadius: 8 }}>
      <div style={{ color: "#6b7280" }}>{title}</div>
      <div style={{ fontSize: 28, fontWeight: 700 }}>{value}</div>
    </div>
  );
}
