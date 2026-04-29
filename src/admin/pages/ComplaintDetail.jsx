import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import "../layout/Css/ComplaintDetail.css";

export default function ComplaintDetail() {
  const { rideNumber } = useParams();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);

  useEffect(() => {
    const dummy = [
      {
        complaint_id: "C001",
        rideNumber: "B001",
        complaintBy: "rider",
        customer: {
          name: "Rahul Sharma",
          email: "rahul@gmail.com",
          phone: "9876543210",
        },
        provider: {
          name: "Rohit Verma",
          email: "rohit@gmail.com",
          phone: "9123456780",
        },
        subject: "Caretaker late arrival",
        message: "Caretaker arrived 30 minutes late without any prior notice.",
        status: "pending",
        date: new Date(),
      },
      {
        complaint_id: "C002",
        rideNumber: "B002",
        complaintBy: "provider",
        customer: {
          name: "Amit Verma",
          email: "amit@gmail.com",
          phone: "9999999999",
        },
        provider: {
          name: "Rohit Verma",
          email: "rohit@gmail.com",
          phone: "9123456780",
        },
        subject: "Patient misbehavior",
        message: "Patient was rude and uncooperative during the service.",
        status: "resolved",
        date: new Date(),
      },
    ];

    const found = dummy.find((c) => c.rideNumber === rideNumber);
    setComplaint(found || null);
  }, [rideNumber]);

  const updateStatus = (status) => {
    setComplaint((prev) => ({ ...prev, status }));
  };

  const getInitials = (name) =>
    name
      .split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase();

  if (!complaint) {
    return <p className="not-found">Complaint not found.</p>;
  }

  const complainant =
    complaint.complaintBy === "rider" ? complaint.customer : complaint.provider;

  const against =
    complaint.complaintBy === "rider" ? complaint.provider : complaint.customer;

  return (
    <div className="complaint-container">

      {/* ── Page Header ── */}
      <div className="complaint-header">
        <button className="back-btn" onClick={() => navigate(-1)}>←</button>
        <h2 className="title">Complaint Details</h2>
        <span className="booking-id-badge">{complaint.complaint_id}</span>
      </div>

      {/* ── Main Card ── */}
      <div className="card">

        {/* Person Info + Status */}
        <div className="card-header">
          <div className={`avatar ${complaint.complaintBy === "provider" ? "provider" : ""}`}>
            {getInitials(complainant.name)}
          </div>

          <div className="person-info">
            <p className="person-name">{complainant.name}</p>
            <p className="person-meta">
              <span className={`type-pill ${complaint.complaintBy}`}>
                {complaint.complaintBy}
              </span>
              complained against <b>{against.name}</b>
            </p>
          </div>

          <span className={`status ${complaint.status}`}>
            {complaint.status}
          </span>
        </div>

        {/* Subject + Message + Contact Details */}
        <div className="card-body">

          <p className="complaint-subject">{complaint.subject}</p>
          <p className="complaint-message">{complaint.message}</p>

          <hr />

          {/* ── Two-column contact blocks ── */}
          <div className="contact-section">

            {/* Complainant */}
            <div className="contact-block">
              <p className="contact-block-label">Complainant</p>
              <div className="contact-rows">
                <div className="contact-row">
                  <span className="contact-row-key">Name</span>
                  <span className="contact-row-val">{complainant.name}</span>
                </div>
                <div className="contact-row">
                  <span className="contact-row-key">Email</span>
                  <span className="contact-row-val email">{complainant.email}</span>
                </div>
                <div className="contact-row">
                  <span className="contact-row-key">Phone</span>
                  <span className="contact-row-val phone">{complainant.phone}</span>
                </div>
              </div>
            </div>

            {/* Against */}
            <div className="contact-block">
              <p className="contact-block-label">Against</p>
              <div className="contact-rows">
                <div className="contact-row">
                  <span className="contact-row-key">Name</span>
                  <span className="contact-row-val">{against.name}</span>
                </div>
                <div className="contact-row">
                  <span className="contact-row-key">Email</span>
                  <span className="contact-row-val email">{against.email}</span>
                </div>
                <div className="contact-row">
                  <span className="contact-row-key">Phone</span>
                  <span className="contact-row-val phone">{against.phone}</span>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Footer */}
        <div className="card-footer">
          <span className="complaint-date">
            {new Date(complaint.date).toLocaleString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>

          {complaint.status === "pending" ? (
            <div className="actions">
              <button className="btn reject" onClick={() => updateStatus("rejected")}>
                Reject
              </button>
              <button className="btn resolve" onClick={() => updateStatus("resolved")}>
                Mark Resolved
              </button>
            </div>
          ) : (
            <span className="resolved-note">
              This complaint has been {complaint.status}.
            </span>
          )}
        </div>

      </div>
    </div>
  );
}