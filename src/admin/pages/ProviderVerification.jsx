import { useEffect, useState } from "react";

export default function ProviderVerification() {
  const [providers, setProviders] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedProvider, setSelectedProvider] = useState(null);

  useEffect(() => {
    const dummyData = [
      {
        _id: "1",
        name: "Rohit Verma",
        phone: "9876543210",
        email: "rohit@gmail.com",
        aadhaar: "XXXX-XXXX-1234",
        pan: "ABCDE1234F",
        document: "https://via.placeholder.com/150",

        status: "pending",

        isVerified: false,
        trainingDaysCompleted: 0,
        totalTrainingDays: 7,
        quizEnabled: false,
      },
    ];

    setProviders(dummyData);
  }, []);

  // Search filter
  const filtered = providers.filter((p) =>
    `${p.name} ${p.phone}`.toLowerCase().includes(search.toLowerCase())
  );

  // Approve → start training
  const approveProvider = (id) => {
    setProviders((prev) =>
      prev.map((p) =>
        p._id === id
          ? {
              ...p,
              status: "approved",
              isVerified: true,
              trainingDaysCompleted: 0,
              quizEnabled: false,
            }
          : p
      )
    );
  };

  // Reject
  const rejectProvider = (id) => {
    setProviders((prev) =>
      prev.map((p) =>
        p._id === id
          ? { ...p, status: "rejected", isVerified: false }
          : p
      )
    );
  };

  // Mark training day
  const markDayDone = (id) => {
    setProviders((prev) =>
      prev.map((p) => {
        if (p._id !== id) return p;

        const newDays = p.trainingDaysCompleted + 1;

        return {
          ...p,
          trainingDaysCompleted: newDays,
          quizEnabled: newDays === 7,
        };
      })
    );
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Provider Verification & Training</h2>

      {/* Search */}
      <input
        placeholder="Search provider..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{
          marginBottom: "20px",
          padding: "8px",
          borderRadius: "6px",
          border: "1px solid #ddd",
        }}
      />

      {/* Table */}
      <div
       className="table-container"
      >
        <table >
          <thead >
            <tr>
              <th style={{ padding: "12px" }}>Name</th>
              <th>Phone</th>
              <th>Status</th>
              <th>Training</th>
              <th>Progress</th>
              <th>Quiz</th>
              <th>Actions</th>
              <th>View</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((p) => {
              const progress =
                (p.trainingDaysCompleted / p.totalTrainingDays) * 100;

              return (
                <tr key={p._id}>
                  <td style={{ padding: "10px" }}>{p.name}</td>
                  <td>{p.phone}</td>

                  {/* Status */}
                  <td>
                    <span
                      style={{
                        background:
                          p.status === "approved"
                            ? "#22c55e"
                            : p.status === "rejected"
                            ? "#ef4444"
                            : "#f59e0b",
                        color: "#fff",
                        padding: "4px 10px",
                        borderRadius: "10px",
                      }}
                    >
                      {p.status}
                    </span>
                  </td>

                  {/* Training Days */}
                  <td>
                    {p.trainingDaysCompleted}/{p.totalTrainingDays}
                  </td>

                  {/* Progress bar */}
                  <td>
                    <div
                      style={{
                        width: "100px",
                        background: "#eee",
                        borderRadius: "10px",
                      }}
                    >
                      <div
                        style={{
                          width: `${progress}%`,
                          background: "#22c55e",
                          color: "#fff",
                          textAlign: "center",
                          borderRadius: "10px",
                          fontSize: "10px",
                        }}
                      >
                        {Math.floor(progress)}%
                      </div>
                    </div>
                  </td>

                  {/* Quiz */}
                  <td>
                    {p.quizEnabled ? (
                      <span style={{ color: "green" }}>Ready</span>
                    ) : (
                      <span style={{ color: "#999" }}>Locked</span>
                    )}
                  </td>

                  {/* Actions */}
                  <td>
                    {p.status === "pending" && (
                      <>
                        <button
                          onClick={() => approveProvider(p._id)}
                          style={{
                            background: "#22c55e",
                            color: "#fff",
                            padding: "5px 10px",
                            marginRight: "5px",
                            borderRadius: "5px",
                          }}
                        >
                          Approve
                        </button>

                        <button
                          onClick={() => rejectProvider(p._id)}
                          style={{
                            background: "#ef4444",
                            color: "#fff",
                            padding: "5px 10px",
                            borderRadius: "5px",
                          }}
                        >
                          Reject
                        </button>
                      </>
                    )}

                    {p.status === "approved" &&
                      p.trainingDaysCompleted < 7 && (
                        <button
                          onClick={() => markDayDone(p._id)}
                          style={{
                            background: "#3b82f6",
                            color: "#fff",
                            padding: "5px 10px",
                            borderRadius: "5px",
                          }}
                        >
                          Mark Day
                        </button>
                      )}
                  </td>

                  <td>
                    <button onClick={() => setSelectedProvider(p)}>👁</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* 🔥 MODAL */}
      {selectedProvider && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.7)",
            backdropFilter: "blur(5px)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 999999,
          }}
        >
          <div
            style={{
              background: "#fff",
              padding: "25px",
              borderRadius: "12px",
              width: "350px",
            }}
          >
            <h3>Provider Details</h3>

            <p><b>Name:</b> {selectedProvider.name}</p>
            <p><b>Email:</b> {selectedProvider.email}</p>
            <p><b>Phone:</b> {selectedProvider.phone}</p>

            <hr />

            <p><b>Aadhaar:</b> {selectedProvider.aadhaar}</p>
            <p><b>PAN:</b> {selectedProvider.pan}</p>

            <img
              src={selectedProvider.document}
              style={{ width: "100%", marginTop: "10px" }}
            />

            <button
              onClick={() => setSelectedProvider(null)}
              style={{
                marginTop: "15px",
                width: "100%",
                padding: "8px",
                background: "#111",
                color: "#fff",
                borderRadius: "6px",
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