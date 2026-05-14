import { useEffect, useState } from "react";

// ================= MUI =================
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from "@mui/material";

// ================= API =================
import {
  transactions,
  server_post_json,
} from "../services/Serviceconnection.js";

// ================= ICONS =================
import PersonIcon from "@mui/icons-material/Person";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";

export default function Transactions() {
  // ================= STATES =================
  const [transactionsData, setTransactionsData] = useState([]);
  const [summary, setSummary] = useState({});
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);

  // ================= FETCH =================
  const fetchTransactions = async () => {
    try {
      setLoading(true);

      const response = await server_post_json(transactions, {});

      console.log("TRANSACTION RESPONSE:", response);

      // 🔥 ACTUAL API DATA
      const apiData = response?.data;

      if (apiData?.success) {
        setTransactionsData(apiData?.data?.transactions || []);

        setSummary(apiData?.data?.summary || {});
      }
    } catch (error) {
      console.log("TRANSACTION FETCH ERROR:", error);
    } finally {
      setLoading(false);
    }
  };

  // ================= INITIAL LOAD =================
  useEffect(() => {
    fetchTransactions();
  }, []);

  // ================= SEARCH FILTER =================
  const filtered = transactionsData.filter((t) => {
    const bookingId = t?._id || "";

    const patientName = t?.patientId?.name || "";

    const providerName = t?.providerId?.name || "";

    return `${bookingId} ${patientName} ${providerName}`
      .toLowerCase()
      .includes(search.toLowerCase());
  });

  // ================= FORMAT MONEY =================
  const formatMoney = (amount) => {
    return Number(amount || 0).toFixed(2);
  };

  return (
    <div style={{ padding: "20px" }}>
      {/* ================= HEADER ================= */}

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "25px",
        }}
      >
        <h2
          style={{
            margin: 0,
          }}
        >
          Transactions
        </h2>

        <Button variant="contained" onClick={fetchTransactions}>
          Refresh
        </Button>
      </div>

      {/* ================= SUMMARY ================= */}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
          gap: "18px",
          marginBottom: "25px",
        }}
      >
        {/* Revenue */}

        <div style={cardStyle}>
          <p style={labelStyle}>Total Revenue</p>

          <h2
            style={{
              ...amountStyle,
              color: "#2563eb",
            }}
          >
            ₹{formatMoney(summary?.totalRevenue)}
          </h2>
        </div>

        {/* Provider Paid */}

        <div style={cardStyle}>
          <p style={labelStyle}>Provider Paid</p>

          <h2
            style={{
              ...amountStyle,
              color: "#16a34a",
            }}
          >
            ₹{formatMoney(summary?.totalProviderPaid)}
          </h2>
        </div>

        {/* Profit */}

        <div style={cardStyle}>
          <p style={labelStyle}>Platform Profit</p>

          <h2
            style={{
              ...amountStyle,
              color: "#f97316",
            }}
          >
            ₹{formatMoney(summary?.totalProfit)}
          </h2>
        </div>

        {/* Transactions */}

        <div style={cardStyle}>
          <p style={labelStyle}>Total Transactions</p>

          <h2 style={amountStyle}>{summary?.totalTransactions || 0}</h2>
        </div>
      </div>

      {/* ================= SEARCH ================= */}

      <input
        placeholder="Search by booking ID, patient, provider..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{
          width: "100%",
          maxWidth: "400px",
          padding: "12px",
          borderRadius: "8px",
          border: "1px solid #ccc",
          marginBottom: "20px",
          outline: "none",
        }}
      />

      {/* ================= TABLE ================= */}

      <div
        style={{
          background: "#fff",
          borderRadius: "12px",
          overflowX: "auto",
          boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
        }}
      >
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
          }}
        >
          <thead>
            <tr>
              <th style={thStyle}>#</th>
              <th style={thStyle}>Booking ID</th>
              <th style={thStyle}>Patient</th>
              <th style={thStyle}>Provider</th>
              <th style={thStyle}>Revenue</th>
              <th style={thStyle}>Provider Paid</th>
              <th style={thStyle}>Profit</th>
              <th style={thStyle}>Status</th>
              <th style={thStyle}>Date</th>
              <th style={thStyle}>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="10" style={emptyStyle}>
                  Loading...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan="10" style={emptyStyle}>
                  No Transactions Found
                </td>
              </tr>
            ) : (
              filtered.map((t, i) => (
                <tr key={t?._id}>
                  <td style={tdStyle}>{i + 1}</td>

                  <td style={tdStyle}>{t?._id?.slice(-6)}</td>

                  <td style={tdStyle}>{t?.patientId?.name || "N/A"}</td>

                  <td style={tdStyle}>{t?.providerId?.name || "N/A"}</td>

                  <td style={tdStyle}>₹{formatMoney(t?.clientAmount)}</td>

                  <td
                    style={{
                      ...tdStyle,
                      color: "#16a34a",
                      fontWeight: "600",
                    }}
                  >
                    ₹{formatMoney(t?.providerAmount)}
                  </td>

                  <td
                    style={{
                      ...tdStyle,
                      color: "#2563eb",
                      fontWeight: "600",
                    }}
                  >
                    ₹{formatMoney(t?.profit)}
                  </td>

                  <td style={tdStyle}>
                    <span
                      style={{
                        background:
                          t?.status === "completed" ? "#1976D2" : "#f59e0b",
                        color: "#fff",
                        padding: "8px 12px",
                        borderRadius: "20px",
                        fontSize: "12px",
                        textTransform: "capitalize",
                      }}
                    >
                      {t?.status}
                    </span>
                  </td>

                  <td style={tdStyle}>
                    {new Date(t?.createdAt).toLocaleDateString()}
                  </td>

                  <td style={tdStyle}>
                    <button
                      onClick={() => setSelected(t)}
                      style={{
                        border: "none",
                        background: "#1976D2",
                        color: "#fff",
                        height: "40px",
                        width: "120px",
                        padding: "7px 14px",
                        borderRadius: "6px",
                        cursor: "pointer",
                      }}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ================= MODAL ================= */}

      <Dialog
  open={!!selected}
  onClose={() => setSelected(null)}
  fullWidth
  maxWidth="md"
  PaperProps={{
    sx: {
      borderRadius: "14px",
      overflow: "hidden",
    },
  }}
>
  {/* HEADER */}
  <DialogTitle
    sx={{
      background: "#1976D2",
      color: "#fff",
      textAlign: "center",
      fontSize: "34px",
      fontWeight: "500",
      py: 3,
    }}
  >
    Transaction Details
  </DialogTitle>

  {/* CONTENT */}
  <DialogContent
    dividers
    sx={{
      background: "#eef3f8",
      maxHeight: "70vh",
      overflowY: "auto",
      p: 3,
    }}
  >
    {selected && (
      <>
        {/* BASIC INFO */}
        <div style={detailCard}>
          <h2 style={sectionTitle}>
            Basic Info
          </h2>

          <p>
            <b>Booking ID:</b>{" "}
            {selected?._id}
          </p>

          <p>
            <b>Status:</b>{" "}
            {selected?.status}
          </p>

          <p>
            <b>Created At:</b>{" "}
            {new Date(
              selected?.createdAt
            ).toLocaleString()}
          </p>
        </div>

        {/* PATIENT INFO */}
        <div style={detailCard}>
          <h2 style={sectionTitle}>
            Patient Info
          </h2>

          <p>
            <PersonIcon fontSize="small" />{" "}
            <b>Patient:</b>{" "}
            {
              selected?.patientId
                ?.name
            }
          </p>

          <p>
            <b>Patient Phone:</b>{" "}
            {
              selected?.patientId
                ?.phoneNumber
            }
          </p>
        </div>

        {/* PROVIDER INFO */}
        <div style={detailCard}>
          <h2 style={sectionTitle}>
            Provider Info
          </h2>

          <p>
            <LocalHospitalIcon fontSize="small" />{" "}
            <b>Provider:</b>{" "}
            {
              selected?.providerId
                ?.name
            }
          </p>

          <p>
            <b>Provider Phone:</b>{" "}
            {
              selected?.providerId
                ?.phone
            }
          </p>
        </div>

        {/* PAYMENT INFO */}
        <div style={detailCard}>
          <h2 style={sectionTitle}>
            Payment Info
          </h2>

          <p>
            <CurrencyRupeeIcon fontSize="small" />{" "}
            <b>Total Paid:</b> ₹
            {formatMoney(
              selected?.clientAmount
            )}
          </p>

          <p>
            <b>Provider Earned:</b> ₹
            {formatMoney(
              selected?.providerAmount
            )}
          </p>

          <p>
            <b>Platform Profit:</b> ₹
            {formatMoney(
              selected?.profit
            )}
          </p>

          <p>
            <b>Rate Per Minute:</b> ₹
            {formatMoney(
              selected?.ratePerMinute
            )}
          </p>
        </div>

        {/* TIME INFO */}
        <div style={detailCard}>
          <h2 style={sectionTitle}>
            Time Info
          </h2>

          <p>
            <b>Duration:</b>{" "}
            {selected?.duration} Min
          </p>

          <p>
            <b>Start Time:</b>{" "}
            {new Date(
              selected?.startTime
            ).toLocaleString()}
          </p>

          <p>
            <b>End Time:</b>{" "}
            {new Date(
              selected?.endTime
            ).toLocaleString()}
          </p>
        </div>

        {/* VERIFICATION */}
        <div style={detailCard}>
          <h2 style={sectionTitle}>
            Verification
          </h2>

          <p>
            <b>OTP Verified:</b>{" "}
            {selected?.isOtpVerified
              ? "Yes"
              : "No"}
          </p>
        </div>
      </>
    )}
  </DialogContent>

  {/* FOOTER */}
  <DialogActions
    sx={{
      px: 3,
      py: 2,
      background: "#fff",
    }}
  >
    <Button
      onClick={() =>
        setSelected(null)
      }
      sx={{
        color: "#1976D2",
        fontSize: "18px",
        fontWeight: "500",
        textTransform: "uppercase",
      }}
    >
      Close
    </Button>
  </DialogActions>
</Dialog>


    </div>
  );
}

// ================= COMMON STYLES =================

const cardStyle = {
  background: "#fff",
  padding: "20px",
  borderRadius: "12px",
  boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
};

const labelStyle = {
  margin: 0,
  color: "#6b7280",
  fontSize: "14px",
};

const amountStyle = {
  marginTop: "10px",
  marginBottom: 0,
};

const thStyle = {
  padding: "15px",
  textAlign: "left",
  fontSize: "14px",
};

const tdStyle = {
  padding: "15px",
  borderBottom: "1px solid #eee",
  fontSize: "14px",
};

const emptyStyle = {
  textAlign: "center",
  padding: "40px",
};

/* ================= STYLES ================= */

const detailCard = {
  background: "#fff",
  borderRadius: "14px",
  padding: "22px",
  marginBottom: "18px",
  boxShadow:
    "0 6px 15px rgba(0,0,0,0.08)",
};

const sectionTitle = {
  marginTop: 0,
  marginBottom: "15px",
  color: "#1976D2",
  fontSize: "32px",
  fontWeight: "500",
};