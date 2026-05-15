import { useEffect, useState } from "react";

// MUI
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from "@mui/material";

import {
  all_bookings,
  server_post_json,
} from "../services/Serviceconnection.js";

export default function AllBookings() {

  const [bookings, setBookings] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);

  // =====================================================
  // 🔥 GET ALL BOOKINGS
  // =====================================================
  const fetchBookings = async () => {
    try {

      setLoading(true);

      const response = await server_post_json(
        all_bookings,
        {}
      );

      console.log("ALL BOOKINGS RESPONSE:", response);

      if (response.success) {
        setBookings(response.data || []);
      }

    } catch (error) {
      console.error("FETCH BOOKINGS ERROR:", error);
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // 🔥 GET SINGLE BOOKING
  // =====================================================
  const getSingleBooking = async (bookingId) => {
    try {

      const response = await server_post_json(
        all_bookings,
        { bookingId }
      );

      console.log("SINGLE BOOKING:", response);

      if (response.success) {
        setSelected(response.data);
      }

    } catch (error) {
      console.error("SINGLE BOOKING ERROR:", error);
    }
  };

  // =====================================================
  // 🔥 INITIAL LOAD
  // =====================================================
  useEffect(() => {
    fetchBookings();
  }, []);

  return (
    <div style={{ padding: "20px" }}>

      <h2 style={{
          marginBottom:"10px",
          fontWeight: "500",
          fontSize: "34px",
        }}>
        All Bookings
      </h2>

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
              <th>OTP</th>
              <th>Duration</th>
              <th>Amount</th>
              <th>View</th>
            </tr>
          </thead>

          <tbody>

            {loading ? (
              <tr>
                <td colSpan="8">Loading...</td>
              </tr>
            ) : bookings.length === 0 ? (
              <tr>
                <td colSpan="8">No bookings found</td>
              </tr>
            ) : (
              bookings.map((b) => (

                <tr key={b._id}>

                  {/* ID */}
                  <td>
                    {b._id?.slice(-6)}
                  </td>

                  {/* Patient */}
                  <td>
                    {b.patientId?.name || "N/A"}
                  </td>

                  {/* Provider */}
                  <td>
                    {b.providerId?.name || "Not Assigned"}
                  </td>

                  {/* STATUS */}
                  <td>
                    <span
                      style={{
                        padding: "4px 10px",
                        borderRadius: "12px",
                        color: "#fff",
                        fontSize: "13px",

                        background:
                          b.status === "completed"
                            ? "#22c55e"
                            : b.status === "started"
                            ? "#3b82f6"
                            : b.status === "assigned"
                            ? "#8b5cf6"
                            : "#f59e0b",
                      }}
                    >
                      {b.status}
                    </span>
                  </td>

                  {/* OTP */}
                  <td>
                    {b.otp}
                  </td>

                  {/* DURATION */}
                  <td>
                    {b.duration || 0} min
                  </td>

                  {/* AMOUNT */}
                  <td>
                    ₹{b.clientAmount || 0}
                  </td>

                  {/* VIEW */}
                  <td>
                    <button
                      onClick={() => getSingleBooking(b._id)}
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
          BOOKING DETAILS DIALOG
      ===================================================== */}
      <Dialog
        open={!!selected}
        onClose={() => setSelected(null)}
        fullWidth
        maxWidth="sm"
      >

        <DialogTitle>
          Booking Details
        </DialogTitle>

        <DialogContent dividers>

          {selected && (
            <div style={{ lineHeight: "2" }}>

              <p>
                <b>Booking ID:</b>{" "}
                {selected._id}
              </p>

              <hr />

              {/* PATIENT */}
              <p>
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
                <b>Provider:</b>{" "}
                {selected.providerId?.name || "Not Assigned"}
              </p>

              <p>
                <b>Provider Phone:</b>{" "}
                {selected.providerId?.phone || "N/A"}
              </p>

              <hr />

              {/* BOOKING */}
              <p>
                <b>Status:</b>{" "}
                {selected.status}
              </p>

              <p>
                <b>OTP:</b>{" "}
                {selected.otp}
              </p>

              <p>
                <b>Duration:</b>{" "}
                {selected.duration || 0} min
              </p>

              <p>
                <b>Client Paid:</b>{" "}
                ₹{selected.clientAmount || 0}
              </p>

              <p>
                <b>Provider Earned:</b>{" "}
                ₹{selected.providerAmount || 0}
              </p>

              <p>
                <b>Company Profit:</b>{" "}
                ₹{selected.profit || 0}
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