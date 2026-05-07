import { useEffect, useState } from "react";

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

      if (response.success) {
        setServices(response.data || []);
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
  const getSingleBooking = async (bookingId) => {
    try {

      const response = await server_post_json(
        live_bookings,
        { bookingId }
      );

      console.log("SINGLE LIVE:", response);

      if (response.success) {
        setSelected(response.data);
      }

    } catch (error) {
      console.error("SINGLE LIVE ERROR:", error);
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

  return (
    <div style={{ padding: "20px" }}>

      <h2>Live Services</h2>

      {/* =====================================================
          TABLE
      ===================================================== */}
      <div className="table-container">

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
                    >
                      👁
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
        maxWidth="sm"
      >

        <DialogTitle>
          Live Service Details
        </DialogTitle>

        <DialogContent dividers>

          {selected && (

            <div style={{ lineHeight: "2" }}>

              {/* BOOKING */}
              <p>
                <b>ID:</b>{" "}
                {selected._id}
              </p>

              <hr />

              {/* PATIENT */}
              <p>
                <PersonIcon fontSize="small" />{" "}
                <b>Patient:</b>{" "}
                {selected.patientId?.name}
              </p>

              <p>
                <b>Phone:</b>{" "}
                {selected.patientId?.phoneNumber}
              </p>

              <hr />

              {/* PROVIDER */}
              <p>
                <LocalHospitalIcon fontSize="small" />{" "}
                <b>Provider:</b>{" "}
                {selected.providerId?.name}
              </p>

              <p>
                <b>Provider Phone:</b>{" "}
                {selected.providerId?.phone}
              </p>

              <hr />

              {/* STATUS */}
              <p>
                <Chip
                  label="LIVE"
                  color="error"
                  size="small"
                />
              </p>

              {/* TIMER */}
              <p>
                <TimerIcon fontSize="small" />{" "}
                <b>Duration:</b>{" "}
                {selected.liveDuration || 0} min
              </p>

              {/* AMOUNT */}
              <p>
                <CurrencyRupeeIcon fontSize="small" />{" "}
                <b>Live Amount:</b> ₹
                {(selected.liveAmount || 0).toFixed(2)}
              </p>

              <hr />

              {/* LOCATION */}
              <p>
                <b>Address:</b>{" "}
                {selected.location?.address || "N/A"}
              </p>

            </div>
          )}

        </DialogContent>

        <DialogActions>

          <Button
            onClick={() => setSelected(null)}
            variant="contained"
          >
            Close
          </Button>

        </DialogActions>

      </Dialog>

    </div>
  );
}