import { useEffect, useState } from "react";

// ================= MUI =================
import {
  TextField,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Switch,
  FormControlLabel,
  CircularProgress,
  Alert,
} from "@mui/material";

// ================= ICONS =================
import {
  Settings,
  ShieldAlert,
  Building2,
  IndianRupee,
  Wrench,
} from "lucide-react";

// ================= SERVICES ======================
import {
  get_company_settings,
  server_post_json,
  update_company_settings,
} from "../services/Serviceconnection.js";

export default function CompanySetting() {
  // =====================================================
  // INPUT STYLE
  // =====================================================

  const inputStyle = {
    variant: "outlined",

    InputLabelProps: {
      shrink: true,
    },

    sx: {
      // ================= ROOT =================
      "& .MuiOutlinedInput-root": {
        borderRadius: "8px",
        backgroundColor: "#fff",
        marginTop: "4px",

        // 🔥 SINGLE BORDER
        "& fieldset": {
          border: "1px solid #d1d5db",
        },

        "&:hover fieldset": {
          border: "1px solid #9ca3af",
        },

        "&.Mui-focused fieldset": {
          border: "1px solid #111827",
        },
      },

      // ================= LABEL =================
      "& .MuiInputLabel-root": {
        color: "#6b7280",
        backgroundColor: "#fff",
        padding: "0 5px",
        fontSize: "14px",
      },

      "& .MuiInputLabel-shrink": {
        transform:
          "translate(14px, -8px) scale(0.85)",
      },

      // ================= INPUT =================
      "& .MuiInputBase-input": {
        padding: "14px",
      },
    },
  };

  // =====================================================
  // STATES
  // =====================================================

  const [loading, setLoading] = useState(false);

  const [open, setOpen] = useState(false);

  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    companyName: "",
    supportEmail: "",
    supportPhone: "",
    clientRatePerMinute: "",
    providerRatePerMinute: "",
    minimumWalletBalance: "",
    gstPercentage: "",
    platformFee: "",
    maintenanceMode: false,
    appVersion: "",
    companyAddress: "",
    city: "",
    state: "",
    country: "",
  });

  // =====================================================
  // FETCH SETTINGS
  // =====================================================

  const fetchSettings = async () => {
    try {
      setLoading(true);

      const response = await server_post_json(
        get_company_settings,
        {}
      );

      const data = response?.data;

      if (data?.success) {
        setForm(data.data);
      }
    } catch (error) {
      console.error(
        "SETTINGS ERROR:",
        error
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  // =====================================================
  // HANDLE CHANGE
  // =====================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =====================================================
  // SAVE SETTINGS
  // =====================================================

  const saveSettings = async () => {
    try {
      setLoading(true);

      const response = await server_post_json(
        update_company_settings,
        form
      );

      const data = response?.data;

      if (data?.success) {
        setMessage(
          "Company settings updated successfully 😎"
        );

        setOpen(true);
      }
    } catch (error) {
      console.error(
        "UPDATE ERROR:",
        error
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // UI
  // =====================================================

  return (
    <div
      style={{
        padding: "25px",
        background: "#f3f4f6",
        minHeight: "100vh",
      }}
    >
      {/* ================= HEADER ================= */}

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          marginBottom: "25px",
        }}
      >
        <div
          style={{
            width: "60px",
            height: "60px",
            borderRadius: "14px",
            background:
              "linear-gradient(135deg,#111827,#1f2937)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            color: "#fff",
          }}
        >
          <Settings size={28} />
        </div>

        <div>
          <h1
            style={{
              margin: 0,
              color: "#111827",
              fontSize: "34px",
              fontWeight: "600",
            }}
          >
            Company Settings
          </h1>

          <p
            style={{
              color: "#6b7280",
              marginTop: "5px",
              fontWeight: "500",
            }}
          >
            Manage pricing, support,
            maintenance & company details
          </p>
        </div>
      </div>

      {/* ================= ALERT ================= */}

      <Alert
        severity="warning"
        icon={<ShieldAlert size={20} />}
        style={{
          marginBottom: "20px",
          borderRadius: "12px",
        }}
      >
        <b>Maintenance Mode:</b> If enabled,
        users will not be able to use the
        app normally.
      </Alert>

      {/* ================= MAIN CARD ================= */}

      <div
        style={{
          background: "#fff",
          borderRadius: "20px",
          padding: "30px",
          boxShadow:
            "0 10px 30px rgba(0,0,0,0.08)",
        }}
      >
        {/* ================= TITLE ================= */}

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            marginBottom: "25px",
          }}
        >
          <Building2
            size={22}
            color="#111827"
          />

          <h2
            style={{
              margin: 0,
              color: "#111827",
              fontWeight: "600",
            }}
          >
            Company Information
          </h2>
        </div>

        {/* ================= GRID ================= */}

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit,minmax(280px,1fr))",
            gap: "20px",
          }}
        >
          <TextField
            {...inputStyle}
            fullWidth
            label="Company Name"
            name="companyName"
            value={form.companyName}
            onChange={handleChange}
          />

          <TextField
            {...inputStyle}
            fullWidth
            label="Support Email"
            name="supportEmail"
            value={form.supportEmail}
            onChange={handleChange}
          />

          <TextField
            {...inputStyle}
            fullWidth
            label="Support Phone"
            name="supportPhone"
            value={form.supportPhone}
            onChange={handleChange}
          />

          <TextField
            {...inputStyle}
            fullWidth
            type="number"
            label="Client Rate Per Minute"
            name="clientRatePerMinute"
            value={form.clientRatePerMinute}
            onChange={handleChange}
          />

          <TextField
            {...inputStyle}
            fullWidth
            type="number"
            label="Provider Rate Per Minute"
            name="providerRatePerMinute"
            value={form.providerRatePerMinute}
            onChange={handleChange}
          />

          <TextField
            {...inputStyle}
            fullWidth
            type="number"
            label="Minimum Wallet Balance"
            name="minimumWalletBalance"
            value={form.minimumWalletBalance}
            onChange={handleChange}
          />

          <TextField
            {...inputStyle}
            fullWidth
            type="number"
            label="GST Percentage"
            name="gstPercentage"
            value={form.gstPercentage}
            onChange={handleChange}
          />

          <TextField
            {...inputStyle}
            fullWidth
            type="number"
            label="Platform Fee"
            name="platformFee"
            value={form.platformFee}
            onChange={handleChange}
          />

          <TextField
            {...inputStyle}
            fullWidth
            label="App Version"
            name="appVersion"
            value={form.appVersion}
            onChange={handleChange}
          />

          <TextField
            {...inputStyle}
            fullWidth
            label="City"
            name="city"
            value={form.city}
            onChange={handleChange}
          />

          <TextField
            {...inputStyle}
            fullWidth
            label="State"
            name="state"
            value={form.state}
            onChange={handleChange}
          />

          <TextField
            {...inputStyle}
            fullWidth
            label="Country"
            name="country"
            value={form.country}
            onChange={handleChange}
          />
        </div>

        {/* ================= ADDRESS ================= */}

        <div style={{ marginTop: "24px" }}>
          <TextField
            {...inputStyle}
            fullWidth
            multiline
            rows={4}
            label="Company Address"
            name="companyAddress"
            value={form.companyAddress}
            onChange={handleChange}
          />
        </div>

        {/* ================= MAINTENANCE ================= */}

        <div
          style={{
            marginTop: "25px",
            padding: "18px",
            borderRadius: "14px",
            background:
              form.maintenanceMode
                ? "#fff7ed"
                : "#f9fafb",
            border:
              form.maintenanceMode
                ? "1px solid #fdba74"
                : "1px solid #e5e7eb",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent:
                "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  marginBottom: "5px",
                }}
              >
                <Wrench size={18} />

                <b>Maintenance Mode</b>
              </div>

              <p
                style={{
                  margin: 0,
                  color: "#6b7280",
                  fontSize: "14px",
                }}
              >
                Temporarily disable user
                access to app
              </p>
            </div>

            <FormControlLabel
              control={
                <Switch
                  checked={
                    form.maintenanceMode
                  }
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      maintenanceMode:
                        e.target.checked,
                    }))
                  }
                />
              }
              label=""
            />
          </div>
        </div>

        {/* ================= SAVE BUTTON ================= */}

        <div style={{ marginTop: "30px" }}>
          <Button
            variant="contained"
            onClick={saveSettings}
            disabled={loading}
            startIcon={
              <IndianRupee size={18} />
            }
            style={{
              background:
                "",
              padding: "13px 35px",
              borderRadius: "12px",
              fontWeight: "700",
              textTransform: "none",
              fontSize: "15px",
            }}
          >
            {loading ? (
              <CircularProgress
                size={24}
                color="inherit"
              />
            ) : (
              "Save Settings"
            )}
          </Button>
        </div>
      </div>

      {/* ================= SUCCESS DIALOG ================= */}

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
      >
        <DialogTitle>
          ✅ Success
        </DialogTitle>

        <DialogContent>
          <p>{message}</p>
        </DialogContent>

        <DialogActions>
          <Button
            variant="contained"
            onClick={() =>
              setOpen(false)
            }
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}