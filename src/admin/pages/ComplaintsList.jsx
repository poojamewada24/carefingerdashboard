import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ComplaintsList() {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const dummy = [
      {
        complaint_id: "C001",
        rideNumber: "B001",
        complaintBy: "rider",

        customer: {
          name: "Rahul Sharma",
          email: "rahul@gmail.com",
          phone: "9876543210"
        },

        provider: {
          name: "Rohit Verma",
          email: "rohit@gmail.com",
          phone: "9123456780"
        },

        subject: "Caretaker late arrival",
        status: "pending",
        createdAt: new Date(),
      },
      {
        complaint_id: "C002",
        rideNumber: "B002",
        complaintBy: "provider",

        customer: {
          name: "Amit Verma",
          email: "amit@gmail.com",
          phone: "9999999999"
        },

        provider: {
          name: "Rohit Verma",
          email: "rohit@gmail.com",
          phone: "9123456780"
        },

        subject: "Patient misbehavior",
        status: "resolved",
        createdAt: new Date(),
      },
    ];

    setTimeout(() => {
      setComplaints(dummy);
      setLoading(false);
    }, 500);
  }, []);

  return (
    <div style={{ padding: "20px",
      fontSize: "34px",
      fontWeight: "500",
     }}>
      <h2>Complaints Management</h2>

      <div className="table-container"
        style={{
    marginTop: "30px",
  }}>
        {loading ? (
          <p>Loading...</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Booking</th>
                <th>Type</th>
                <th>By</th>
                <th>Against</th>
                <th>Subject</th>
                <th>Status</th>
                <th>View</th>
              </tr>
            </thead>

            <tbody>
              {complaints.map((c, i) => (
                <tr key={c.complaint_id}>
                  <td>{i + 1}</td>
                  <td>{c.rideNumber}</td>

                  <td>
                    {c.complaintBy === "rider" ? "User" : "Provider"}
                  </td>

                  {/* Who */}
                  <td>
                    {c.complaintBy === "rider"
                      ? c.customer.name
                      : c.provider.name}
                  </td>

                  {/* Against */}
                  <td>
                    {c.complaintBy === "rider"
                      ? c.provider.name
                      : c.customer.name}
                  </td>

                  <td>{c.subject}</td>

                  <td>{c.status}</td>

                  <td>
                    {/* <button onClick={() => navigate(`/admin/complaint/${c.rideNumber}`)}>
                      👁
                    </button> */}
                      <button
    onClick={() => navigate(`/admin/complaint/${c.rideNumber}`)}
    style={{
      
      border: "none",
      padding: "10px 16px",
      background: "#1976d2",
      borderRadius: "8px",
      cursor: "pointer",
      fontSize: "18px",
      fontWeight: "600",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "6px",
      minWidth: "80px",
      height: "42px",
      boxShadow: "0 4px 10px rgba(0,0,0,0.15)",
    }}
  >
   <img
  src="/view.png"
  alt="img"
  style={{
    width: "20px",
    height: "20px",
    objectFit: "contain",
    cursor: "pointer",
     filter: "brightness(0) invert(1)",
    
  }}
/>

                 </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}