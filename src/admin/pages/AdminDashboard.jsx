import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import "../layout/Css/AdminDashboard.css";

import {
  dashboard_summary,
  dashboard_analytics,
  server_post_json,
} from "../services/Serviceconnection.js";

export default function AdminDashboard() {

  const navigate = useNavigate();

  // =====================================================
  // STATES
  // =====================================================

  const [loading, setLoading] = useState(true);

  const [admin, setAdmin] = useState({
    username: "Super Admin",
    email: "carefinger@gmail.com",
  });

  const [stats, setStats] = useState({

    totalUsers: 0,

    totalProviders: 0,

    totalBookings: 0,

    liveBookings: 0,

    completedBookings: 0,

    totalRevenue: 0,

    totalProviderPaid: 0,

    totalProfit: 0,
  });

  const [analytics, setAnalytics] = useState([]);

  // =====================================================
  // FETCH DASHBOARD
  // =====================================================
  const fetchDashboard = async () => {

    try {
  
      setLoading(true);
  
      // =====================================================
      // 🔥 SUMMARY API
      // =====================================================
  
      const summaryResponse =
        await server_post_json(
          dashboard_summary,
          {}
        );
  
      console.log(
        "SUMMARY RESPONSE:",
        summaryResponse
      );
  
      // 🔥 IMPORTANT FIX
      const summaryData =
        summaryResponse?.data;
  
      if (summaryData?.success) {
  
        setStats(
          summaryData.data
        );
      }
  
      // =====================================================
      // 🔥 ANALYTICS API
      // =====================================================
  
      const analyticsResponse =
        await server_post_json(
          dashboard_analytics,
          {}
        );
  
      console.log(
        "ANALYTICS RESPONSE:",
        analyticsResponse
      );
  
      // 🔥 IMPORTANT FIX
      const analyticsData =
        analyticsResponse?.data;
  
      if (analyticsData?.success) {
  
        setAnalytics(
  
          Object.entries(
            analyticsData.data || {}
          )
        );
      }
  
    } catch (error) {
  
      console.error(
        "DASHBOARD ERROR:",
        error
      );
  
    } finally {
  
      setLoading(false);
    }
  };

  // =====================================================
  // INITIAL LOAD
  // =====================================================

  useEffect(() => {

    fetchDashboard();

  }, [navigate]);

  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = () => {

    localStorage.removeItem(
      "admin_token"
    );

    navigate("/admin/login");
  };

  // =====================================================
  // STAT CARD
  // =====================================================

  const StatCard = ({
    title,
    value,
    color,
  }) => {

    return (
      <div
        style={{
          background: "#fff",

          borderRadius: "16px",

          padding: "20px",

          boxShadow:
            "0 10px 25px rgba(0,0,0,0.08)",

          borderLeft:
            `6px solid ${color}`,

          transition: "0.3s",

          minHeight: "120px",

          display: "flex",

          flexDirection: "column",

          justifyContent: "center",
        }}
      >

        <h4
          style={{
            marginBottom: "10px",
            color: "#666",
            fontSize: "15px",
          }}
        >
          {title}
        </h4>

        <h2
          style={{
            margin: 0,
            color,
            fontSize: "28px",
            fontWeight: "700",
          }}
        >
          {value}
        </h2>

      </div>
    );
  };

  return (
    <div
      style={{
        padding: "20px",
        // background: "#f5f7fb",
        minHeight: "100vh",
      }}
    >

      {/* =====================================================
          HEADER
      ===================================================== */}

      <div
        style={{
          display: "flex",

          justifyContent: "space-between",

          alignItems: "center",

          marginBottom: "20px",
        }}
      >

        <div>

          <h1
            style={{
              marginBottom: "5px",
            }}
          >
            CareFinger Admin Dashboard
          </h1>

          <p
            style={{
              color: "#666",
            }}
          >
            Real-time platform overview
          </p>

        </div>

        <button
          onClick={handleLogout}

          style={{
            padding: "10px 18px",

            border: "none",

            borderRadius: "8px",

            background: "#1976D2",

            color: "#fff",

            cursor: "pointer",

            fontWeight: "600",
          }}
        >
          Logout
        </button>

      </div>

      {/* =====================================================
          ADMIN CARD
      ===================================================== */}

      <div
        style={{
          background: "#fff",

          padding: "20px",

          borderRadius: "16px",

          marginBottom: "25px",

          boxShadow:
            "0 5px 15px rgba(0,0,0,0.05)",
        }}
      >

        <h2
          style={{
            marginBottom: "8px",
          }}
        >
          Welcome,
          {" "}
          {admin.username}
        </h2>

        <p
          style={{
            color: "black",
          }}
        >
          {admin.email}
        </p>

      </div>

      {/* =====================================================
          LOADING
      ===================================================== */}

      {loading ? (

        <div
          style={{
            textAlign: "center",
            marginTop: "100px",
          }}
        >
          <h2>
            Loading dashboard...
          </h2>
        </div>

      ) : (

        <>
          {/* =====================================================
              STATS GRID
          ===================================================== */}

          <div
            style={{
              display: "grid",

              gridTemplateColumns:
                "repeat(auto-fit, minmax(230px, 1fr))",

              gap: "18px",

              marginBottom: "30px",
            }}
          >

            <StatCard
              title="Total Users"
              value={stats.totalUsers}
              color="#3b82f6"
            />

            <StatCard
              title="Total Providers"
              value={stats.totalProviders}
              color="#22c55e"
            />

            <StatCard
              title="Total Bookings"
              value={stats.totalBookings}
              color="#6366f1"
            />

            <StatCard
              title="Live Services"
              value={stats.liveBookings}
              color="#ef4444"
            />

            <StatCard
              title="Completed Bookings"
              value={stats.completedBookings}
              color="#14b8a6"
            />

            <StatCard
              title="Revenue"
              value={`₹${stats.totalRevenue.toFixed(2)}`}
              color="#8b5cf6"
            />

            <StatCard
              title="Provider Paid"
              value={`₹${stats.totalProviderPaid.toFixed(2)}`}
              color="#0ea5e9"
            />

            <StatCard
              title="Company Profit"
              value={`₹${stats.totalProfit.toFixed(2)}`}
              color="#059669"
            />

          </div>

          {/* =====================================================
              ANALYTICS TABLE
          ===================================================== */}

          <div
            style={{
              background: "#fff",

              borderRadius: "16px",

              padding: "20px",

              boxShadow:
                "0 5px 15px rgba(0,0,0,0.05)",
            }}
          >

            <h2
              style={{
                marginBottom: "20px",
              }}
            >
              Last 7 Days Analytics
            </h2>

            <div className="table-container">

              <table>

                <thead>

                  <tr>

                    <th>Date</th>

                    <th>Bookings</th>

                    <th>Revenue</th>

                    <th>Profit</th>

                  </tr>

                </thead>

                <tbody>

                  {analytics.length === 0 ? (

                    <tr>
                      <td colSpan="4">
                        No analytics found
                      </td>
                    </tr>

                  ) : (

                    analytics.map(
                      ([date, item], index) => (

                        <tr key={index}>

                          <td>
                            {date}
                          </td>

                          <td>
                            {item.bookings}
                          </td>

                          <td>
                            ₹
                            {item.revenue.toFixed(2)}
                          </td>

                          <td>
                            ₹
                            {item.profit.toFixed(2)}
                          </td>

                        </tr>
                      )
                    )
                  )}

                </tbody>

              </table>

            </div>

          </div>

        </>
      )}

    </div>
  );
}