import { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from "@mui/material";

import PersonIcon from "@mui/icons-material/Person";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import TimerIcon from "@mui/icons-material/Timer";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";

export default function CompletedBookings() {
  const [bookings, setBookings] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const dummy = [
      {
        id: "B003",
        patient: "Priya Singh",
        provider: "Raj Patel",
        duration: 45,
        clientAmount: 110,
        providerAmount: 80,
        profit: 30,
        date: new Date(),
      },
      {
        id: "B004",
        patient: "Rahul Sharma",
        provider: "Rohit Verma",
        duration: 30,
        clientAmount: 70,
        providerAmount: 50,
        profit: 20,
        date: new Date(),
      },
    ];

    setBookings(dummy);
  }, []);

  // 🔥 Summary calculations
  const totalRevenue = bookings.reduce((sum, b) => sum + b.clientAmount, 0);
  const totalPayout = bookings.reduce((sum, b) => sum + b.providerAmount, 0);
  const totalProfit = bookings.reduce((sum, b) => sum + b.profit, 0);

  return (
    <div style={{ padding: "20px" }}>
      <h2>Completed Bookings</h2>

      {/* 🔥 Summary */}
      <div style={{ marginBottom: "15px" }}>
        <p><b>Total Revenue:</b> ₹{totalRevenue}</p>
        <p><b>Provider Payout:</b> ₹{totalPayout}</p>
        <p><b>Profit:</b> ₹{totalProfit}</p>
      </div>

      {/* TABLE */}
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
            {bookings.map((b) => (
              <tr key={b.id}>
                <td>{b.id}</td>
                <td>{b.patient}</td>
                <td>{b.provider}</td>
                <td>{new Date(b.date).toLocaleDateString()}</td>
                <td>{b.duration} min</td>
                <td>₹{b.clientAmount}</td>
                <td>₹{b.profit}</td>

                <td>
                  <button onClick={() => setSelected(b)}>👁</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 🔥 Dialog */}
      <Dialog open={!!selected} onClose={() => setSelected(null)} fullWidth maxWidth="xs">
        <DialogTitle>Booking Details</DialogTitle>

        <DialogContent dividers>
          {selected && (
            <div style={{ lineHeight: "2" }}>
              <p><b>ID:</b> {selected.id}</p>

              <p>
                <PersonIcon fontSize="small" /> <b>Patient:</b> {selected.patient}
              </p>

              <p>
                <LocalHospitalIcon fontSize="small" /> <b>Provider:</b> {selected.provider}
              </p>

              <hr />

              <p>
                <TimerIcon fontSize="small" /> <b>Duration:</b> {selected.duration} min
              </p>

              <p>
                <CurrencyRupeeIcon fontSize="small" /> <b>Client Paid:</b> ₹{selected.clientAmount}
              </p>

              <p><b>Provider Earned:</b> ₹{selected.providerAmount}</p>
              <p><b>Platform Profit:</b> ₹{selected.profit}</p>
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