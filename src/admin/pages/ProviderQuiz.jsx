import { useEffect, useState } from "react";
import {
    Box,
    Typography,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Paper,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
  } from "@mui/material";
  
export default function ProviderQuiz() {
  const [providers, setProviders] = useState([]);
  const [selected, setSelected] = useState(null);
  const [answers, setAnswers] = useState({});

  useEffect(() => {
    const dummy = [
      {
        _id: "1",
        name: "Rohit Verma",
        phone: "9876543210",
        trainingCompleted: true,
        quizPassed: false,
        score: 0,
        attempts: 0,
        isActive: false,
      },
    ];

    setProviders(dummy);
  }, []);

  // Dummy quiz questions
  const questions = [
    {
      id: 1,
      q: "Patient handling ka basic rule kya hai?",
      options: ["Care", "Ignore", "Delay", "None"],
      answer: "Care",
    },
    {
      id: 2,
      q: "Emergency me kya karna chahiye?",
      options: ["Wait", "Call doctor", "Sleep", "Ignore"],
      answer: "Call doctor",
    },
  ];

  // Handle answer
  const handleSelect = (qid, value) => {
    setAnswers((prev) => ({
      ...prev,
      [qid]: value,
    }));
  };

  // Submit quiz
  const submitQuiz = () => {
    let correct = 0;

    questions.forEach((q) => {
      if (answers[q.id] === q.answer) correct++;
    });

    const score = Math.round((correct / questions.length) * 100);

    setProviders((prev) =>
      prev.map((p) =>
        p._id === selected._id
          ? {
              ...p,
              score,
              attempts: p.attempts + 1,
              quizPassed: score >= 60,
              isActive: score >= 60,
            }
          : p
      )
    );

    alert(`Score: ${score}%`);
    setSelected(null);
    setAnswers({});
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2 style={{marginBottom:"10px"}}>Provider Quiz</h2>

      {/* Table */}
      <div
          className="table-container"
      >
        <table style={{ width: "100%" }}>
          <thead >
            <tr>
              <th>Name</th>
              <th>Phone</th>
              <th>Attempts</th>
              <th>Score</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {providers.map((p) => (
              <tr key={p._id}>
                <td>{p.name}</td>
                <td>{p.phone}</td>
                <td>{p.attempts}</td>
                <td>{p.score}%</td>

                <td>
                  <span
                    style={{
                      color: p.quizPassed ? "green" : "red",
                      fontWeight: "bold",
                    }}
                  >
                    {p.quizPassed ? "Passed" : "Pending"}
                  </span>
                </td>

                <td>
                  <button
                    onClick={() => setSelected(p)}
                    style={{
                      padding: "5px 10px",
                      background: "#3b82f6",
                      color: "#fff",
                      borderRadius: "5px",
                    }}
                  >
                    Start Quiz
                  </button>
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
        maxWidth="sm"
      >
        <DialogTitle>
          Quiz - {selected?.name}
        </DialogTitle>

        <DialogContent dividers>
          {questions.map((q, index) => (
            <Box
              key={q.id}
              mb={3}
              p={2}
              border="1px solid #eee"
              borderRadius={2}
            >
              <Typography fontWeight="bold" mb={1}>
                {index + 1}. {q.q}
              </Typography>

              {q.options.map((opt) => {
                const isSelected = answers[q.id] === opt;

                return (
                  <Box
                    key={opt}
                    onClick={() => handleSelect(q.id, opt)}
                    sx={{
                      p: 1,
                      mt: 1,
                      borderRadius: 1,
                      border: isSelected
                        ? "2px solid #6366f1"
                        : "1px solid #ddd",
                      background: isSelected ? "#eef2ff" : "#fff",
                      cursor: "pointer",
                    }}
                  >
                    {opt}
                  </Box>
                );
              })}
            </Box>
          ))}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setSelected(null)}>
            Cancel
          </Button>

          <Button
            variant="contained"
            color="success"
            onClick={submitQuiz}
          >
            Submit
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}