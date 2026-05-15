import { useEffect, useState } from "react";
import axios from "axios";

// ================= MUI =================
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Switch,
} from "@mui/material";

// ================= SERVICES =================
import {
  get_all_users,
  server_post_json,
  users_status,
} from "../services/Serviceconnection.js";

export default function PatientList() {
  // ================= STATES =================
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [confirmUser, setConfirmUser] = useState(null);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  // ================= GEO FUNCTION =================
  const getLocationName = async (lat, lon) => {
    try {
      const res = await axios.get(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`,
      );

      const address = res.data.address;

      return {
        city: address.city || address.town || address.village || "",
        state: address.state || "",
        country: address.country || "",
      };
    } catch (err) {
      return {
        city: "Unknown",
        state: "",
        country: "",
      };
    }
  };
  // ================= FETCH USERS =================
  const fetchUsers = async () => {
    try {
      setIsLoading(true);

      const response = await server_post_json(get_all_users);
      const users = response?.data?.data || [];

      // 🔥 LOCATION ADD
      const updatedUsers = await Promise.all(
        users.map(async (user) => {
          const coords = user?.location?.coordinates;

          if (coords && coords.length === 2) {
            const [lon, lat] = coords;

            const loc = await getLocationName(lat, lon);

            return {
              ...user,
              city: loc.city,
              state: loc.state,
              country: loc.country,
            };
          }

          return user;
        }),
      );

      setPatients(updatedUsers);
    } catch (error) {
      console.log("Fetch Error:", error);
      setPatients([]);
    } finally {
      setIsLoading(false);
    }
  };

  // ================= INITIAL LOAD =================
  useEffect(() => {
    fetchUsers();
  }, []);

  // ================= ONLINE STATUS CHECK =================
  const isUserOnline = (user) => {
    // 🔥 REAL SOCKET DATA
    if (user?.isOnline === true) {
      return true;
    }

    // 🔁 FALLBACK USING LAST SEEN
    if (!user?.lastSeen) {
      return false;
    }

    const lastSeenTime = new Date(user.lastSeen).getTime();
    const currentTime = new Date().getTime();

    const difference = currentTime - lastSeenTime;

    // 5 MINUTES
    if (difference < 5 * 60 * 1000) {
      return true;
    }

    return false;
  };

  // ================= HANDLE VIEW =================
  const handleViewUser = async (userId) => {
    try {
      const response = await server_post_json(get_all_users, {
        user_id: userId,
      });

      const userData = response?.data?.data;

      setSelectedPatient(userData);
    } catch (error) {
      console.log("View Error:", error);
    }
  };

  // ================= HANDLE TOGGLE CLICK =================
  const handleToggleClick = (user) => {
    setConfirmUser(user);
  };

  // ================= CONFIRM TOGGLE =================
  const handleConfirmToggle = async () => {
    try {
      const user = confirmUser;

      if (!user) return;

      let newStatus = "";

      if (user.status === "active") {
        newStatus = "blocked";
      } else {
        newStatus = "active";
      }

      const response = await server_post_json(users_status, {
        user_id: user._id,
        status: newStatus,
      });

      const updatedStatus = response?.data?.data?.status;

      // 🔥 UPDATE UI WITHOUT RELOAD
      const updatedPatients = patients.map((item) => {
        if (item._id === user._id) {
          return {
            ...item,
            status: updatedStatus,
          };
        }
        return item;
      });

      setPatients(updatedPatients);

      setConfirmUser(null);
    } catch (error) {
      console.log("Toggle Error:", error);
    }
  };

  // ================= SEARCH FILTER =================
  const filteredPatients = patients.filter((p) => {
    const searchText = `${p.name} ${p.phoneNumber}`.toLowerCase();
    return searchText.includes(search.toLowerCase());
  });

  // ================= UI =================
  return (
    <div style={{  }}>
      {/* ================= TITLE ================= */}
      <h2  style={{
              marginBottom: "10px",
              marginTop: "10px",
              fontSize: "34px",
              fontWeight: "500",
            }}>
        Patients Dashboard
      </h2>

      {/* ================= SEARCH ================= */}
      <input
        type="text"
        placeholder="Search by name or phone..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{
          padding: "10px",
          width: "100%",
          maxWidth: "300px",
          marginBottom: "20px",
          borderRadius: "8px",
          border: "1px solid #ccc",
        }}
      />

      {/* ================= TABLE ================= */}
      <div style={{ overflowX: "auto" }}>
        <table
          style={{
            width: "100%",
            minWidth: "800px",
            borderCollapse: "collapse",
          }}
        >
          <thead>
            <tr>
              <th style={thStyle}>#</th>
              <th style={thStyle}>Name</th>
              <th style={thStyle}>Phone</th>
              <th style={thStyle}>Location</th>
              <th style={thStyle}>User Status</th>
              <th style={thStyle}>Admin Control</th>
              <th style={thStyle}>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredPatients.map((user, index) => {
              const online = isUserOnline(user);

              return (
                <tr key={user._id} style={{ borderBottom: "1px solid #eee" }}>
                  {/* INDEX */}
                  <td style={tdStyle}>{index + 1}</td>

                  {/* NAME */}
                  <td style={tdStyle}>{user.name}</td>

                  {/* PHONE */}
                  <td style={tdStyle}>{user.phoneNumber}</td>
                  {/* LOCATION */}
                  <td style={tdStyle}>
                    {user.city || user.state
                      ? `${user.city}, ${user.state}`
                      : "Loading..."}
                  </td>
                  {/* USER ONLINE STATUS */}
                  <td style={tdStyle}>
                    <span
                      style={{
                        backgroundColor: online ? "green" : "#1976D2",
                        color: "#fff",
                        padding: "10px 20px",
                        borderRadius: "10px",
                        fontSize: "12px",
                      }}
                    >
                      {online ? "Online" : "Offline"}
                    </span>
                  </td>

                  <td style={tdStyle}>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                      }}
                    >
                      {/* 🔘 SWITCH */}
                      <Switch
                        checked={user.status === "active"}
                        onChange={() => handleToggleClick(user)}
                        color="success"
                      />

                      {/* 🟢 / 🔴 STATUS TEXT */}
                      <span
                        style={{
                          fontSize: "12px",
                          fontWeight: "600",
                          color: user.status === "active" ? "green" : "black",
                          textTransform: "lowercase",
                        }}
                      >
                        {user.status === "active" ? "active" : "blocked"}
                      </span>
                    </div>
                  </td>

                  {/* ACTION BUTTON */}
                  {/* <td style={tdStyle}>
                    <button
                      onClick={() => handleViewUser(user._id)}
                      style={viewBtn}
                    >
                      👁 View
                    </button>
                  </td> */}

                  <td style={tdStyle}>
                    <button
                      onClick={() => handleViewUser(user._id)}
                      style={{
                        ...viewBtn,
                        padding: "12px 22px",
                        fontSize: "16px",
                        fontWeight: "600",
                        minWidth: "120px",
                        borderRadius: "8px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        background: "#1976D2",
                        // background: "#fff",
                        gap: "8px",
                      }}
                    >
                      <span
                        style={{
                          fontSize: "22px",
                          lineHeight: "1",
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
                      </span>

                      {/* <span>View</span> */}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* ================= USER DETAIL MODAL ================= */}
      <Dialog
        open={!!selectedPatient}
        onClose={() => setSelectedPatient(null)}
        fullWidth
        maxWidth="md"
        PaperProps={{
          sx: {
            borderRadius: "10px",
            overflow: "hidden",
            boxShadow: "0 20px 50px rgba(0,0,0,0.25)",
          },
        }}
      >
        {/* HEADER */}
        <DialogTitle
          sx={{
            background: "#1976D2",
            color: "#fff",
            fontSize: "22px",
            fontWeight: "700",
            py: 2.5,
            px: 3,
          }}
        >
          👤 User Full Details
        </DialogTitle>

        {/* BODY */}
        <DialogContent
          dividers
          sx={{
            background: "#eef3f8",
            p: 3,
            maxHeight: "70vh",
            overflowY: "auto",
          }}
        >
          {selectedPatient && (
            <div
              style={{
                display: "grid",
                gap: "18px",
              }}
            >
              {/* GRID 2 */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))",
                  gap: "18px",
                }}
              >
                {/* BASIC INFO */}
                <div style={modalCard}>
                  {/* <h style={modalHeading , fontWeight: "600",}>
              👤 Basic Info
            </h> */}
                  <h3
                    style={{
                      ...modalHeading,
                      fontWeight: "350",
                      fontSize: "20px",
                    }}
                  >
                    👤 Basic Info
                  </h3>

                  <p>
                    <b>Name:</b> {selectedPatient.name}
                  </p>

                  <p>
                    <b>Email:</b> {selectedPatient.email}
                  </p>

                  <p>
                    <b>Phone:</b> {selectedPatient.phoneNumber}
                  </p>
                </div>

                {/* STATUS INFO */}
                <div style={modalCard}>
                  <h3
                    style={{
                      ...modalHeading,
                      fontWeight: "350",
                      fontSize: "20px",
                    }}
                  >
                    🟢 Status Info
                  </h3>

                  <p>
                    <b>Status:</b> {selectedPatient.status}
                  </p>

                  <p>
                    <b>Online:</b>{" "}
                    {isUserOnline(selectedPatient) ? "Online" : "Offline"}
                  </p>

                  <p>
                    <b>Verified:</b> {selectedPatient.isVerified ? "Yes" : "No"}
                  </p>
                </div>
              </div>

              {/* GRID 2 */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))",
                  gap: "18px",
                }}
              >
                {/* WALLET */}
                <div style={modalCard}>
                  <h3
                    style={{
                      ...modalHeading,
                      fontWeight: "350",
                      fontSize: "20px",
                    }}
                  >
                    💰 Wallet Info
                  </h3>

                  <p>
                    <b>Wallet Balance:</b> ₹{selectedPatient.walletBalance}
                  </p>

                  <p>
                    <b>Total Used:</b> ₹{selectedPatient.totalUsed}
                  </p>

                  <p>
                    <b>Total Recharge:</b> ₹{selectedPatient.totalRecharge}
                  </p>
                </div>

                {/* BOOKING */}
                <div style={modalCard}>
                  <h3
                    style={{
                      ...modalHeading,
                      fontWeight: "350",
                      fontSize: "20px",
                    }}
                  >
                    📘 Booking Info
                  </h3>

                  <p>
                    <b>Total Bookings:</b> {selectedPatient.totalBookings}
                  </p>

                  <p>
                    <b>City:</b> {selectedPatient.city || "N/A"}
                  </p>

                  <p>
                    <b>State:</b> {selectedPatient.state || "N/A"}
                  </p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>

        {/* FOOTER */}
        <DialogActions
          sx={{
            background: "#fff",
            px: 3,
            py: 2,
          }}
        >
          <Button
            variant="contained"
            onClick={() => setSelectedPatient(null)}
            sx={{
              background: "#1976D2",
              px: 4,
              borderRadius: "8px",
            }}
          >
            CLOSE
          </Button>
        </DialogActions>
      </Dialog>

      {/* ================= ADD BELOW ALL STYLES ================= */}

      {/* ================= CONFIRM MODAL ================= */}
      <Dialog open={!!confirmUser} onClose={() => setConfirmUser(null)}>
        <DialogTitle>Confirm Action</DialogTitle>

        <DialogContent>
          {confirmUser && (
            <p>
              Are you sure you want to{" "}
              <b>{confirmUser.status === "active" ? "block" : "unblock"}</b>{" "}
              this user?
            </p>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setConfirmUser(null)}>Cancel</Button>
          <Button
            onClick={handleConfirmToggle}
            variant="contained"
            color="error"
          >
            Yes
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}

// ================= STYLES =================
const thStyle = {
  padding: "12px",
  textAlign: "left",
};

const tdStyle = {
  padding: "10px",
};

const viewBtn = {
  padding: "6px 12px",
  backgroundColor: "#2563eb",
  color: "#fff",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer",
};

const modalCard = {
  background: "#ffffff",
  borderRadius: "14px",
  padding: "20px",
  boxShadow: "0 6px 18px rgba(0,0,0,0.08)",
};

const modalHeading = {
  color: "#1976D2",
  fontSize: "24px",
  fontWeight: "500",
  marginTop: "0",
  marginBottom: "14px",
};
