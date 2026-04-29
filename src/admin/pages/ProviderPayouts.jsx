import { useEffect, useState } from "react";

// MUI Dialog
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
} from "@mui/material";

export default function ProviderPayouts() {
  const [payouts, setPayouts] = useState([]);
  const [selected, setSelected] = useState(null);
  const [amount, setAmount] = useState("");

  useEffect(() => {
    setPayouts([
      {
        id: "P001",
        name: "Rohit Verma",
        totalEarned: 3200,
        paid: 2000,
        pending: 1200,
      },
      {
        id: "P002",
        name: "Amit Sharma",
        totalEarned: 1500,
        paid: 1500,
        pending: 0,
      },
    ]);
  }, []);

  // 🔥 Summary
  const totalEarned = payouts.reduce((s, p) => s + p.totalEarned, 0);
  const totalPaid = payouts.reduce((s, p) => s + p.paid, 0);
  const totalPending = payouts.reduce((s, p) => s + p.pending, 0);

  // 🔥 Handle payout
  const handlePay = () => {
    setPayouts((prev) =>
      prev.map((p) => {
        if (p.id !== selected.id) return p;

        const payAmount = Number(amount);

        if (payAmount > p.pending) return p;

        const newPaid = p.paid + payAmount;
        const newPending = p.pending - payAmount;

        return {
          ...p,
          paid: newPaid,
          pending: newPending,
        };
      })
    );

    setSelected(null);
    setAmount("");
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Provider Payouts</h2>

      {/* 🔥 Summary */}
      <div style={{ marginBottom: "15px" }}>
        <p><b>Total Earned:</b> ₹{totalEarned}</p>
        <p><b>Total Paid:</b> ₹{totalPaid}</p>
        <p><b>Total Pending:</b> ₹{totalPending}</p>
      </div>

      {/* Table */}
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Provider</th>
              <th>Total Earned</th>
              <th>Paid</th>
              <th>Pending</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {payouts.map((p, i) => (
              <tr key={p.id}>
                <td>{i + 1}</td>
                <td>{p.name}</td>

                <td>₹{p.totalEarned}</td>

                <td style={{ color: "green" }}>₹{p.paid}</td>

                <td style={{ color: "orange" }}>₹{p.pending}</td>

                <td>
                  <span
                    style={{
                      background:
                        p.pending === 0 ? "#22c55e" : "#f59e0b",
                      color: "#fff",
                      padding: "4px 10px",
                      borderRadius: "10px",
                    }}
                  >
                    {p.pending === 0 ? "Paid" : "Pending"}
                  </span>
                </td>

                <td>
                  {p.pending > 0 && (
                    <button
                      onClick={() => setSelected(p)}
                      style={{
                        background: "#3b82f6",
                        color: "#fff",
                        padding: "6px 10px",
                        borderRadius: "5px",
                      }}
                    >
                      Pay
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 🔥 MUI Dialog */}
      <Dialog open={!!selected} onClose={() => setSelected(null)}>
        <DialogTitle>Pay Provider</DialogTitle>

        <DialogContent>
          {selected && (
            <>
              <p><b>{selected.name}</b></p>
              <p>Pending: ₹{selected.pending}</p>

              <TextField
                fullWidth
                label="Enter Amount"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                style={{ marginTop: "10px" }}
              />
            </>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setSelected(null)}>Cancel</Button>
          <Button variant="contained" onClick={handlePay}>
            Pay
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}