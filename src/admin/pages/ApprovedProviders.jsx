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
  approved_providers,
  server_post_json,
  provider_status,
} from "../services/Serviceconnection.js";

export default function ApprovedProviders() {

  // ================= STATES =================
  const [providers, setProviders] = useState([]);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [confirmProvider, setConfirmProvider] = useState(null);

  const [search, setSearch] = useState("");

  const [isLoading, setIsLoading] = useState(false);

  // ================= GEO LOCATION =================
  const getLocationName = async (lat, lon) => {

    try {

      const response = await axios.get(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`
      );

      const address = response?.data?.address;

      return {
        city:
          address?.city ||
          address?.town ||
          address?.village ||
          "",

        state:
          address?.state || "",

        country:
          address?.country || "",
      };

    } catch (error) {

      console.log("LOCATION ERROR:", error);

      return {
        city: "Unknown",
        state: "",
        country: "",
      };
    }
  };

  // ================= FETCH APPROVED PROVIDERS =================
  const fetchProviders = async () => {

    try {

      setIsLoading(true);

      const response = await server_post_json(
        approved_providers
      );

      const providersData =
        response?.data?.data || [];

      // ================= LOCATION UPDATE =================
      const updatedProviders =
        await Promise.all(

          providersData.map(async (provider) => {

            const coords =
              provider?.location?.coordinates;

            if (
              coords &&
              coords.length === 2
            ) {

              const [lon, lat] = coords;

              const locationData =
                await getLocationName(
                  lat,
                  lon
                );

              return {
                ...provider,

                city:
                  locationData.city,

                state:
                  locationData.state,

                country:
                  locationData.country,
              };
            }

            return provider;
          })
        );

      setProviders(updatedProviders);

    } catch (error) {

      console.log(
        "FETCH PROVIDERS ERROR:",
        error
      );

      setProviders([]);

    } finally {

      setIsLoading(false);
    }
  };

  // ================= INITIAL LOAD =================
  useEffect(() => {

    fetchProviders();

  }, []);

  // ================= ONLINE STATUS =================
  const isProviderOnline = (provider) => {

    if (provider?.isOnline === true) {
      return true;
    }

    if (!provider?.lastLogin) {
      return false;
    }

    const lastSeenTime =
      new Date(
        provider.lastLogin
      ).getTime();

    const currentTime =
      new Date().getTime();

    const difference =
      currentTime - lastSeenTime;

    // 5 MINUTES
    if (
      difference <
      5 * 60 * 1000
    ) {
      return true;
    }

    return false;
  };

  // ================= VIEW PROVIDER =================
  const handleViewProvider =
    async (providerId) => {

      try {

        const response =
          await server_post_json(
            approved_providers,
            {
              providerId:
                providerId,
            }
          );

        const providerData =
          response?.data?.data;

        // ================= LOCATION =================
        const coords =
          providerData?.location
            ?.coordinates;

        if (
          coords &&
          coords.length === 2
        ) {

          const [lon, lat] =
            coords;

          const locationData =
            await getLocationName(
              lat,
              lon
            );

          providerData.city =
            locationData.city;

          providerData.state =
            locationData.state;

          providerData.country =
            locationData.country;
        }

        setSelectedProvider(
          providerData
        );

      } catch (error) {

        console.log(
          "VIEW ERROR:",
          error
        );
      }
    };

  // ================= TOGGLE =================
  const handleToggleClick =
    (provider) => {

      setConfirmProvider(
        provider
      );
    };

  // ================= CONFIRM TOGGLE =================
  const handleConfirmToggle =
    async () => {

      try {

        const provider =
          confirmProvider;

        if (!provider) return;

        let newStatus = "";

        if (
          provider.status ===
          "active"
        ) {

          newStatus =
            "blocked";

        } else {

          newStatus =
            "active";
        }

        const response =
          await server_post_json(
            provider_status,
            {
              providerId:
                provider._id,
              status:
                newStatus,
            }
          );

        const updatedStatus =
          response?.data?.data
            ?.status;

        // ================= UPDATE UI =================
        const updatedProviders =
          providers.map(
            (item) => {

              if (
                item._id ===
                provider._id
              ) {

                return {
                  ...item,
                  status:
                    updatedStatus,
                };
              }

              return item;
            }
          );

        setProviders(
          updatedProviders
        );

        setConfirmProvider(
          null
        );

      } catch (error) {

        console.log(
          "TOGGLE ERROR:",
          error
        );
      }
    };

  // ================= SEARCH =================
  const filteredProviders =
    providers.filter(
      (provider) => {

        const searchText =
          `${provider.name} ${provider.phone}`
            .toLowerCase();

        return searchText.includes(
          search.toLowerCase()
        );
      }
    );

  // ================= UI =================
  return (

    <div
      style={{
        padding: "20px",
      }}
    >

      {/* ================= TITLE ================= */}
      <h2
        style={{
          marginBottom:"20px",
          fontWeight: "500",
          fontSize: "34px",
        }}
      >
        Approved Providers
      </h2>

      {/* ================= SEARCH ================= */}
      <input
        type="text"
        placeholder="Search provider..."
        value={search}
        onChange={(e) =>
          setSearch(
            e.target.value
          )
        }
        style={{
          width: "100%",
          maxWidth: "300px",
          padding: "10px",
          borderRadius: "8px",
          border:
            "1px solid #ccc",
          marginBottom:
            "20px",
        }}
      />

      {/* ================= TABLE ================= */}
      <div
        style={{
          width: "100%",
    overflowX: "auto",
    WebkitOverflowScrolling: "touch",
        }}
      >

        <table
          style={{
            width: "100%",
            // minWidth:
            //   "1200px",
            borderCollapse:"collapse",
          }}
        >

          <thead>

            <tr>

              <th style={thStyle}>
                #
              </th>

              <th style={thStyle}>
                Provider
              </th>

              <th style={thStyle}>
                Phone
              </th>

              <th style={thStyle}>
                Location
              </th>

              <th style={thStyle}>
                Online
              </th>

              <th style={thStyle}>
                Wallet
              </th>

              <th style={thStyle}>
                Admin
              </th>

              <th style={thStyle}>
                Action
              </th>

            </tr>

          </thead>

          <tbody>

            {filteredProviders.map(
              (
                provider,
                index
              ) => {

                const online =
                  isProviderOnline(
                    provider
                  );

                return (

                  <tr
                    key={
                      provider._id
                    }
                    style={{
                      borderBottom:
                        "1px solid #eee",
                    }}
                  >

                    {/* INDEX */}
                    <td
                      style={
                        tdStyle
                      }
                    >
                      {index + 1}
                    </td>

                    {/* PROVIDER */}
                    <td
                      style={
                        tdStyle
                      }
                    >

                      <div
                        style={{
                          display:
                            "flex",
                          alignItems:
                            "center",
                          gap: "10px",
                        }}
                      >

                        <img
                          src={
                            provider.profileImage
                              ? `http://localhost:5050/${provider.profileImage}`
                              : "https://via.placeholder.com/50"
                          }
                          alt="provider"
                          style={{
                            width:
                              "50px",
                            height:
                              "50px",
                            borderRadius:
                              "50%",
                            objectFit:
                              "cover",
                          }}
                        />

                        <div>

                          <div
                            style={{
                              fontWeight:
                                "600",
                            }}
                          >
                            {
                              provider.name
                            }
                          </div>

                          <small
                            style={{
                              color:
                                "#777",
                            }}
                          >
                            {
                              provider.email
                            }
                          </small>

                        </div>

                      </div>

                    </td>

                    {/* PHONE */}
                    <td
                      style={
                        tdStyle
                      }
                    >
                      {
                        provider.phone
                      }
                    </td>

                    {/* LOCATION */}
                    <td
                      style={
                        tdStyle
                      }
                    >

                      {provider.city ||
                      provider.state
                        ? `${provider.city}, ${provider.state}, ${provider.country}`
                        : "Loading..."}

                    </td>

                    {/* ONLINE */}
                    <td
                      style={
                        tdStyle
                      }
                    >

                      <span
                
                          style={{
                        backgroundColor: online ? "green" : "#1976D2",
                        color: "#fff",
                        padding: "10px 20px",
                        borderRadius: "10px",
                        fontSize: "12px",
                        }}
                      >
                        {online
                          ? "Online"
                          : "Offline"}
                      </span>

                    </td>

                    {/* WALLET */}
                    <td
                      style={
                        tdStyle
                      }
                    >

                      <div>

                        <div
                          style={{
                            fontWeight:
                              "600",
                            color:
                              "#16a34a",
                          }}
                        >
                          ₹
                          {provider.wallet?.totalEarned || 0}
                        </div>

                        <small
                          style={{
                            color:
                              "#777",
                          }}
                        >
                          Earned
                        </small>

                      </div>

                    </td>

                    {/* ADMIN STATUS */}
                    <td
                      style={
                        tdStyle
                      }
                    >

                      <div
                        style={{
                          display:
                            "flex",
                          alignItems:
                            "center",
                          gap: "8px",
                        }}
                      >

                        <Switch
                          checked={
                            provider.status ===
                            "active"
                          }
                          onChange={() =>
                            handleToggleClick(
                              provider
                            )
                          }
                          color="success"
                        />

                        <span
                          style={{
                            fontSize:
                              "12px",
                            fontWeight:
                              "600",
                            color:
                              provider.status ===
                              "active"
                                ? "green"
                                : "black",
                          }}
                        >
                          {
                            provider.status
                          }
                        </span>

                      </div>

                    </td>

                    {/* ACTION */}
                    <td
                      style={
                        tdStyle
                      }
                    >

                      {/* <button
                        onClick={() =>
                          handleViewProvider(
                            provider._id
                          )
                        }
                        style={
                          viewBtn
                        }
                      >
                        👁 View
                      </button> */}


 <button onClick={() => handleViewProvider( provider._id)}
                      style={{
                        ...viewBtn,
                        padding: "12px 22px",
                        fontSize: "16px",
                        fontWeight: "600",
                        minWidth: "90px",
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
              }
            )}

          </tbody>

        </table>

      </div>

      {/* ================= FULL DETAILS MODAL ================= */}
      <Dialog
  open={!!selectedProvider}
  onClose={() => setSelectedProvider(null)}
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
    🏥 Provider Full Details
  </DialogTitle>

  {/* BODY */}
  <DialogContent
    dividers
    sx={{
      background: "#eef3f8",
      p: { xs: 1.5, sm: 3 },
      maxHeight: "75vh",
      overflowY: "auto",
      overflowX: "hidden",
    }}
  >
    {selectedProvider && (
      <div
        style={{
          display: "grid",
          gap: "18px",
        }}
      >
        {/* PROFILE CARD */}
        <div style={modalCard}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "15px",
              width: "100%",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "15px",
              }}
            >
              <img
                src={
                  selectedProvider.profileImage
                    ? `http://localhost:5050/${selectedProvider.profileImage}`
                    : "https://via.placeholder.com/100"
                }
                alt="profile"
                style={{
                  width: "90px",
                  height: "90px",
                  minWidth: "90px",
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "3px solid #1976D2",
                }}
              />

              <div>
                <h2
                  style={{
                    margin: 0,
                    fontSize: "24px",
                  }}
                >
                  {selectedProvider.name}
                </h2>

                <p
                  style={{
                    marginTop: "6px",
                    color: "#555",
                  }}
                >
                  {selectedProvider.email}
                </p>
              </div>
            </div>

            <span
              style={{
                background:
                  selectedProvider.status ===
                  "active"
                    ? "green"
                    : "#ef4444",
                color: "#fff",
                padding: "8px 18px",
                borderRadius: "20px",
                fontSize: "13px",
                fontWeight: "600",
                textTransform: "uppercase",
              }}
            >
              {selectedProvider.status}
            </span>
          </div>
        </div>

        {/* GRID 1 */}
        <div style={gridStyle}>
          {/* BASIC INFO */}
          <div style={modalCard}>
            {/* <h3 style={headingStyle}> */}
            <h3  style={{
                      ...headingStyle,
                      fontWeight: "350",
                      fontSize: "20px",
                    }}>
              👤 Basic Info
            </h3>

            <p>
              <b>Phone:</b>{" "}
              {selectedProvider.phone}
            </p>

            <p>
              <b>Emergency:</b>{" "}
              {
                selectedProvider.emergencyContact
              }
            </p>

            <p>
              <b>Blood Group:</b>{" "}
              {
                selectedProvider.bloodGroup
              }
            </p>

            <p>
              <b>Education:</b>{" "}
              {
                selectedProvider.education
              }
            </p>

            <p>
              <b>Experience:</b>{" "}
              {
                selectedProvider.experience
              }{" "}
              years
            </p>
          </div>

          {/* LOCATION */}
          <div style={modalCard}>
            <h3  style={{
                      ...headingStyle,
                      fontWeight: "350",
                      fontSize: "20px",
                    }}>
              📍 Location Info
            </h3>

            <p>
              <b>City:</b>{" "}
              {selectedProvider.city}
            </p>

            <p>
              <b>State:</b>{" "}
              {selectedProvider.state}
            </p>

            <p>
              <b>Country:</b>{" "}
              {selectedProvider.country}
            </p>
          </div>
        </div>

        {/* GRID 2 */}
        <div style={gridStyle}>
          {/* STATUS */}
          <div style={modalCard}>
            <h3  style={{
                      ...headingStyle,
                      fontWeight: "350",
                      fontSize: "20px",
                    }}>
              🟢 Status Info
            </h3>

            <p>
              <b>Verified:</b> Yes
            </p>

            <p>
              <b>Approved:</b> Yes
            </p>

            <p>
              <b>Online:</b>{" "}
              {isProviderOnline(
                selectedProvider
              )
                ? "Online"
                : "Offline"}
            </p>

            <p>
              <b>Status:</b>{" "}
              {
                selectedProvider.status
              }
            </p>
          </div>

          {/* WALLET */}
          <div style={modalCard}>
            <h3  style={{
                      ...headingStyle,
                      fontWeight: "350",
                      fontSize: "20px",
                    }}>
              💰 Wallet Info
            </h3>

            <p>
              <b>Total Earned:</b> ₹
              {selectedProvider.wallet
                ?.totalEarned || 0}
            </p>

            <p>
              <b>Paid:</b> ₹
              {selectedProvider.wallet
                ?.paid || 0}
            </p>

            <p>
              <b>Pending:</b> ₹
              {selectedProvider.wallet
                ?.pending || 0}
            </p>
          </div>
        </div>

        {/* DOCUMENTS */}
        <div style={modalCard}>
          <h3  style={{
                      ...headingStyle,
                      fontWeight: "350",
                      fontSize: "20px",
                    }}>
            📄 Documents
          </h3>

          <p>
            <b>Aadhaar:</b>{" "}
            {
              selectedProvider.aadhaarNumber
            }
          </p>

          <p>
            <b>PAN:</b>{" "}
            {
              selectedProvider.panNumber
            }
          </p>

          <div style={gridStyle}>
            {/* Aadhaar */}
            <div>
              <p
                style={{
                  fontWeight: "600",
                  marginBottom: "8px",
                }}
              >
                Aadhaar Front
              </p>

              <img
                src={`http://localhost:5050/${selectedProvider.aadhaarFrontImage}`}
                alt="aadhaar"
                style={{
                  width: "100%",
                  borderRadius: "10px",
                  border:
                    "1px solid #ddd",
                }}
              />
            </div>

            {/* PAN */}
            <div>
              <p
                style={{
                  fontWeight: "600",
                  marginBottom: "8px",
                }}
              >
                PAN Front
              </p>

              <img
                src={`http://localhost:5050/${selectedProvider.panFrontImage}`}
                alt="pan"
                style={{
                  width: "100%",
                  borderRadius: "10px",
                  border:
                    "1px solid #ddd",
                }}
              />
            </div>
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
      onClick={() =>
        setSelectedProvider(null)
      }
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


      {/* ================= CONFIRM DIALOG ================= */}
      <Dialog
        open={
          !!confirmProvider
        }
        onClose={() =>
          setConfirmProvider(
            null
          )
        }
      >

        <DialogTitle>
          Confirm Action
        </DialogTitle>

        <DialogContent>

          {confirmProvider && (

            <p>
              Are you sure
              you want to{" "}
              <b>
                {confirmProvider.status ===
                "active"
                  ? "block"
                  : "unblock"}
              </b>{" "}
              this provider?
            </p>

          )}

        </DialogContent>

        <DialogActions>

          <Button
            onClick={() =>
              setConfirmProvider(
                null
              )
            }
          >
            Cancel
          </Button>

          <Button
            onClick={
              handleConfirmToggle
            }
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

/* ================= STYLES ================= */

const modalCard = {
  background: "#fff",
  borderRadius: "14px",
  padding: "20px",
  boxShadow:
    "0 6px 18px rgba(0,0,0,0.08)",
};

const headingStyle = {
  color: "#1976D2",
  fontSize: "20px",
  fontWeight: "600",
  marginTop: 0,
  marginBottom: "14px",
};

const gridStyle = {
  display: "grid",
  gridTemplateColumns:
    "repeat(auto-fit,minmax(280px,1fr))",
  gap: "18px",
   width: "100%",
};