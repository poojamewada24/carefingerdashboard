import { useEffect, useState } from "react";

export default function ProvidersList() {
  const [providers, setProviders] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedProvider, setSelectedProvider] = useState(null);

  useEffect(() => {
    const dummyData = [
      {
        _id: "1",
        firstName: "Rohit",
        lastName: "Verma",
        phone: "9876543210",
        email: "rohit@gmail.com",

        city: "Indore",
        state: "MP",
        address: "Vijay Nagar",

        experience: "2 Years",
        education: "B.Sc Nursing",
        bloodGroup: "B+",

        aadhaar: "XXXX-XXXX-1234",
        pan: "ABCDE1234F",

        profileImage: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcREVJpsb43eR6prr4K0ny5BlSzwVg4fGHqNpg&s",

        isVerified: true,
        trainingCompleted: true,
        quizPassed: true,
        isActive: true,

        totalEarnings: 3200,
      },
    ];

    setProviders(dummyData);
  }, []);

  const filtered = providers.filter((p) =>
    `${p.firstName} ${p.lastName} ${p.phone}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // Toggle active
  const toggleActive = (id) => {
    setProviders((prev) =>
      prev.map((p) =>
        p._id === id ? { ...p, isActive: !p.isActive } : p
      )
    );
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2 style={{ marginBottom: "15px" }}>Care Providers</h2>

      {/* Search */}
      <input
        placeholder="Search provider..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{
          padding: "8px",
          borderRadius: "6px",
          border: "1px solid #ddd",
          marginBottom: "20px",
        }}
      />

   

      {/* Table */}
      <div
     className="table-container"
      
      >
        <table style={{ width: "100%" }}>
          <thead>
            <tr>
              <th style={{ padding: "12px" }}>Provider</th>
              <th>Phone</th>
              <th>Location</th>
              <th>Status</th>
              <th>Earnings</th>
              <th>Action</th>
              <th>View</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((p) => (
              <tr key={p._id} style={{ borderTop: "1px solid #eee" }}>
                <td style={{ padding: "10px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <img
                      src={p.profileImage}
                      style={{ width: "40px", borderRadius: "50%" }}
                    />
                    <div>
                      <div>{p.firstName} {p.lastName}</div>
                      <small style={{ color: "#777" }}>{p.email}</small>
                    </div>
                  </div>
                </td>

                <td>{p.phone}</td>
                <td>{p.city}</td>

                <td>
                  <span
                    style={{
                      padding: "4px 10px",
                      borderRadius: "10px",
                      background: p.isActive ? "#22c55e" : "#ef4444",
                      color: "#fff",
                    }}
                  >
                    {p.isActive ? "Active" : "Blocked"}
                  </span>
                </td>

                <td>₹{p.totalEarnings}</td>

                <td>
                  <button
                    onClick={() => toggleActive(p._id)}
                    style={{
                      padding: "5px 10px",
                      border: "none",
                      borderRadius: "6px",
                      background: "#3b82f6",
                      color: "#fff",
                      cursor: "pointer",
                    }}
                  >
                    Toggle
                  </button>
                </td>

                <td>
                  <button onClick={() => setSelectedProvider(p)}>👁</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 🔥 FULLSCREEN MODAL */}
      {selectedProvider && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.7)",
            backdropFilter: "blur(6px)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 999999,
          }}
        >
          <div
            style={{
              width: "400px",
              background: "#fff",
              borderRadius: "16px",
              padding: "25px",
              boxShadow: "0 20px 50px rgba(0,0,0,0.3)",
              position: "relative",
            }}
          >
            {/* Close */}
            <span
              onClick={() => setSelectedProvider(null)}
              style={{
                position: "absolute",
                right: "15px",
                top: "10px",
                cursor: "pointer",
              }}
            >
              ✕
            </span>

            {/* Profile */}
            <div style={{ textAlign: "center" }}>
              <img
                src={selectedProvider.profileImage}
                style={{ width: "80px", borderRadius: "50%" }}
              />
              <h3>{selectedProvider.firstName} {selectedProvider.lastName}</h3>
              <p>{selectedProvider.email}</p>
            </div>

            <hr />

            <p><b>Phone:</b> {selectedProvider.phone}</p>
            <p><b>Location:</b> {selectedProvider.city}, {selectedProvider.state}</p>

            <hr />

            <p><b>Experience:</b> {selectedProvider.experience}</p>
            <p><b>Education:</b> {selectedProvider.education}</p>
            <p><b>Blood Group:</b> {selectedProvider.bloodGroup}</p>

            <hr />

            <p><b>Aadhaar:</b> {selectedProvider.aadhaar}</p>
            <p><b>PAN:</b> {selectedProvider.pan}</p>

            <button
              onClick={() => setSelectedProvider(null)}
              style={{
                marginTop: "15px",
                width: "100%",
                padding: "10px",
                borderRadius: "8px",
                border: "none",
                background: "linear-gradient(135deg,#4f46e5,#7c3aed)",
                color: "#fff",
                cursor: "pointer",
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}