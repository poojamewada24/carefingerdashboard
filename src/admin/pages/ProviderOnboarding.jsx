import { useEffect, useState } from "react";
import axios from "axios";

// ================= MUI =================
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from "@mui/material";

// ================= SERVICES =================
import {
  get_providers,
  server_post_json,
  training,
  quiz,
} from "../services/Serviceconnection.js";

export default function ProviderOnboarding() {

  // ================= STATES =================
  const [providers, setProviders] = useState([]);

  const [search, setSearch] = useState("");

  const [filter, setFilter] =
    useState("all");

  const [selectedProvider, setSelectedProvider] =
    useState(null);

  const [confirmTraining, setConfirmTraining] =
    useState(null);

  const [confirmQuiz, setConfirmQuiz] =
    useState(null);

  const [isLoading, setIsLoading] =
    useState(false);

  // ================= GEO LOCATION =================
  const getLocationName = async (
    lat,
    lon
  ) => {

    try {

      const response =
        await axios.get(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`
        );

      const address =
        response?.data?.address;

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

      return {
        city: "Unknown",
        state: "",
        country: "",
      };
    }
  };

  // ================= FETCH PROVIDERS =================
  const fetchProviders = async () => {

    try {

      setIsLoading(true);

      const response =
        await server_post_json(
          get_providers
        );

      const providersData =
        response?.data?.data || [];

      // ================= LOCATION UPDATE =================
      const updatedProviders =
        await Promise.all(

          providersData.map(async (provider) => {

            const coords =
              provider?.location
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

      setProviders(
        updatedProviders
      );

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

  // ================= MARK TRAINING =================
  const handleTrainingDay =
    async (providerId) => {

      try {

        const response =
          await server_post_json(
            training,
            {
              providerId,
            }
          );

        const updatedProvider =
          response?.data?.data;

        const updatedProviders =
          providers.map(
            (item) => {

              if (
                item._id ===
                providerId
              ) {

                return {
                  ...item,

                  trainingDaysCompleted:
                    updatedProvider.trainingDaysCompleted,

                  quizEnabled:
                    updatedProvider.quizEnabled,
                };
              }

              return item;
            }
          );

        setProviders(
          updatedProviders
        );

      } catch (error) {

        console.log(
          "TRAINING ERROR:",
          error
        );
      }
    };

  // ================= SUBMIT & APPROVE =================
  const handleQuizSubmit =
    async (providerId) => {

      try {

        const response =
          await server_post_json(
            quiz,
            {
              providerId,
            }
          );

        const updatedProvider =
          response?.data?.data;

        const updatedProviders =
          providers.filter(
            (item) => {

              // 🔥 REMOVE FROM ONBOARDING
              if (
                item._id ===
                  providerId &&
                updatedProvider.isApproved
              ) {
                return false;
              }

              return true;
            }
          );

        setProviders(
          updatedProviders
        );

      } catch (error) {

        console.log(
          "APPROVE ERROR:",
          error
        );
      }
    };

  // ================= VIEW PROVIDER =================
  const handleViewProvider =
    async (providerId) => {

      try {

        const response =
          await server_post_json(
            get_providers,
            {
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

  // ================= FILTER =================
  const filteredProviders =
    providers.filter((p) => {

      const matchSearch =
        `${p.name} ${p.phone}`
          .toLowerCase()
          .includes(
            search.toLowerCase()
          );

      const matchFilter =
        filter === "all" ||

        (
          filter === "ongoing" &&
          p.trainingDaysCompleted <
            p.totalTrainingDays
        ) ||

        (
          filter === "completed" &&
          p.trainingDaysCompleted ===
            p.totalTrainingDays
        );

      return (
        matchSearch &&
        matchFilter
      );
    });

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
        Provider Onboarding
      </h2>

      {/* ================= CONTROLS ================= */}
      <div
        style={{
          display: "flex",
          gap: "10px",
          marginBottom:
            "20px",
          flexWrap: "wrap",
        }}
      >

        {/* SEARCH */}
        <input
          placeholder="Search provider..."
          value={search}
          onChange={(e) =>
            setSearch(
              e.target.value
            )
          }
          style={{
            padding: "10px",
            borderRadius:
              "6px",
            border:
              "1px solid #ccc",
            minWidth:
              "250px",
          }}
        />

        {/* FILTER */}
        <select
          value={filter}
          onChange={(e) =>
            setFilter(
              e.target.value
            )
          }
          style={{
            padding: "10px",
            borderRadius:
              "6px",
          }}
        >

          <option value="all">
            All
          </option>

          <option value="ongoing">
            Ongoing
          </option>

          <option value="completed">
            Completed
          </option>

        </select>

      </div>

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
              "1300px",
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
                Training
              </th>

              <th style={thStyle}>
                Status
              </th>

              <th style={thStyle}>
                Approval
              </th>

              <th style={thStyle}>
                Action
              </th>

            </tr>

          </thead>

          <tbody>

            {filteredProviders.map(
              (provider, index) => {

                const progress =
                  (
                    provider.trainingDaysCompleted /
                    provider.totalTrainingDays
                  ) * 100;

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
                        ? `${provider.city}, ${provider.state}`
                        : "Loading..."}

                    </td>

                    {/* TRAINING */}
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
                          }}
                        >
                          {
                            provider.trainingDaysCompleted
                          }
                          /
                          {
                            provider.totalTrainingDays
                          }
                        </div>

                        <div
                          style={{
                            width:
                              "120px",
                            background:
                              "#eee",
                            borderRadius:
                              "10px",
                            marginTop:
                              "5px",
                          }}
                        >

                          <div
                            style={{
                              width: `${progress}%`,
                              background:
                                "#22c55e",
                              color:
                                "#fff",
                              textAlign:
                                "center",
                              borderRadius:
                                "10px",
                              fontSize:
                                "10px",
                            }}
                          >
                            {Math.floor(
                              progress
                            )}
                            %
                          </div>

                        </div>

                        {/* TRAINING BUTTON */}
                        {provider.trainingDaysCompleted <
                          provider.totalTrainingDays && (
                          <button
                            onClick={() =>
                              setConfirmTraining(
                                provider
                              )
                            }
                            style={
                              trainingBtn
                            }
                          >
                            Mark Today
                          </button>
                        )}

                      </div>

                    </td>

                    {/* STATUS */}
                    <td
                      style={
                        tdStyle
                      }
                    >

                      <span
                        style={{
                          padding:
                            "4px 10px",
                          borderRadius:
                            "10px",
                          background:
                            provider.trainingDaysCompleted ===
                            provider.totalTrainingDays
                              ? "#22c55e"
                              : "#f59e0b",
                          color:
                            "#fff",
                        }}
                      >
                        {provider.trainingDaysCompleted ===
                        provider.totalTrainingDays
                          ? "Completed"
                          : "Ongoing"}
                      </span>

                    </td>

                    {/* APPROVAL */}
                    <td
                      style={
                        tdStyle
                      }
                    >

                      {provider.quizPassed ? (

                        <span
                          style={{
                            color:
                              "green",
                            fontWeight:
                              "bold",
                          }}
                        >
                          Approved
                        </span>

                      ) : provider.quizEnabled ? (

                        <button
                          onClick={() =>
                            setConfirmQuiz(
                              provider
                            )
                          }
                          style={
                            quizBtn
                          }
                        >
                          Submit & Approve
                        </button>

                      ) : (

                        <span
                          style={{
                            color:
                              "#999",
                          }}
                        >
                          Locked
                        </span>

                      )}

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

      {/* ================= DETAILS MODAL ================= */}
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

              <p>
                <b>Email:</b>{" "}
                {
                  selectedProvider.email
                }
              </p>

              <p>
                <b>Phone:</b>{" "}
                {
                  selectedProvider.phone
                }
              </p>

              <p>
                <b>Emergency:</b>{" "}
                {
                  selectedProvider.emergencyContact
                }
              </p>

              <p>
                <b>Experience:</b>{" "}
                {
                  selectedProvider.experience
                }{" "}
                years
              </p>

              <p>
                <b>Training:</b>{" "}
                {
                  selectedProvider.trainingDaysCompleted
                }
                /
                {
                  selectedProvider.totalTrainingDays
                }
              </p>

              <p>
                <b>Quiz:</b>{" "}
                {selectedProvider.quizPassed
                  ? "Passed"
                  : "Pending"}
              </p>

              <p>
                <b>Approved:</b>{" "}
                {selectedProvider.isApproved
                  ? "Yes"
                  : "No"}
              </p>

              <hr />

              {/* DOCUMENTS */}
              <h3>
                Documents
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

              {/* AADHAAR */}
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

              {/* PAN */}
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

      {/* ================= TRAINING DIALOG ================= */}
      <Dialog
        open={!!confirmTraining}
        onClose={() =>
          setConfirmTraining(null)
        }
      >

        <DialogTitle>
          Mark Training Day
        </DialogTitle>

        <DialogContent>

          Mark today's training
          as completed?

        </DialogContent>

        <DialogActions>

          <Button
            onClick={() =>
              setConfirmTraining(null)
            }
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            color="warning"
            onClick={async () => {

              await handleTrainingDay(
                confirmTraining._id
              );

              setConfirmTraining(null);

            }}
          >
            Mark Done
          </Button>

        </DialogActions>

      </Dialog>

      {/* ================= APPROVE DIALOG ================= */}
      <Dialog
        open={!!confirmQuiz}
        onClose={() =>
          setConfirmQuiz(null)
        }
      >

        <DialogTitle>
          Approve Provider
        </DialogTitle>

        <DialogContent>

          Are you sure you want
          to approve this provider?

        </DialogContent>

        <DialogActions>

          <Button
            onClick={() =>
              setConfirmQuiz(null)
            }
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            color="success"
            onClick={async () => {

              await handleQuizSubmit(
                confirmQuiz._id
              );

              setConfirmQuiz(null);

            }}
          >
            Submit & Approve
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

const trainingBtn = {
  padding: "5px 10px",
  background: "#f59e0b",
  color: "#fff",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer",
  marginTop: "8px",
};

const quizBtn = {
  padding: "6px 12px",
  background: "#16a34a",
  color: "#fff",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer",
};

const viewBtn = {
  padding: "6px 12px",
  backgroundColor: "#2563eb",
  color: "#fff",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer",
};