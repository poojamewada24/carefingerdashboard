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
            fontSize: "34px",
            fontWeight: "500",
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
                    {/* <button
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
                    </button> */}

                           <button
    onClick={() => setSelected(t)}
    style={{
      
      border: "none",
      padding: "10px 16px",
      background: "#1976d2",
      borderRadius: "8px",
      cursor: "pointer",
      fontSize: "18px",
      fontWeight: "600",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "6px",
      minWidth: "80px",
      height: "42px",
      boxShadow: "0 4px 10px rgba(0,0,0,0.15)",
    }}
  >
   <img
  src="/view.png"
  alt="img"
  style={{
    width: "20px",
    height: "20px",
    objectFit: "contain",
    cursor: "pointer",
     filter: "brightness(0) invert(1)",
    
  }}
/>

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
      borderRadius: "10px",
      overflow: "hidden",
      boxShadow: "0 20px 50px rgba(0,0,0,0.25)",
    },
  }}
>
  {/* HEADER */}
  <DialogTitle
    sx={{
      background: "#1976D2",
      color: "#fff",
      fontSize: "22px",
      fontWeight: "700",
      py: 2.5,
      px: 3,
    }}
  >
    💳 Transaction Details
  </DialogTitle>

  {/* BODY */}
  <DialogContent
    dividers
    sx={{
      background: "#eef3f8",
      p: 3,
      maxHeight: "70vh",
      overflowY: "auto",
    }}
  >
    {selected && (
      <div
        style={{
          display: "grid",
          gap: "18px",
        }}
      >
        {/* GRID 1 */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit,minmax(280px,1fr))",
            gap: "18px",
          }}
        >
          {/* BASIC INFO */}
          <div style={modalCard}>
            {/* <h3 style={modalHeading}> */}
            <h3 style={{
                      ...modalHeading,
                      fontWeight: "350",
                      fontSize: "20px",
                    }}>
              📌 Basic Info
            </h3>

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
              {selected?.createdAt
                ? new Date(
                    selected.createdAt
                  ).toLocaleString()
                : "N/A"}
            </p>
          </div>

          {/* PATIENT INFO */}
          <div style={modalCard}>
            <h3 style={{
                      ...modalHeading,
                      fontWeight: "350",
                      fontSize: "20px",
                    }}>
              👤 Patient Info
            </h3>

            <p>
              <PersonIcon
                fontSize="small"
                sx={{
                  verticalAlign:
                    "middle",
                  mr: 1,
                }}
              />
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
        </div>

        {/* GRID 2 */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit,minmax(280px,1fr))",
            gap: "18px",
          }}
        >
          {/* PROVIDER INFO */}
          <div style={modalCard}>
            <h3 style={{
                      ...modalHeading,
                      fontWeight: "350",
                      fontSize: "20px",
                    }}>
              🏥 Provider Info
            </h3>

            <p>
              <LocalHospitalIcon
                fontSize="small"
                sx={{
                  verticalAlign:
                    "middle",
                  mr: 1,
                }}
              />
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
          <div style={modalCard}>
            <h3 style={{
                      ...modalHeading,
                      fontWeight: "350",
                      fontSize: "20px",
                    }}>
              💰 Payment Info
            </h3>

            <p>
              <CurrencyRupeeIcon
                fontSize="small"
                sx={{
                  verticalAlign:
                    "middle",
                  mr: 1,
                }}
              />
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
        </div>

        {/* GRID 3 */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit,minmax(280px,1fr))",
            gap: "18px",
          }}
        >
          {/* TIME INFO */}
          <div style={modalCard}>
            <h3 style={{
                      ...modalHeading,
                      fontWeight: "350",
                      fontSize: "20px",
                    }}>
              ⏰ Time Info
            </h3>

            <p>
              <b>Duration:</b>{" "}
              {selected?.duration} Min
            </p>

            <p>
              <b>Start Time:</b>{" "}
              {selected?.startTime
                ? new Date(
                    selected.startTime
                  ).toLocaleString()
                : "N/A"}
            </p>

            <p>
              <b>End Time:</b>{" "}
              {selected?.endTime
                ? new Date(
                    selected.endTime
                  ).toLocaleString()
                : "N/A"}
            </p>
          </div>

          {/* VERIFICATION */}
          <div style={modalCard}>
            <h3 style={{
                      ...modalHeading,
                      fontWeight: "350",
                      fontSize: "20px",
                    }}>
              🔐 Verification
            </h3>

            <p>
              <b>OTP Verified:</b>{" "}
              {selected?.isOtpVerified
                ? "Yes"
                : "No"}
            </p>
          </div>
        </div>
      </div>
    )}
  </DialogContent>

  {/* FOOTER */}
  <DialogActions
    sx={{
      background: "#fff",
      px: 3,
      py: 2,
    }}
  >
    <Button
      variant="contained"
      onClick={() =>
        setSelected(null)
      }
      sx={{
        background: "#1976D2",
        px: 4,
        borderRadius: "8px",
      }}
    >
      CLOSE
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

{/* ================= STYLES ================= */}

const modalCard = {
  background: "#ffffff",
  borderRadius: "14px",
  padding: "20px",
  boxShadow:
    "0 6px 18px rgba(0,0,0,0.08)",
};

const modalHeading = {
  color: "#1976D2",
  fontSize: "20px",
  fontWeight: "500",
  marginTop: "0",
  marginBottom: "14px",
};