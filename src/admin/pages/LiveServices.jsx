import { useEffect, useState } from "react";
import axios from "axios";
// MUI
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Chip,
} from "@mui/material";

// API
import {
  live_bookings,
  server_post_json,
} from "../services/Serviceconnection.js";

// Icons
import PersonIcon from "@mui/icons-material/Person";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import TimerIcon from "@mui/icons-material/Timer";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";

export default function LiveServices() {

  const [services, setServices] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);

  // =====================================================
  // 🔥 FETCH LIVE SERVICES
  // =====================================================
  const fetchLiveServices = async () => {
    try {

      setLoading(true);

      const response = await server_post_json(
        live_bookings,
        {}
      );

      console.log("LIVE BOOKINGS:", response);

      const liveData = response?.data;

      if (liveData?.success) {
      
        setServices(
          liveData.data || []
        );
      }
    } catch (error) {
      console.error("LIVE BOOKINGS ERROR:", error);
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // 🔥 GET SINGLE LIVE BOOKING
  // =====================================================
  const getSingleBooking = async (
    bookingId
  ) => {
  
    try {
  
      const response =
        await server_post_json(
          live_bookings,
          { bookingId }
        );
  
      console.log(
        "SINGLE LIVE:",
        response
      );
  
      const singleData =
        response?.data;
  
      if (singleData?.success) {
  
        const booking =
          singleData.data;
  
        // =====================================================
        // 🔥 LIVE CALCULATION
        // =====================================================
  
        let duration = 0;
  
        let amount = 0;
  
        if (booking?.startTime) {
  
          duration = Math.floor(
            (
              new Date() -
              new Date(
                booking.startTime
              )
            ) / 60000
          );
  
          amount = duration * 2.3;
        }
  
        // =====================================================
        // 🌍 GET LOCATION
        // =====================================================
  
        let locationText =
          "Address not available";
  
        if (
          booking?.location?.lat &&
          booking?.location?.lng
        ) {
  
          const loc =
            await getLocationName(
              booking.location.lat,
              booking.location.lng
            );
  
          locationText =
            `${loc.city}, ${loc.state}, ${loc.country}`;
        }
  
        // =====================================================
        // 🔥 SET DATA
        // =====================================================
  
        setSelected({
  
          ...booking,
  
          liveDuration: duration,
  
          liveAmount: amount,
  
          readableLocation:
            locationText,
        });
      }
  
    } catch (error) {
  
      console.error(
        "SINGLE LIVE ERROR:",
        error
      );
    }
  };
  // =====================================================
  // 🔥 INITIAL FETCH
  // =====================================================
  useEffect(() => {
    fetchLiveServices();
  }, []);

  // =====================================================
  // 🔥 LIVE TIMER UPDATE
  // =====================================================
  useEffect(() => {

    const interval = setInterval(() => {

      setServices((prev) =>
        prev.map((s) => {

          if (!s.startTime) return s;

          // 🔥 DURATION
          const duration = Math.floor(
            (new Date() - new Date(s.startTime)) / 60000
          );

          // 🔥 LIVE AMOUNT
          const amount = duration * 2.3;

          return {
            ...s,
            liveDuration: duration,
            liveAmount: amount,
          };
        })
      );

    }, 1000);

    return () => clearInterval(interval);

  }, []);
// =====================================================
// 🌍 GET LOCATION NAME
// =====================================================

const getLocationName = async (
  lat,
  lon
) => {

  try {

    const response =
      await axios.get(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`
      );

    const address =
      response?.data?.address;

    return {

      city:
        address?.city ||
        address?.town ||
        address?.village ||
        "",

      state:
        address?.state || "",

      country:
        address?.country || "",
    };

  } catch (error) {

    return {

      city: "Unknown",

      state: "",

      country: "",
    };
  }
};
  return (
    <div style={{ padding: "20px",
     
      fontSize: "34px",
      fontWeight: "500",
     }}>

      <h2>Live Services</h2>

      {/* =====================================================
          TABLE
      ===================================================== */}
   
           <div className="table-container "
           style={{
    marginTop: "30px",
  }}
           >
        <table>

          <thead>
            <tr>
              <th>ID</th>
              <th>Patient</th>
              <th>Provider</th>
              <th>Status</th>
              <th>Duration</th>
              <th>Amount</th>
              <th>View</th>
            </tr>
          </thead>

          <tbody>

            {loading ? (
              <tr>
                <td colSpan="7">Loading...</td>
              </tr>
            ) : services.length === 0 ? (
              <tr>
                <td colSpan="7">No live services found</td>
              </tr>
            ) : (
              services.map((s) => (

                <tr key={s._id}>

                  {/* ID */}
                  <td>
                    {s._id?.slice(-6)}
                  </td>

                  {/* PATIENT */}
                  <td>
                    {s.patientId?.name || "N/A"}
                  </td>

                  {/* PROVIDER */}
                  <td>
                    {s.providerId?.name || "N/A"}
                  </td>

                  {/* LIVE STATUS */}
                  <td>
                    <span
                      style={{
                        background: "#ef4444",
                        color: "#fff",
                        padding: "4px 10px",
                        borderRadius: "12px",
                        fontSize: "12px",
                      }}
                    >
                      LIVE
                    </span>
                  </td>

                  {/* DURATION */}
                  <td>
                    {s.liveDuration || 0} min
                  </td>

                  {/* LIVE AMOUNT */}
                  <td>
                    ₹{(s.liveAmount || 0).toFixed(2)}
                  </td>

                  {/* VIEW */}

                  <td>
  <button
    onClick={() => getSingleBooking(s._id)}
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

      {/* =====================================================
          DIALOG
      ===================================================== */}
    <Dialog
  open={!!selected}
  onClose={() => setSelected(null)}
  fullWidth
  maxWidth="md"
>

  {/* =====================================================
      HEADER
  ===================================================== */}

  <DialogTitle
    style={{
      background: "#1976D2",
      color: "#fff",
      fontWeight: "700",
      fontSize: "22px",
    }}
  >
    🚑 Live Service Details
  </DialogTitle>

  {/* =====================================================
      CONTENT
  ===================================================== */}

  <DialogContent
    dividers
    style={{
      background: "#f9fafb",
      padding: "25px",
    }}
  >

    {selected && (

      <div
        style={{
          display: "grid",
          gap: "20px",
        }}
      >

        {/* =====================================================
            STATUS CARD
        ===================================================== */}

        <div
          style={{
            background: "#fff",
            borderRadius: "14px",
            padding: "18px",
            boxShadow:
              "0 4px 12px rgba(0,0,0,0.06)",
          }}
        >

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >

            <div>

              <h2
                style={{
                  margin: 0,
                  color: "#111827",
                }}
              >
                Booking ID
              </h2>

              <p
                style={{
                  marginTop: "5px",
                  color: "#6b7280",
                }}
              >
                {selected._id}
              </p>

            </div>

            <Chip
              label={
                selected.status?.toUpperCase()
              }

              color={
                selected.status === "started"
                  ? "error"
                  : selected.status === "completed"
                  ? "success"
                  : "warning"
              }

              style={{
                fontWeight: "700",
                fontSize: "14px",
              }}
            />

          </div>

        </div>

        {/* =====================================================
            USER + PROVIDER GRID
        ===================================================== */}

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "20px",
          }}
        >

          {/* =====================================================
              PATIENT
          ===================================================== */}

          <div
            style={{
              background: "#fff",
              borderRadius: "14px",
              padding: "20px",
              boxShadow:
                "0 4px 12px rgba(0,0,0,0.06)",
            }}
          >

            <h3
              style={{
                color: "#2563eb",
                marginBottom: "15px",
              }}
            >
              👤 Patient Details
            </h3>

            <p>
              <b>Name:</b>
              {" "}
              {selected.patientId?.name || "N/A"}
            </p>

            <p>
              <b>Phone:</b>
              {" "}
              {selected.patientId?.phoneNumber || "N/A"}
            </p>

          </div>

          {/* =====================================================
              PROVIDER
          ===================================================== */}

          <div
            style={{
              background: "#fff",
              borderRadius: "14px",
              padding: "20px",
              boxShadow:
                "0 4px 12px rgba(0,0,0,0.06)",
            }}
          >

            <h3
              style={{
                color: "#16a34a",
                marginBottom: "15px",
              }}
            >
              🏥 Provider Details
            </h3>

            {selected.providerId ? (

              <>

                <p>
                  <b>Name:</b>
                  {" "}
                  {selected.providerId?.name}
                </p>

                <p>
                  <b>Phone:</b>
                  {" "}
                  {selected.providerId?.phone}
                </p>

              </>

            ) : (

              <p
                style={{
                  color: "#ef4444",
                  fontWeight: "600",
                }}
              >
                Provider not assigned yet
              </p>
            )}

          </div>

        </div>

        {/* =====================================================
            SERVICE INFO
        ===================================================== */}

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "20px",
          }}
        >

          {/* DURATION */}
          <div
            style={{
              background: "#fff",
              borderRadius: "14px",
              padding: "20px",
              boxShadow:
                "0 4px 12px rgba(0,0,0,0.06)",
            }}
          >

            <h4
              style={{
                color: "#6d28d9",
                marginBottom: "10px",
              }}
            >
              ⏱ Duration
            </h4>

            <h2
              style={{
                margin: 0,
              }}
            >
              {selected.liveDuration || 0}
              {" "}
              min
            </h2>

          </div>

          {/* AMOUNT */}
          <div
            style={{
              background: "#fff",
              borderRadius: "14px",
              padding: "20px",
              boxShadow:
                "0 4px 12px rgba(0,0,0,0.06)",
            }}
          >

            <h4
              style={{
                color: "#059669",
                marginBottom: "10px",
              }}
            >
              💰 Live Amount
            </h4>

            <h2
              style={{
                margin: 0,
              }}
            >
              ₹
              {(selected.liveAmount || 0).toFixed(2)}
            </h2>

          </div>

          {/* OTP */}
          <div
            style={{
              background: "#fff",
              borderRadius: "14px",
              padding: "20px",
              boxShadow:
                "0 4px 12px rgba(0,0,0,0.06)",
            }}
          >

            <h4
              style={{
                color: "#ea580c",
                marginBottom: "10px",
              }}
            >
              🔐 OTP
            </h4>

            <h2
              style={{
                margin: 0,
              }}
            >
              {selected.otp || "----"}
            </h2>

          </div>

        </div>

        {/* =====================================================
            LOCATION
        ===================================================== */}

        <div
          style={{
            background: "#fff",
            borderRadius: "14px",
            padding: "20px",
            boxShadow:
              "0 4px 12px rgba(0,0,0,0.06)",
          }}
        >

          <h3
            style={{
              color: "#dc2626",
              marginBottom: "15px",
            }}
          >
            📍 Location Details
          </h3>

          <p>
            <b>Address:</b>
            {" "}
            {selected.readableLocation}
          </p>

          <p>
            <b>Latitude:</b>
            {" "}
            {selected.location?.lat}
          </p>

          <p>
            <b>Longitude:</b>
            {" "}
            {selected.location?.lng}
          </p>

        </div>

        {/* =====================================================
            TIMINGS
        ===================================================== */}

        <div
          style={{
            background: "#fff",
            borderRadius: "14px",
            padding: "20px",
            boxShadow:
              "0 4px 12px rgba(0,0,0,0.06)",
          }}
        >

          <h3
            style={{
              color: "#0f766e",
              marginBottom: "15px",
            }}
          >
            🕒 Time Details
          </h3>

          <p>
            <b>Created:</b>
            {" "}
            {
              new Date(
                selected.createdAt
              ).toLocaleString()
            }
          </p>

          <p>
            <b>Started:</b>
            {" "}
            {
              selected.startTime
                ? new Date(
                    selected.startTime
                  ).toLocaleString()
                : "Not started"
            }
          </p>

          <p>
            <b>Ended:</b>
            {" "}
            {
              selected.endTime
                ? new Date(
                    selected.endTime
                  ).toLocaleString()
                : "Not completed"
            }
          </p>

        </div>

      </div>
    )}

  </DialogContent>

  {/* =====================================================
      FOOTER
  ===================================================== */}

  <DialogActions
    style={{
      padding: "15px 20px",
      background: "#f3f4f6",
    }}
  >

    <Button
      onClick={() => setSelected(null)}

      variant="contained"

      style={{
        background: "#1976D2",
      }}
    >
      Close
    </Button>

  </DialogActions>

</Dialog>
    </div>
  );
}