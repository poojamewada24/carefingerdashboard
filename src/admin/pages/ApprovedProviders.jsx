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
          marginBottom:
            "20px",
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
          overflowX:
            "auto",
        }}
      >

        <table
          style={{
            width: "100%",
            minWidth:
              "1200px",
            borderCollapse:
              "collapse",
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
                          background:
                            online
                              ? "green"
                              : "red",
                          color:
                            "#fff",
                          padding:
                            "5px 10px",
                          borderRadius:
                            "10px",
                          fontSize:
                            "12px",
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
                                : "red",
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

                      <button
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
        open={
          !!selectedProvider
        }
        onClose={() =>
          setSelectedProvider(
            null
          )
        }
        fullWidth
        maxWidth="md"
      >

        <DialogTitle>
          Provider Full Details
        </DialogTitle>

        <DialogContent>

          {selectedProvider && (

            <div
              style={{
                lineHeight:
                  "2",
              }}
            >

              {/* PROFILE */}
              <div
                style={{
                  textAlign:
                    "center",
                  marginBottom:
                    "20px",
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
                    width:
                      "100px",
                    height:
                      "100px",
                    borderRadius:
                      "50%",
                    objectFit:
                      "cover",
                  }}
                />

                <h2>
                  {
                    selectedProvider.name
                  }
                </h2>

              </div>

              <hr />

              {/* BASIC INFO */}
              <h3>
                Basic Info
              </h3>

              <p>
                <b>
                  Email:
                </b>{" "}
                {
                  selectedProvider.email
                }
              </p>

              <p>
                <b>
                  Phone:
                </b>{" "}
                {
                  selectedProvider.phone
                }
              </p>

              <p>
                <b>
                  Emergency:
                </b>{" "}
                {
                  selectedProvider.emergencyContact
                }
              </p>

              <p>
                <b>
                  Blood Group:
                </b>{" "}
                {
                  selectedProvider.bloodGroup
                }
              </p>

              <p>
                <b>
                  Education:
                </b>{" "}
                {
                  selectedProvider.education
                }
              </p>

              <p>
                <b>
                  Experience:
                </b>{" "}
                {
                  selectedProvider.experience
                }{" "}
                years
              </p>

              <hr />

              {/* LOCATION */}
              <h3>
                Location
              </h3>

              <p>
                <b>
                  City:
                </b>{" "}
                {
                  selectedProvider.city
                }
              </p>

              <p>
                <b>
                  State:
                </b>{" "}
                {
                  selectedProvider.state
                }
              </p>

              <p>
                <b>
                  Country:
                </b>{" "}
                {
                  selectedProvider.country
                }
              </p>

              <hr />

              {/* STATUS */}
              <h3>
                Status
              </h3>

              <p>
                <b>
                  Verified:
                </b>{" "}
                Yes
              </p>

              <p>
                <b>
                  Approved:
                </b>{" "}
                Yes
              </p>

              <p>
                <b>
                  Online:
                </b>{" "}
                {isProviderOnline(
                  selectedProvider
                )
                  ? "Online"
                  : "Offline"}
              </p>

              <p>
                <b>
                  Status:
                </b>{" "}
                {
                  selectedProvider.status
                }
              </p>

              <hr />

              {/* WALLET */}
              <h3>
                Wallet
              </h3>

              <p>
                <b>
                  Total Earned:
                </b>{" "}
                ₹
                {selectedProvider
                  .wallet
                  ?.totalEarned ||
                  0}
              </p>

              <p>
                <b>
                  Paid:
                </b>{" "}
                ₹
                {selectedProvider
                  .wallet
                  ?.paid || 0}
              </p>

              <p>
                <b>
                  Pending:
                </b>{" "}
                ₹
                {selectedProvider
                  .wallet
                  ?.pending ||
                  0}
              </p>

              <hr />

              {/* DOCUMENTS */}
              <h3>
                Documents
              </h3>

              <p>
                <b>
                  Aadhaar:
                </b>{" "}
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

              {/* AADHAAR FRONT */}
              <img
                src={`http://localhost:5050/${selectedProvider.aadhaarFrontImage}`}
                alt="aadhaar"
                style={{
                  width:
                    "100%",
                  borderRadius:
                    "10px",
                  marginBottom:
                    "10px",
                }}
              />

              {/* PAN FRONT */}
              <img
                src={`http://localhost:5050/${selectedProvider.panFrontImage}`}
                alt="pan"
                style={{
                  width:
                    "100%",
                  borderRadius:
                    "10px",
                }}
              />

            </div>
          )}

        </DialogContent>

        <DialogActions>

          <Button
            onClick={() =>
              setSelectedProvider(
                null
              )
            }
          >
            Close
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