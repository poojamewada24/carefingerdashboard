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
import TimerIcon from "@mui/icons-material/Timer";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";

export default function CompletedBookings() {

  // ================= STATES =================
  const [bookings, setBookings] =
    useState([]);

  const [selected, setSelected] =
    useState(null);

  const [loading, setLoading] =
    useState(false);

  // ================= FORMAT MONEY =================
  const formatMoney = (amount) => {
    return Number(amount || 0)
      .toFixed(2);
  };

  // =====================================================
  // FETCH COMPLETED BOOKINGS
  // =====================================================

  const fetchCompletedBookings =
    async () => {

      try {

        setLoading(true);

        const response =
          await server_post_json(
            completed_bookings,
            {}
          );

        console.log(
          "COMPLETED BOOKINGS:",
          response
        );

        // 🔥 AXIOS FIX
        const apiData =
          response?.data;

        if (apiData?.success) {

          setBookings(
            apiData?.data || []
          );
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

  // =====================================================
  // GET SINGLE BOOKING
  // =====================================================

  const getSingleBooking =
    async (bookingId) => {

      try {

        const response =
          await server_post_json(
            completed_bookings,
            { bookingId }
          );

        console.log(
          "SINGLE COMPLETED:",
          response
        );

        // 🔥 AXIOS FIX
        const apiData =
          response?.data;

        if (apiData?.success) {

          setSelected(
            apiData?.data
          );
        }

      } catch (error) {

        console.error(
          "SINGLE COMPLETED ERROR:",
          error
        );
      }
    };

  // =====================================================
  // INITIAL LOAD
  // =====================================================

  useEffect(() => {

    fetchCompletedBookings();

  }, []);

  // =====================================================
  // SUMMARY
  // =====================================================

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
        sum +
        (b.profit || 0),
      0
    );

  return (

    <div style={{ padding: "20px" }}>

      {/* ================= HEADER ================= */}

      <div
        style={{
          display: "flex",
          justifyContent:
            "space-between",

          alignItems: "center",

          marginBottom: "25px",
        }}
      >

        <h2
          style={{
            margin: 0,
          }}
        >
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

      {/* =====================================================
          SUMMARY CARDS
      ===================================================== */}

      <div
        style={{
          display: "grid",

          gridTemplateColumns:
            "repeat(auto-fit,minmax(220px,1fr))",

          gap: "18px",

          marginBottom: "25px",
        }}
      >

        {/* REVENUE */}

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

        {/* PAYOUT */}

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

        {/* PROFIT */}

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

        {/* TOTAL BOOKINGS */}

        <div style={cardStyle}>

          <p style={labelStyle}>
            Total Bookings
          </p>

          <h2 style={amountStyle}>
            {bookings.length}
          </h2>

        </div>

      </div>

      {/* =====================================================
          TABLE
      ===================================================== */}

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
                  "#f3f4f6",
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

                  {/* ID */}

                  <td style={tdStyle}>
                    {b._id?.slice(-6)}
                  </td>

                  {/* PATIENT */}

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

                      <PersonIcon
                        fontSize="small"
                      />

                      {
                        b.patientId
                          ?.name
                      }

                    </div>
                  </td>

                  {/* PROVIDER */}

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

                  {/* DATE */}

                  <td style={tdStyle}>
                    {new Date(
                      b.createdAt
                    ).toLocaleDateString()}
                  </td>

                  {/* DURATION */}

                  <td style={tdStyle}>
                    {b.duration || 0} min
                  </td>

                  {/* CLIENT PAID */}

                  <td style={tdStyle}>
                    ₹
                    {formatMoney(
                      b.clientAmount
                    )}
                  </td>

                  {/* PROFIT */}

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

                  {/* ACTION */}

                  <td style={tdStyle}>

                    <button
                      onClick={() =>
                        getSingleBooking(
                          b._id
                        )
                      }

                      style={{
                        border:
                          "none",

                        background:
                          "#111827",

                        color:
                          "#fff",

                        padding:
                          "7px 14px",

                        borderRadius:
                          "6px",

                        cursor:
                          "pointer",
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

      {/* =====================================================
          DETAILS MODAL
      ===================================================== */}

      <Dialog
        open={!!selected}
        onClose={() =>
          setSelected(null)
        }

        fullWidth

        maxWidth="sm"
      >

        <DialogTitle>
          Booking Details
        </DialogTitle>

        <DialogContent dividers>

          {selected && (

            <div
              style={{
                lineHeight: "2.2",
              }}
            >

              {/* BOOKING ID */}

              <p>
                <b>ID:</b>{" "}
                {selected._id}
              </p>

              <hr />

              {/* PATIENT */}

              <p>

                <PersonIcon
                  fontSize="small"
                />{" "}

                <b>Patient:</b>{" "}

                {
                  selected
                    ?.patientId
                    ?.name
                }

              </p>

              <p>
                <b>Phone:</b>{" "}
                {
                  selected
                    ?.patientId
                    ?.phoneNumber
                }
              </p>

              <hr />

              {/* PROVIDER */}

              <p>

                <LocalHospitalIcon
                  fontSize="small"
                />{" "}

                <b>Provider:</b>{" "}

                {
                  selected
                    ?.providerId
                    ?.name
                }

              </p>

              <p>
                <b>Provider Phone:</b>{" "}
                {
                  selected
                    ?.providerId
                    ?.phone
                }
              </p>

              <hr />

              {/* DURATION */}

              <p>

                <TimerIcon
                  fontSize="small"
                />{" "}

                <b>Duration:</b>{" "}

                {
                  selected
                    ?.duration
                }{" "}
                min

              </p>

              {/* CLIENT PAID */}

              <p>

                <CurrencyRupeeIcon
                  fontSize="small"
                />{" "}

                <b>Client Paid:</b> ₹

                {formatMoney(
                  selected?.clientAmount
                )}

              </p>

              {/* PROVIDER EARNED */}

              <p>
                <b>Provider Earned:</b>{" "}
                ₹
                {formatMoney(
                  selected?.providerAmount
                )}
              </p>

              {/* PROFIT */}

              <p>
                <b>Company Profit:</b>{" "}
                ₹
                {formatMoney(
                  selected?.profit
                )}
              </p>

              <hr />

              {/* OTP */}

              <p>
                <b>OTP Verified:</b>{" "}
                {selected?.isOtpVerified
                  ? "Yes"
                  : "No"}
              </p>

              {/* RATE */}

              <p>
                <b>Rate / Min:</b>{" "}
                ₹
                {formatMoney(
                  selected?.ratePerMinute
                )}
              </p>

              {/* START */}

              <p>
                <b>Start Time:</b>{" "}
                {new Date(
                  selected?.startTime
                ).toLocaleString()}
              </p>

              {/* END */}

              <p>
                <b>End Time:</b>{" "}
                {new Date(
                  selected?.endTime
                ).toLocaleString()}
              </p>

              {/* ADDRESS */}

              <p>
                <b>Address:</b>{" "}
                {
                  selected
                    ?.location
                    ?.address ||
                    "N/A"
                }
              </p>

            </div>
          )}

        </DialogContent>

        <DialogActions>

          <Button
            variant="contained"
            onClick={() =>
              setSelected(null)
            }
          >
            Close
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