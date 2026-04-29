import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../layout/Css/AdminDashboard.css";

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [admin, setAdmin] = useState({
    username: "",
    email: "",
  });

  const [stats, setStats] = useState({
    patients: 0,
    providers: 0,
    verified: 0,
    trainingPending: 0,
    quizPending: 0,
    activeProviders: 0,
    liveServices: 0,
    completed: 0,
    revenue: 0,
    profit: 0,
  });

  useEffect(() => {
    const token = "dummy_token_123";

    // Check login
    if (!token) {
      navigate("/admin/login");
      return;
    }

    // Set admin info
    setAdmin({
      username: "Tarun Admin",
      email: "admin@example.com",
    });

    // Dummy stats (replace with API later)
    setStats({
      patients: 120,
      providers: 45,
      verified: 30,
      trainingPending: 10,
      quizPending: 5,
      activeProviders: 25,
      liveServices: 6,
      completed: 32,
      revenue: 12500,
      profit: 3200,
    });

  }, [navigate]);

  const handleLogout = () => {
    navigate("/admin/login");
  };

  // Reusable stat card
  const StatCard = ({ title, value, color }) => {
    return (
      <div
        style={{
          background: "#fff",
          borderRadius: "12px",
          padding: "18px",
          boxShadow: "0 10px 25px rgba(0,0,0,0.08)",
          borderLeft: `5px solid ${color}`,
          transition: "0.3s",
        }}
      >
        <h4 style={{ marginBottom: "8px", color: "#666" }}>{title}</h4>
        <h2 style={{ margin: 0, color }}>{value}</h2>
      </div>
    );
  };

  return (
    <div style={{ padding: "20px" }}>

      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        <h1>Admin Dashboard</h1>

        <button
          onClick={handleLogout}
          style={{
            padding: "8px 15px",
            border: "none",
            borderRadius: "6px",
            background: "#ef4444",
            color: "#fff",
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      </div>

      {/* Admin Info */}
      <div
        style={{
          background: "#fff",
          padding: "15px",
          borderRadius: "10px",
          marginBottom: "20px",
          boxShadow: "0 5px 15px rgba(0,0,0,0.05)",
        }}
      >
        <h3>Welcome, {admin.username}</h3>
        <p style={{ color: "#666" }}>{admin.email}</p>
      </div>

      {/* Stats Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "15px",
        }}
      >

        <StatCard title="Patients" value={stats.patients} color="#3b82f6" />
        <StatCard title="Providers" value={stats.providers} color="#22c55e" />
        <StatCard title="Verified Providers" value={stats.verified} color="#10b981" />

        <StatCard title="Training Pending" value={stats.trainingPending} color="#f59e0b" />
        <StatCard title="Quiz Pending" value={stats.quizPending} color="#ef4444" />

        <StatCard title="Active Providers" value={stats.activeProviders} color="#6366f1" />

        <StatCard title="Live Services" value={stats.liveServices} color="#dc2626" />
        <StatCard title="Completed Today" value={stats.completed} color="#14b8a6" />

        <StatCard title="Revenue" value={`₹${stats.revenue}`} color="#8b5cf6" />
        <StatCard title="Profit" value={`₹${stats.profit}`} color="#059669" />

      </div>
    </div>
  );
}