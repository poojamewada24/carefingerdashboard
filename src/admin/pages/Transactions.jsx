import { useEffect, useState } from "react";

// MUI Dialog
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from "@mui/material";

// Icons
import PersonIcon from "@mui/icons-material/Person";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const dummy = [
      {
        id: "TXN001",
        bookingId: "B001",
        user: "Rahul Sharma",
        provider: "Rohit Verma",
        amount: 46,
        providerEarn: 34,
        companyProfit: 12,
        type: "debit",
        status: "success",
        createdAt: new Date(),
      },
      {
        id: "TXN002",
        bookingId: "B002",
        user: "Amit Verma",
        provider: "Ankit Sharma",
        amount: 23,
        providerEarn: 17,
        companyProfit: 6,
        type: "debit",
        status: "success",
        createdAt: new Date(),
      },
    ];

    setTransactions(dummy);
  }, []);

  // 🔥 Filter
  const filtered = transactions.filter((t) =>
    `${t.id} ${t.user} ${t.bookingId}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // 🔥 Summary
  const totalRevenue = transactions.reduce((s, t) => s + t.amount, 0);
  const totalPayout = transactions.reduce((s, t) => s + t.providerEarn, 0);
  const totalProfit = transactions.reduce((s, t) => s + t.companyProfit, 0);

  return (
    <div style={{ padding: "20px" }}>
      <h2>Transactions</h2>

      {/* 🔥 Summary */}
      <div style={{ marginBottom: "15px" }}>
        <p><b>Total Revenue:</b> ₹{totalRevenue}</p>
        <p><b>Provider Payout:</b> ₹{totalPayout}</p>
        <p><b>Profit:</b> ₹{totalProfit}</p>
      </div>

      {/* Search */}
      <input
        placeholder="Search by txn ID, user, booking..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{
          marginBottom: "15px",
          padding: "8px",
          borderRadius: "6px",
          border: "1px solid #ccc",
        }}
      />

      {/* Table */}
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Txn ID</th>
              <th>Booking</th>
              <th>User</th>
              <th>Provider</th>
              <th>Total</th>
              <th>Payout</th>
              <th>Profit</th>
              <th>Status</th>
              <th>View</th>
            </tr>
          </thead>

          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan="10">No transactions found</td>
              </tr>
            ) : (
              filtered.map((t, i) => (
                <tr key={t.id}>
                  <td>{i + 1}</td>
                  <td>{t.id}</td>
                  <td>{t.bookingId}</td>
                  <td>{t.user}</td>
                  <td>{t.provider}</td>

                  <td>₹{t.amount}</td>

                  <td style={{ color: "green" }}>
                    ₹{t.providerEarn}
                  </td>

                  <td style={{ color: "blue" }}>
                    ₹{t.companyProfit}
                  </td>

                  <td>
                    <span
                      style={{
                        padding: "4px 10px",
                        borderRadius: "10px",
                        background:
                          t.status === "success"
                            ? "#22c55e"
                            : t.status === "pending"
                            ? "#f59e0b"
                            : "#ef4444",
                        color: "#fff",
                        fontSize: "12px",
                      }}
                    >
                      {t.status}
                    </span>
                  </td>

                  <td>
                    <button onClick={() => setSelected(t)}>👁</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* 🔥 Dialog */}
      <Dialog open={!!selected} onClose={() => setSelected(null)} fullWidth maxWidth="xs">
        <DialogTitle>Transaction Details</DialogTitle>

        <DialogContent dividers>
          {selected && (
            <div style={{ lineHeight: "2" }}>
              <p><b>Txn ID:</b> {selected.id}</p>
              <p><b>Booking:</b> {selected.bookingId}</p>

              <p>
                <PersonIcon fontSize="small" /> <b>User:</b> {selected.user}
              </p>

              <p>
                <LocalHospitalIcon fontSize="small" /> <b>Provider:</b> {selected.provider}
              </p>

              <hr />

              <p>
                <CurrencyRupeeIcon fontSize="small" /> <b>Total Paid:</b> ₹{selected.amount}
              </p>

              <p><b>Provider Earned:</b> ₹{selected.providerEarn}</p>
              <p><b>Platform Profit:</b> ₹{selected.companyProfit}</p>

              <p><b>Status:</b> {selected.status}</p>
              <p><b>Date:</b> {new Date(selected.createdAt).toLocaleString()}</p>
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