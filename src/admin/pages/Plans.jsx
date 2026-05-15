import { useEffect, useState } from "react";

// ================= MUI =================
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Switch,
  TextField,
  Chip,
  InputAdornment,
  Alert,
} from "@mui/material";

// ================= ICONS =================
import WorkspacePremiumIcon from "@mui/icons-material/WorkspacePremium";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import AccessTimeIcon from "@mui/icons-material/AccessTime";

// ================= SERVICES =================
import {
  create_plan,
  get_plans,
  update_plan,
  server_post_json,
  delete_plan,
} from "../services/Serviceconnection.js";

export default function Plans() {

  // =========================================
  // STATES
  // =========================================
  const [plans, setPlans] = useState([]);
  const [open, setOpen] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [editId, setEditId] = useState(null);

  const [form, setForm] = useState({
    planName: "",
    price: "",
    totalMinutes: "",
    validityDays: "",
    description: "",
    offerTag: "",
    isRecommended: false,
  });

  const [errors, setErrors] = useState({});

  // =========================================
  // GET PLANS
  // =========================================
  const fetchPlans = async () => {
    try {
      const response = await server_post_json(get_plans, {});
      console.log("PLANS:", response);

      if (response?.data?.success) {
        setPlans(response?.data?.data || []);
      }
    } catch (error) {
      console.log("PLAN ERROR:", error);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  // =========================================
  // HANDLE INPUT
  // =========================================
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));

    // Clear error when typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  // =========================================
  // VALIDATION
  // =========================================
  const validateForm = () => {
    const newErrors = {};

    if (!form.planName.trim()) newErrors.planName = "Plan name is required";
    if (!form.price || Number(form.price) <= 0) newErrors.price = "Price must be greater than 0";
    if (!form.totalMinutes || Number(form.totalMinutes) <= 0) newErrors.totalMinutes = "Total minutes must be greater than 0";
    if (!form.validityDays || Number(form.validityDays) <= 0) newErrors.validityDays = "Validity days must be greater than 0";
    if (!form.description.trim()) newErrors.description = "Description is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // =========================================
  // CREATE / UPDATE PLAN
  // =========================================
  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      const payload = {
        ...form,
        price: Number(form.price),
        totalMinutes: Number(form.totalMinutes),
        validityDays: Number(form.validityDays),
      };

      let response;

      if (editId) {
        response = await server_post_json(update_plan, {
          planId: editId,
          ...payload,
        });
      } else {
        response = await server_post_json(create_plan, payload);
      }

      if (response?.data?.success) {
        setMessage(editId ? "Plan updated successfully" : "Plan created successfully");
        setSuccessOpen(true);
        setOpen(false);
        resetForm();
        fetchPlans();
      }
    } catch (error) {
      console.log("PLAN SUBMIT ERROR:", error);
    }
  };

  // =========================================
  // RESET FORM
  // =========================================
  const resetForm = () => {
    setForm({
      planName: "",
      price: "",
      totalMinutes: "",
      validityDays: "",
      description: "",
      offerTag: "",
      isRecommended: false,
    });
    setErrors({});
    setEditId(null);
  };

  // =========================================
  // EDIT
  // =========================================
  const handleEdit = (plan) => {
    setEditId(plan._id);
    setForm({
      planName: plan.planName || "",
      price: plan.price || "",
      totalMinutes: plan.totalMinutes || "",
      validityDays: plan.validityDays || "",
      description: plan.description || "",
      offerTag: plan.offerTag || "",
      isRecommended: plan.isRecommended || false,
    });
    setErrors({});
    setOpen(true);
  };

  // =========================================
  // DELETE
  // =========================================
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this plan?")) return;

    try {
      const response = await server_post_json(delete_plan, { planId: id });
      if (response?.data?.success) {
        setMessage("Plan deleted successfully");
        setSuccessOpen(true);
        fetchPlans();
      }
    } catch (error) {
      console.log("DELETE ERROR:", error);
    }
  };

  // =========================================
  // STATUS TOGGLE
  // =========================================
  const toggleStatus = async (plan) => {
    try {
      const response = await server_post_json(update_plan, {
        planId: plan._id,
        status: plan.status === "active" ? "inactive" : "active",
      });

      if (response?.data?.success) {
        fetchPlans();
      }
    } catch (error) {
      console.log("STATUS ERROR:", error);
    }
  };

  // =========================================
  // UI
  // =========================================
  return (
    <div style={{ padding: "20px" }}>
      {/* HEADER */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <div>
          <h1 style={{ margin: "0",
            fontSize: "34px",
            fontWeight: "500",
           }}>Plans Management</h1>
          <p style={{ color: "#777", fontSize: "15px", fontWeight: "500", }}>Manage all subscription plans</p>
        </div>

        <Button
          variant="contained"
          onClick={() => {
            resetForm();
            setOpen(true);
          }}
        >
          + Create Plan
        </Button>
      </div>

      {/* PLANS GRID */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "20px" }}>
        {plans.map((plan) => (
          <div
            key={plan._id}
            style={{
              background: "#fff",
              borderRadius: "18px",
              padding: "20px",
              boxShadow: "0 10px 25px rgba(0,0,0,0.08)",
            }}
          >
            {plan.isRecommended && (
              <Chip
                icon={<WorkspacePremiumIcon />}
                label="Recommended"
                color="warning"
                style={{ marginBottom: "10px" }}
              />
            )}

            <h2 style={{ marginBottom: "8px" }}>{plan.planName}</h2>
            <h1 style={{ color: "#2563eb", margin: "10px 0" }}>₹{plan.price}</h1>

            <p>
              <AccessTimeIcon fontSize="small" /> {plan.totalMinutes} mins
            </p>
            <p>Validity: {plan.validityDays} days</p>

            {plan.offerTag && (
              <Chip label={plan.offerTag} color="success" size="small" style={{ marginTop: "8px" }} />
            )}

            <p style={{ color: "#666", marginTop: "15px" }}>{plan.description}</p>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "20px" }}>
              <div>
                <Switch
                  checked={plan.status === "active"}
                  onChange={() => toggleStatus(plan)}
                />
                <span style={{ textTransform: "capitalize" }}>{plan.status}</span>
              </div>

              <div style={{ display: "flex", gap: "10px" }}>
                <Button size="small" variant="outlined" startIcon={<EditIcon />} onClick={() => handleEdit(plan)}>
                  Edit
                </Button>
                <Button size="small" color="error" variant="outlined" startIcon={<DeleteIcon />} onClick={() => handleDelete(plan._id)}>
                  Delete
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ====================== CREATE / UPDATE DIALOG ====================== */}
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{editId ? "Update Plan" : "Create Plan"}</DialogTitle>

        <DialogContent dividers>
          <div style={{ display: "flex", flexDirection: "column", gap: "20px", marginTop: "10px" }}>

            <div>
              <label style={{ display: "block", marginBottom: "6px", fontWeight: 500, color: "#333" }}>
                Plan Name <span style={{ color: "red" }}>*</span>
              </label>
              <TextField
                name="planName"
                value={form.planName}
                onChange={handleChange}
                fullWidth
                error={!!errors.planName}
                helperText={errors.planName}
                placeholder="Enter plan name"
              />
            </div>

            <div>
              <label style={{ display: "block", marginBottom: "6px", fontWeight: 500, color: "#333" }}>
                Price (₹) <span style={{ color: "red" }}>*</span>
              </label>
              <TextField
                name="price"
                type="number"
                value={form.price}
                onChange={handleChange}
                fullWidth
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <CurrencyRupeeIcon />
                    </InputAdornment>
                  ),
                }}
                error={!!errors.price}
                helperText={errors.price}
                placeholder="Enter price"
              />
            </div>

            <div>
              <label style={{ display: "block", marginBottom: "6px", fontWeight: 500, color: "#333" }}>
                Total Minutes <span style={{ color: "red" }}>*</span>
              </label>
              <TextField
                name="totalMinutes"
                type="number"
                value={form.totalMinutes}
                onChange={handleChange}
                fullWidth
                InputProps={{
                  endAdornment: <InputAdornment position="end">mins</InputAdornment>,
                }}
                error={!!errors.totalMinutes}
                helperText={errors.totalMinutes}
                placeholder="Enter total minutes"
              />
            </div>

            <div>
              <label style={{ display: "block", marginBottom: "6px", fontWeight: 500, color: "#333" }}>
                Validity Days <span style={{ color: "red" }}>*</span>
              </label>
              <TextField
                name="validityDays"
                type="number"
                value={form.validityDays}
                onChange={handleChange}
                fullWidth
                InputProps={{
                  endAdornment: <InputAdornment position="end">days</InputAdornment>,
                }}
                error={!!errors.validityDays}
                helperText={errors.validityDays}
                placeholder="Enter validity in days"
              />
            </div>

            <div>
              <label style={{ display: "block", marginBottom: "6px", fontWeight: 500, color: "#333" }}>
                Offer Tag (Optional)
              </label>
              <TextField
                name="offerTag"
                value={form.offerTag}
                onChange={handleChange}
                fullWidth
                placeholder="e.g. Best Value, Limited Time"
              />
            </div>

            <div>
              <label style={{ display: "block", marginBottom: "6px", fontWeight: 500, color: "#333" }}>
                Description <span style={{ color: "red" }}>*</span>
              </label>
              <TextField
                name="description"
                value={form.description}
                onChange={handleChange}
                multiline
                rows={4}
                fullWidth
                error={!!errors.description}
                helperText={errors.description}
                placeholder="Describe the plan benefits..."
              />
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "10px" }}>
              <Switch
                checked={form.isRecommended}
                onChange={(e) => setForm((prev) => ({ ...prev, isRecommended: e.target.checked }))}
              />
              <span style={{ fontWeight: 500 }}>Mark as Recommended Plan</span>
            </div>
          </div>
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit}>
            {editId ? "Update" : "Create"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* SUCCESS DIALOG */}
      <Dialog open={successOpen} onClose={() => setSuccessOpen(false)}>
        <DialogTitle>Success</DialogTitle>
        <DialogContent>
          <Alert severity="success">{message}</Alert>
        </DialogContent>
        <DialogActions>
          <Button variant="contained" onClick={() => setSuccessOpen(false)}>
            OK
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}