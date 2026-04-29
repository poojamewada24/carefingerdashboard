import { useEffect, useState } from "react";

// MUI Dialog
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from "@mui/material";

export default function PatientList() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedPatient, setSelectedPatient] = useState(null);

  useEffect(() => {
    const dummyData = [
      {
        _id: "1",
        firstName: "Rahul",
        lastName: "Sharma",
        email: "rahul@gmail.com",
        contactNumber: "9876543210",
        wallet: 500,
        usedAmount: 120,
        totalRecharge: 500,
        totalBookings: 3,
        isActive: true,
        city: "Indore",
        state: "Madhya Pradesh",
        country: "India",
      },
      {
        _id: "2",
        firstName: "Amit",
        lastName: "Verma",
        email: "amit@gmail.com",
        contactNumber: "9123456780",
        wallet: 120,
        usedAmount: 80,
        totalRecharge: 200,
        totalBookings: 1,
        isActive: false,
        city: "Bhopal",
        state: "Madhya Pradesh",
        country: "India",
      },
    ];

    setPatients(dummyData);
  }, []);

  // 🔍 Search
  const filteredPatients = patients.filter((p) =>
    `${p.firstName} ${p.lastName} ${p.contactNumber}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div style={{ padding: "20px" }}>
      <h2>Patients</h2>

      {/* Search */}
      <input
        placeholder="Search..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{
          marginBottom: "15px",
          padding: "8px",
          borderRadius: "6px",
        }}
      />

      {/* Table */}
      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Phone</th>
              <th>Location</th>
              <th>Wallet</th>
              <th>Used</th>
              <th>Remaining</th>
              <th>Bookings</th>
              <th>Status</th>
              <th>View</th>
            </tr>
          </thead>

          <tbody>
            {filteredPatients.map((p, i) => {
              const remaining = p.wallet - p.usedAmount;

              return (
                <tr key={p._id}>
                  <td>{i + 1}</td>
                  <td>{p.firstName} {p.lastName}</td>
                  <td>{p.contactNumber}</td>

                  <td>{p.city}, {p.state}</td>

                  <td>₹{p.wallet}</td>
                  <td>₹{p.usedAmount}</td>
                  <td>₹{remaining}</td>

                  <td>{p.totalBookings}</td>

                  <td>
                    <span
                      style={{
                        background: p.isActive ? "#22c55e" : "#ef4444",
                        color: "#fff",
                        padding: "4px 10px",
                        borderRadius: "10px",
                      }}
                    >
                      {p.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td>
                    <button onClick={() => setSelectedPatient(p)}>👁</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* 🔥 MUI Dialog */}
      <Dialog
        open={!!selectedPatient}
        onClose={() => setSelectedPatient(null)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Patient Details</DialogTitle>

        <DialogContent dividers>
          {selectedPatient && (
            <div style={{ lineHeight: "2" }}>
              <p><b>Name:</b> {selectedPatient.firstName} {selectedPatient.lastName}</p>
              <p><b>Email:</b> {selectedPatient.email}</p>
              <p><b>Phone:</b> {selectedPatient.contactNumber}</p>

              <hr />

              <p><b>Location:</b> {selectedPatient.city}, {selectedPatient.state}</p>

              <hr />

              <p><b>Total Recharge:</b> ₹{selectedPatient.totalRecharge}</p>
              <p><b>Used:</b> ₹{selectedPatient.usedAmount}</p>
              <p><b>Remaining:</b> ₹{selectedPatient.wallet}</p>

              <hr />

              <p><b>Total Bookings:</b> {selectedPatient.totalBookings}</p>
            </div>
          )}
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => setSelectedPatient(null)}
            variant="contained"
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}