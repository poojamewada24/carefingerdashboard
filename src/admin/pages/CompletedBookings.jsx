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
  completed_bookings,
  server_post_json,
} from "../services/Serviceconnection.js";

// ================= ICONS =================
import PersonIcon from "@mui/icons-material/Person";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";

export default function CompletedBookings() {
  // ================= STATES =================
  const [bookings, setBookings] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);

  // ================= FORMAT MONEY =================
  const formatMoney = (amount) => {
    return Number(amount || 0).toFixed(2);
  };

  // ================= FETCH BOOKINGS =================
  const fetchCompletedBookings = async () => {
    try {
      setLoading(true);

      const response = await server_post_json(
        completed_bookings,
        {}
      );

      const apiData = response?.data;

      if (apiData?.success) {
        setBookings(apiData?.data || []);
      }
    } catch (error) {
      console.error(
        "COMPLETED BOOKINGS ERROR:",
        error
      );
    } finally {
      setLoading(false);
    }
  };

  // ================= SINGLE BOOKING =================
  const getSingleBooking = async (
    bookingId
  ) => {
    try {
      const response =
        await server_post_json(
          completed_bookings,
          { bookingId }
        );

      const apiData = response?.data;

      if (apiData?.success) {
        setSelected(apiData?.data);
      }
    } catch (error) {
      console.error(
        "SINGLE BOOKING ERROR:",
        error
      );
    }
  };

  // ================= LOAD =================
  useEffect(() => {
    fetchCompletedBookings();
  }, []);

  // ================= SUMMARY =================
  const totalRevenue =
    bookings.reduce(
      (sum, b) =>
        sum +
        (b.clientAmount || 0),
      0
    );

  const totalPayout =
    bookings.reduce(
      (sum, b) =>
        sum +
        (b.providerAmount || 0),
      0
    );

  const totalProfit =
    bookings.reduce(
      (sum, b) =>
        sum + (b.profit || 0),
      0
    );

  return (
    <div style={{ padding: "20px" }}>
      {/* HEADER */}
      <div
        style={{
          display: "flex",
          justifyContent:
            "space-between",
          alignItems: "center",
          marginBottom: "25px",
        }}
      >
        <h2 style={{ margin: "0px",
          fontSize: "34px",
          fontWeight: "500",
         }}>
          Completed Bookings
        </h2>

        <Button
          variant="contained"
          onClick={
            fetchCompletedBookings
          }
        >
          Refresh
        </Button>
      </div>

      {/* SUMMARY */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit,minmax(220px,1fr))",
          gap: "18px",
          marginBottom: "25px",
        }}
      >
        <div style={cardStyle}>
          <p style={labelStyle}>
            Total Revenue
          </p>
          <h2
            style={{
              ...amountStyle,
              color: "#16a34a",
            }}
          >
            ₹
            {formatMoney(
              totalRevenue
            )}
          </h2>
        </div>

        <div style={cardStyle}>
          <p style={labelStyle}>
            Provider Payout
          </p>
          <h2
            style={{
              ...amountStyle,
              color: "#2563eb",
            }}
          >
            ₹
            {formatMoney(
              totalPayout
            )}
          </h2>
        </div>

        <div style={cardStyle}>
          <p style={labelStyle}>
            Company Profit
          </p>
          <h2
            style={{
              ...amountStyle,
              color: "#f97316",
            }}
          >
            ₹
            {formatMoney(
              totalProfit
            )}
          </h2>
        </div>

        <div style={cardStyle}>
          <p style={labelStyle}>
            Total Bookings
          </p>
          <h2 style={amountStyle}>
            {bookings.length}
          </h2>
        </div>
      </div>

      {/* TABLE */}
      <div
        style={{
          background: "#fff",
          borderRadius: "12px",
          overflowX: "auto",
          boxShadow:
            "0 2px 10px rgba(0,0,0,0.08)",
        }}
      >
        <table
          style={{
            width: "100%",
            borderCollapse:
              "collapse",
          }}
        >
          <thead>
            <tr
              style={{
                background:
                  "#1976D2",
              }}
            >
              <th style={thStyle}>
                ID
              </th>
              <th style={thStyle}>
                Patient
              </th>
              <th style={thStyle}>
                Provider
              </th>
              <th style={thStyle}>
                Date
              </th>
              <th style={thStyle}>
                Duration
              </th>
              <th style={thStyle}>
                Client Paid
              </th>
              <th style={thStyle}>
                Profit
              </th>
              <th style={thStyle}>
                Action
              </th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan="8"
                  style={
                    emptyStyle
                  }
                >
                  Loading...
                </td>
              </tr>
            ) : bookings.length ===
              0 ? (
              <tr>
                <td
                  colSpan="8"
                  style={
                    emptyStyle
                  }
                >
                  No completed
                  bookings found
                </td>
              </tr>
            ) : (
              bookings.map((b) => (
                <tr key={b._id}>
                  <td style={tdStyle}>
                    {b._id?.slice(-6)}
                  </td>

                  <td style={tdStyle}>
                    <div
                      style={{
                        display:
                          "flex",
                        alignItems:
                          "center",
                        gap: "8px",
                      }}
                    >
                      <PersonIcon fontSize="small" />
                      {
                        b.patientId
                          ?.name
                      }
                    </div>
                  </td>

                  <td style={tdStyle}>
                    <div
                      style={{
                        display:
                          "flex",
                        alignItems:
                          "center",
                        gap: "10px",
                      }}
                    >
                      <img
                        src={`http://localhost:5050/${b?.providerId?.profileImage}`}
                        alt="provider"
                        style={{
                          width:
                            "38px",
                          height:
                            "38px",
                          borderRadius:
                            "50%",
                          objectFit:
                            "cover",
                            
                        }}
                      />

                      <span>
                        {
                          b
                            ?.providerId
                            ?.name
                        }
                      </span>
                    </div>
                  </td>

                  <td style={tdStyle}>
                    {new Date(
                      b.createdAt
                    ).toLocaleDateString()}
                  </td>

                  <td style={tdStyle}>
                    {b.duration ||
                      0}{" "}
                    min
                  </td>

                  <td style={tdStyle}>
                    ₹
                    {formatMoney(
                      b.clientAmount
                    )}
                  </td>

                  <td
                    style={{
                      ...tdStyle,
                      color:
                        "#16a34a",
                      fontWeight:
                        "600",
                    }}
                  >
                    ₹
                    {formatMoney(
                      b.profit
                    )}
                  </td>

                  <td style={tdStyle}>
                   

                    <button
    onClick={() => getSingleBooking(b._id)}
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

      {/* DETAILS MODAL */}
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
    📘 Booking Full Details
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
              <b>ID:</b> {selected._id}
            </p>

            <p>
              <b>Date:</b>{" "}
              {new Date(
                selected.createdAt
              ).toLocaleDateString()}
            </p>

            <p>
              <b>Address:</b>{" "}
              {selected?.location?.address ||
                "N/A"}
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
              <b>Name:</b>{" "}
              {selected?.patientId?.name}
            </p>

            <p>
              <b>Phone:</b>{" "}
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
              <b>Name:</b>{" "}
              {selected?.providerId?.name ||
                "N/A"}
            </p>

            <p>
              <b>Phone:</b>{" "}
              {selected?.providerId
                ?.phone || "N/A"}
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
              <b>Client Paid:</b> ₹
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
              <b>Company Profit:</b> ₹
              {formatMoney(
                selected?.profit
              )}
            </p>

            <p>
              <b>Rate / Min:</b> ₹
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
              {selected?.duration} min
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
      onClick={() => setSelected(null)}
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

// ================= STYLES =================

const cardStyle = {
  background: "#fff",
  padding: "20px",
  borderRadius: "12px",
  boxShadow:
    "0 2px 10px rgba(0,0,0,0.08)",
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
  padding: "14px",
  textAlign: "left",
  fontSize: "14px",
  color: "#fff",
};

const tdStyle = {
  padding: "14px",
  borderBottom:
    "1px solid #eee",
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