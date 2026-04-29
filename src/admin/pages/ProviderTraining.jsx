import { useEffect, useState } from "react";

export default function ProviderTraining() {
  const [providers, setProviders] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const dummy = [
      {
        _id: "1",
        name: "Rohit Verma",
        phone: "9876543210",
        trainingDaysCompleted: 3,
        totalTrainingDays: 7,
        quizEnabled: false,
      },
      {
        _id: "2",
        name: "Amit Sharma",
        phone: "9123456780",
        trainingDaysCompleted: 7,
        totalTrainingDays: 7,
        quizEnabled: true,
      },
    ];

    setProviders(dummy);
  }, []);

  // Search + filter
  const filtered = providers.filter((p) => {
    const matchSearch = `${p.name} ${p.phone}`
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchFilter =
      filter === "all" ||
      (filter === "ongoing" && p.trainingDaysCompleted < 7) ||
      (filter === "completed" && p.trainingDaysCompleted === 7);

    return matchSearch && matchFilter;
  });

  return (
    <div style={{ padding: "20px" }}>
      <h2>Provider Training Monitor</h2>

      {/* Controls */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "15px" }}>
        <input
          placeholder="Search provider..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            padding: "8px",
            borderRadius: "6px",
            border: "1px solid #ccc",
          }}
        />

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          style={{ padding: "8px" }}
        >
          <option value="all">All</option>
          <option value="ongoing">Ongoing</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      {/* Table */}
      <div
          className="table-container"
      >
        <table >
          <thead>
            <tr>
              <th style={{ padding: "12px" }}>#</th>
              <th>Name</th>
              <th>Phone</th>
              <th>Progress</th>
              <th>Days</th>
              <th>Status</th>
              <th>Quiz</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((p, i) => {
              const progress =
                (p.trainingDaysCompleted / p.totalTrainingDays) * 100;

              return (
                <tr key={p._id} style={{ borderTop: "1px solid #eee" }}>
                  <td style={{ padding: "10px" }}>{i + 1}</td>
                  <td>{p.name}</td>
                  <td>{p.phone}</td>

                  {/* Progress */}
                  <td>
                    <div
                      style={{
                        width: "120px",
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

                  {/* Days */}
                  <td>
                    {p.trainingDaysCompleted}/{p.totalTrainingDays}
                  </td>

                  {/* Status */}
                  <td>
                    <span
                      style={{
                        padding: "4px 10px",
                        borderRadius: "10px",
                        background:
                          p.trainingDaysCompleted === 7
                            ? "#22c55e"
                            : "#f59e0b",
                        color: "#fff",
                      }}
                    >
                      {p.trainingDaysCompleted === 7
                        ? "Completed"
                        : "Ongoing"}
                    </span>
                  </td>

                  {/* Quiz */}
                  <td>
                    {p.quizEnabled ? (
                      <span style={{ color: "green", fontWeight: "bold" }}>
                        Ready
                      </span>
                    ) : (
                      <span style={{ color: "#999" }}>Locked</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}