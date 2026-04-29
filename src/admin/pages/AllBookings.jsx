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
export default function AllBookings() {
  const [bookings, setBookings] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const dummy = [
      {
        id: "B001",
        patient: "Rahul Sharma",
        provider: "Rohit Verma",
        status: "pending",
        otp: "1234",
        duration: 0,
        amount: 0,
      },
      {
        id: "B002",
        patient: "Amit Verma",
        provider: "Ankit Sharma",
        status: "started",
        otp: "5678",
        duration: 25,
        amount: 60,
      },
      {
        id: "B003",
        patient: "Priya Singh",
        provider: "Raj Patel",
        status: "completed",
        otp: "2222",
        duration: 45,
        amount: 110,
      },
    ];

    setBookings(dummy);
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h2 style={{marginBottom:"10px"}}>All Bookings (Auto Flow)</h2>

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
            {bookings.map((b) => (
              <tr key={b.id}>
                <td>{b.id}</td>
                <td>{b.patient}</td>
                <td>{b.provider}</td>

                {/* Status */}
                <td>
                  <span
                    style={{
                      padding: "4px 10px",
                      borderRadius: "12px",
                      color: "#fff",
                      background:
                        b.status === "completed"
                          ? "#22c55e"
                          : b.status === "started"
                          ? "#3b82f6"
                          : "#f59e0b",
                    }}
                  >
                    {b.status}
                  </span>
                </td>

                <td>{b.otp}</td>
                <td>{b.duration} min</td>
                <td>₹{b.amount}</td>

                <td>
                  <button onClick={() => setSelected(b)}>👁</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

        {/* 🔥 MUI DIALOG */}
        <Dialog
        open={!!selected}
        onClose={() => setSelected(null)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Booking Details</DialogTitle>

        <DialogContent dividers>
          {selected && (
            <div style={{ lineHeight: "2" }}>
              <p><b>ID:</b> {selected.id}</p>
              <p><b>Patient:</b> {selected.patient}</p>
              <p><b>Provider:</b> {selected.provider}</p>

              <hr />

              <p><b>Status:</b> {selected.status}</p>
              <p><b>OTP:</b> {selected.otp}</p>
              <p><b>Duration:</b> {selected.duration} min</p>
              <p><b>Amount:</b> ₹{selected.amount}</p>
            </div>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setSelected(null)} variant="contained">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}