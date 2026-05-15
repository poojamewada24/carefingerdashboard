import { useEffect, useState } from "react";

// ================= MUI =================
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
} from "@mui/material";

// ================= API =================
import {
  provider_payouts,
  pay_provider,
  server_post_json,
} from "../services/Serviceconnection.js";

export default function ProviderPayouts() {

  // ================= STATES =================
  const [payouts, setPayouts] = useState([]);
  const [selected, setSelected] = useState(null);

  const [amount, setAmount] = useState("");

  const [loading, setLoading] = useState(false);

  const [payLoading, setPayLoading] =
    useState(false);

  // ================= FORMAT MONEY =================
  const formatMoney = (amount) => {
    return Number(amount || 0).toFixed(2);
  };

  // =====================================================
  // FETCH PAYOUTS
  // =====================================================

  const fetchPayouts = async () => {

    try {

      setLoading(true);

      const response = await server_post_json(
        provider_payouts,
        {}
      );

      console.log(
        "PROVIDER PAYOUTS:",
        response
      );

      // 🔥 AXIOS RESPONSE FIX
      const apiData = response?.data;

      if (apiData?.success) {

        setPayouts(
          apiData?.data || []
        );
      }

    } catch (error) {

      console.error(
        "PAYOUT FETCH ERROR:",
        error
      );

    } finally {

      setLoading(false);
    }
  };

  // =====================================================
  // INITIAL LOAD
  // =====================================================

  useEffect(() => {

    fetchPayouts();

  }, []);

  // =====================================================
  // SUMMARY
  // =====================================================

  const totalEarned = payouts.reduce(
    (s, p) =>
      s + (p.totalEarned || 0),
    0
  );

  const totalPaid = payouts.reduce(
    (s, p) =>
      s + (p.totalPaid || 0),
    0
  );

  const totalPending = payouts.reduce(
    (s, p) =>
      s + (p.pendingAmount || 0),
    0
  );

  // =====================================================
  // HANDLE PAY
  // =====================================================

  const handlePay = async () => {

    try {

      if (!amount) {
        return alert(
          "Enter amount"
        );
      }

      if (
        Number(amount) <= 0
      ) {
        return alert(
          "Invalid amount"
        );
      }

      if (
        Number(amount) >
        selected.pendingAmount
      ) {
        return alert(
          "Amount exceeds pending amount"
        );
      }

      setPayLoading(true);

      const response =
        await server_post_json(
          pay_provider,
          {
            providerId:
              selected.providerId,

            amount:
              Number(amount),

            note:
              "Admin payout",
          }
        );

      console.log(
        "PAY RESPONSE:",
        response
      );

      // 🔥 FIX
      const apiData =
        response?.data;

      if (apiData?.success) {

        alert(
          "Payment successful"
        );

        // REFRESH
        fetchPayouts();

        // RESET
        setSelected(null);

        setAmount("");
      }

    } catch (error) {

      console.error(
        "PAY ERROR:",
        error
      );

      alert("Payment failed");

    } finally {

      setPayLoading(false);
    }
  };

  return (

    <div style={{ padding: "20px" }}>

      {/* ================= HEADER ================= */}

      <div
        style={{
          display: "flex",
          justifyContent:
            "space-between",
          alignItems: "center",
          marginBottom: "25px",
        }}
      >

        <h2
          style={{
            margin: 0,
            fontSize: "34px",
            fontWeight: "500",
          }}
        >
          Provider Payouts
        </h2>

        <Button
          variant="contained"
          onClick={fetchPayouts}
        >
          Refresh
        </Button>

      </div>

      {/* =====================================================
          SUMMARY CARDS
      ===================================================== */}

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit,minmax(220px,1fr))",

          gap: "18px",

          marginBottom: "25px",
        }}
      >

        {/* EARNED */}

        <div style={cardStyle}>

          <p style={labelStyle}>
            Total Earned
          </p>

          <h2
            style={{
              ...amountStyle,
              color: "#16a34a",
            }}
          >
            ₹
            {formatMoney(
              totalEarned
            )}
          </h2>

        </div>

        {/* PAID */}

        <div style={cardStyle}>

          <p style={labelStyle}>
            Total Paid
          </p>

          <h2
            style={{
              ...amountStyle,
              color: "#2563eb",
            }}
          >
            ₹
            {formatMoney(
              totalPaid
            )}
          </h2>

        </div>

        {/* PENDING */}

        <div style={cardStyle}>

          <p style={labelStyle}>
            Total Pending
          </p>

          <h2
            style={{
              ...amountStyle,
              color: "#f97316",
            }}
          >
            ₹
            {formatMoney(
              totalPending
            )}
          </h2>

        </div>

      </div>

      {/* =====================================================
          TABLE
      ===================================================== */}

      <div
        style={{
          background: "#fff",
          borderRadius: "12px",
          overflowX: "auto",
          boxShadow:
            "0 2px 10px rgba(0,0,0,0.08)",
        }}
      >

        <table
          style={{
            width: "100%",
            borderCollapse:
              "collapse",
          }}
        >

          <thead>

            <tr
            >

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
                Total Earned
              </th>

              <th style={thStyle}>
                Paid
              </th>

              <th style={thStyle}>
                Pending
              </th>

              <th style={thStyle}>
                Status
              </th>

              <th style={thStyle}>
                Action
              </th>

            </tr>

          </thead>

          <tbody>

            {loading ? (

              <tr>
                <td
                  colSpan="8"
                  style={
                    emptyStyle
                  }
                >
                  Loading...
                </td>
              </tr>

            ) : payouts.length ===
              0 ? (

              <tr>
                <td
                  colSpan="8"
                  style={
                    emptyStyle
                  }
                >
                  No payouts found
                </td>
              </tr>

            ) : (

              payouts.map(
                (p, i) => (

                  <tr
                    key={
                      p.providerId
                    }
                  >

                    <td style={tdStyle}>
                      {i + 1}
                    </td>

                    <td style={tdStyle}>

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
                          src={`http://localhost:5050/${p.profileImage}`}
                          alt="provider"
                          style={{
                            width:
                              "40px",

                            height:
                              "40px",

                            borderRadius:
                              "50%",

                            objectFit:
                              "cover",
                          }}
                        />

                        <span>
                          {
                            p.providerName
                          }
                        </span>

                      </div>

                    </td>

                    <td style={tdStyle}>
                      {
                        p.providerPhone
                      }
                    </td>

                    <td style={tdStyle}>
                      ₹
                      {formatMoney(
                        p.totalEarned
                      )}
                    </td>

                    <td
                      style={{
                        ...tdStyle,
                        color:
                          "#16a34a",
                        fontWeight:
                          "600",
                      }}
                    >
                      ₹
                      {formatMoney(
                        p.totalPaid
                      )}
                    </td>

                    <td
                      style={{
                        ...tdStyle,
                        color:
                          "#f97316",
                        fontWeight:
                          "600",
                      }}
                    >
                      ₹
                      {formatMoney(
                        p.pendingAmount
                      )}
                    </td>

                    <td style={tdStyle}>

                      <span
                        style={{
                          background:
                            p.pendingAmount >
                            0
                              ? "#f59e0b"
                              : "#1976D2",

                          color:
                            "#fff",

                          padding:
                            "8px 25px",

                          borderRadius:
                            "20px",

                          fontSize:
                            "15px",
                        }}
                      >
                        {p.pendingAmount >
                        0
                          ? "Pending"
                          : "Paid"}
                      </span>

                    </td>

                    <td style={tdStyle}>

                      {p.pendingAmount >
                        0 && (

                        <button
                          onClick={() => {

                            setSelected(
                              p
                            );

                            setAmount(
                              p.pendingAmount
                            );
                          }}

                          style={{
                            background:
                              "#2563eb",

                            color:
                              "#fff",

                            border:
                              "none",

                            padding:
                              "8px 14px",

                            borderRadius:
                              "6px",

                            cursor:
                              "pointer",
                          }}
                        >
                          Pay
                        </button>
                      )}

                    </td>

                  </tr>
                )
              )
            )}

          </tbody>

        </table>

      </div>

      {/* =====================================================
          PAY MODAL
      ===================================================== */}

      <Dialog
        open={!!selected}
        onClose={() =>
          setSelected(null)
        }
        fullWidth
        maxWidth="xs"
      >

        <DialogTitle>
          Pay Provider
        </DialogTitle>

        <DialogContent>

          {selected && (

            <div
              style={{
                marginTop: "10px",
              }}
            >

              <p>

                <b>
                  {
                    selected.providerName
                  }
                </b>

              </p>

              <p>
                Pending Amount:
                {" "}
                <b>
                  ₹
                  {formatMoney(
                    selected.pendingAmount
                  )}
                </b>
              </p>

              <TextField
                fullWidth
                label="Enter Amount"
                type="number"
                value={amount}
                onChange={(e) =>
                  setAmount(
                    e.target.value
                  )
                }

                style={{
                  marginTop:
                    "10px",
                }}
              />

            </div>
          )}

        </DialogContent>

        <DialogActions>

          <Button
            onClick={() =>
              setSelected(null)
            }
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handlePay}
            disabled={payLoading}
          >
            {payLoading
              ? "Processing..."
              : "Pay"}
          </Button>

        </DialogActions>

      </Dialog>

    </div>
  );
}

// ================= STYLES =================

const cardStyle = {
  background: "#fff",
  padding: "20px",
  borderRadius: "12px",
  boxShadow:
    "0 2px 10px rgba(0,0,0,0.08)",
};

const labelStyle = {
  margin: 0,
  color: "#6b7280",
  fontSize: "14px",
};

const amountStyle = {
  marginTop: "10px",
  marginBottom: 0,
};

const thStyle = {
  padding: "14px",
  textAlign: "left",
  fontSize: "14px",
};

const tdStyle = {
  padding: "14px",
  borderBottom:
    "1px solid #eee",
  fontSize: "14px",
};

const emptyStyle = {
  textAlign: "center",
  padding: "40px",
};