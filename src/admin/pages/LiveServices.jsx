import { useEffect, useState } from "react";

// MUI Dialog
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Chip,
} from "@mui/material";

// Icons (only for dialog)
import PersonIcon from "@mui/icons-material/Person";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import TimerIcon from "@mui/icons-material/Timer";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";

export default function LiveServices() {
  const [services, setServices] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    const dummy = [
      {
        id: "B002",
        patient: "Amit Verma",
        provider: "Rohit Verma",
        startTime: new Date(),
        duration: 0,
        rate: 2.3,
        amount: 0,
      },
    ];

    setServices(dummy);
  }, []);

  // 🔥 Real-time timer
  useEffect(() => {
    const interval = setInterval(() => {
      setServices((prev) =>
        prev.map((s) => {
          const duration = Math.floor(
            (new Date() - new Date(s.startTime)) / 60000
          );

          const amount = duration * s.rate;

          return { ...s, duration, amount };
        })
      );
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h2>Live Services</h2>

      {/* SAME TABLE (unchanged) */}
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
            {services.map((s) => (
              <tr key={s.id}>
                <td>{s.id}</td>
                <td>{s.patient}</td>
                <td>{s.provider}</td>

                {/* LIVE badge */}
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

                <td>{s.duration} min</td>
                <td>₹{s.amount.toFixed(2)}</td>

                <td>
                  <button onClick={() => setSelected(s)}>👁</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 🔥 ONLY MUI DIALOG */}
      <Dialog
        open={!!selected}
        onClose={() => setSelected(null)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Live Service Details</DialogTitle>

        <DialogContent dividers>
          {selected && (
            <div style={{ lineHeight: "2" }}>
              <p><b>ID:</b> {selected.id}</p>

              <p>
                <PersonIcon fontSize="small" /> <b>Patient:</b>{" "}
                {selected.patient}
              </p>

              <p>
                <LocalHospitalIcon fontSize="small" /> <b>Provider:</b>{" "}
                {selected.provider}
              </p>

              <hr />

              <p>
                <Chip label="LIVE" color="error" size="small" />
              </p>

              <p>
                <TimerIcon fontSize="small" /> <b>Duration:</b>{" "}
                {selected.duration} min
              </p>

              <p>
                <CurrencyRupeeIcon fontSize="small" /> <b>Amount:</b> ₹
                {selected.amount.toFixed(2)}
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