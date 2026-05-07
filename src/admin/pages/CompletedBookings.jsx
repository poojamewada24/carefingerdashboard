import { useEffect, useState } from "react";

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from "@mui/material";

// API
import {
  completed_bookings,
  server_post_json,
} from "../services/Serviceconnection.js";

// Icons
import PersonIcon from "@mui/icons-material/Person";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import TimerIcon from "@mui/icons-material/Timer";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";

export default function CompletedBookings() {

  const [bookings, setBookings] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);

  // =====================================================
  // 🔥 FETCH COMPLETED BOOKINGS
  // =====================================================
  const fetchCompletedBookings = async () => {
    try {

      setLoading(true);

      const response = await server_post_json(
        completed_bookings,
        {}
      );

      console.log("COMPLETED BOOKINGS:", response);

      if (response.success) {
        setBookings(response.data || []);
      }

    } catch (error) {
      console.error("COMPLETED BOOKINGS ERROR:", error);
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
        completed_bookings,
        { bookingId }
      );

      console.log("SINGLE COMPLETED:", response);

      if (response.success) {
        setSelected(response.data);
      }

    } catch (error) {
      console.error("SINGLE COMPLETED ERROR:", error);
    }
  };

  // =====================================================
  // 🔥 INITIAL LOAD
  // =====================================================
  useEffect(() => {
    fetchCompletedBookings();
  }, []);

  // =====================================================
  // 🔥 SUMMARY CALCULATIONS
  // =====================================================
  const totalRevenue = bookings.reduce(
    (sum, b) => sum + (b.clientAmount || 0),
    0
  );

  const totalPayout = bookings.reduce(
    (sum, b) => sum + (b.providerAmount || 0),
    0
  );

  const totalProfit = bookings.reduce(
    (sum, b) => sum + (b.profit || 0),
    0
  );

  return (
    <div style={{ padding: "20px" }}>

      <h2>Completed Bookings</h2>

      {/* =====================================================
          SUMMARY
      ===================================================== */}
      <div
        style={{
          marginBottom: "20px",
          display: "flex",
          gap: "20px",
          flexWrap: "wrap",
        }}
      >

        {/* TOTAL REVENUE */}
        <div
          style={{
            background: "#fff",
            padding: "15px",
            borderRadius: "10px",
            minWidth: "220px",
            boxShadow: "0 0 10px rgba(0,0,0,0.08)",
          }}
        >
          <h4>Total Revenue</h4>

          <h2 style={{ color: "#16a34a" }}>
            ₹{totalRevenue.toFixed(2)}
          </h2>
        </div>

        {/* PROVIDER PAYOUT */}
        <div
          style={{
            background: "#fff",
            padding: "15px",
            borderRadius: "10px",
            minWidth: "220px",
            boxShadow: "0 0 10px rgba(0,0,0,0.08)",
          }}
        >
          <h4>Provider Payout</h4>

          <h2 style={{ color: "#2563eb" }}>
            ₹{totalPayout.toFixed(2)}
          </h2>
        </div>

        {/* PROFIT */}
        <div
          style={{
            background: "#fff",
            padding: "15px",
            borderRadius: "10px",
            minWidth: "220px",
            boxShadow: "0 0 10px rgba(0,0,0,0.08)",
          }}
        >
          <h4>Company Profit</h4>

          <h2 style={{ color: "#dc2626" }}>
            ₹{totalProfit.toFixed(2)}
          </h2>
        </div>

      </div>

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
              <th>Date</th>
              <th>Duration</th>
              <th>Client Paid</th>
              <th>Profit</th>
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
                <td colSpan="8">No completed bookings found</td>
              </tr>
            ) : (
              bookings.map((b) => (

                <tr key={b._id}>

                  {/* ID */}
                  <td>
                    {b._id?.slice(-6)}
                  </td>

                  {/* PATIENT */}
                  <td>
                    {b.patientId?.name || "N/A"}
                  </td>

                  {/* PROVIDER */}
                  <td>
                    {b.providerId?.name || "N/A"}
                  </td>

                  {/* DATE */}
                  <td>
                    {new Date(
                      b.createdAt
                    ).toLocaleDateString()}
                  </td>

                  {/* DURATION */}
                  <td>
                    {b.duration || 0} min
                  </td>

                  {/* CLIENT PAID */}
                  <td>
                    ₹{b.clientAmount || 0}
                  </td>

                  {/* PROFIT */}
                  <td>
                    ₹{b.profit || 0}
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
          DETAILS DIALOG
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

              {/* DURATION */}
              <p>
                <TimerIcon fontSize="small" />{" "}
                <b>Duration:</b>{" "}
                {selected.duration || 0} min
              </p>

              {/* CLIENT PAID */}
              <p>
                <CurrencyRupeeIcon fontSize="small" />{" "}
                <b>Client Paid:</b> ₹
                {selected.clientAmount || 0}
              </p>

              {/* PROVIDER EARNED */}
              <p>
                <b>Provider Earned:</b> ₹
                {selected.providerAmount || 0}
              </p>

              {/* PROFIT */}
              <p>
                <b>Company Profit:</b> ₹
                {selected.profit || 0}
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