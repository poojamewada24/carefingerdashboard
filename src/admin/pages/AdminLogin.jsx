import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import { EyeIcon, EyeSlashIcon } from "@heroicons/react/24/outline";
import {storeData} from "../services/LocalConnection"
import {  server_post_json, login_admin } from "../services/Serviceconnection";
import "../layout/Css/adminLogin.css"

export default function AdminLogin() {
  const AUTO_LOGIN = true;
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [shake, setShake] = useState(false);
  

  useEffect(() => {
    const savedEmail = Cookies.get("adminEmail");
    const savedRemember = Cookies.get("adminRememberMe") === "true";

    if (savedEmail) setEmail(savedEmail);
    if (savedRemember) setRememberMe(true);
  }, []);
  const showError = (msg) => {
    setErrorMsg(msg);
    setShake(true);
  
    setTimeout(() => {
      setErrorMsg("");
      setShake(false);
    }, 2000);
  };
  

  useEffect(() => {
    if (AUTO_LOGIN) {
      const demoEmail = "admin@test.com";
      const demoPassword = "123456";
  
      setEmail(demoEmail);
      setPassword(demoPassword);
  
      // Direct login simulate
      storeData("care_admin_token", "dummy_token");
      storeData("care_admin_id", "1");
      storeData("care_admin_email", demoEmail);
      storeData("care_admin_username", "Admin");
      storeData("care_admin_role", "admin");
  
      navigate("/admin/patient");
      return;
    }
  
    // Normal remember me logic
    const savedEmail = Cookies.get("adminEmail");
    const savedRemember = Cookies.get("adminRememberMe") === "true";
  
    if (savedEmail) setEmail(savedEmail);
    if (savedRemember) setRememberMe(true);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
  
    if (AUTO_LOGIN) {
      navigate("/admin/cities");
      return;
    }
  
    setLoading(true);
  
    try {
      const res = await server_post_json(login_admin, {
        email,
        password,
      });
  
      const data = res.data;
  
      if (!data.success) {
        showError(data.message || "Login failed");
        return;
      }
  
      storeData("care_admin_token", data.token);
      storeData("care_admin_id", data.admin.admin_id);
      storeData("care_admin_email", data.admin.email);
      storeData("care_admin_username", data.admin.username);
      storeData("care_admin_role", "admin");
  
      if (rememberMe) {
        Cookies.set("adminEmail", email, { expires: 30 });
        Cookies.set("adminRememberMe", "true", { expires: 30 });
      } else {
        Cookies.remove("adminEmail");
        Cookies.remove("adminRememberMe");
      }
  
      navigate("/admin/cities");
    } catch (err) {
      showError(
        err?.response?.data?.message || "Server error. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="login-page">
      <div className="login-card">
        {/* Logo + Title */}
        <div className="logo-container">
          <div className="logo-square">
          CARE FINGER
          </div>
          {/* formform */}
          <h2 className="signin-title">Sign In</h2>
          <p className="description">
            To Keep connected with us please login with your personal info.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
  {/* Error Message */}
  {errorMsg && (
    <span className={`login-error ${shake ? "shake" : ""}`}>
      {errorMsg}
    </span>
  )}

  {/* Email */}
  <div className="form-group">
    <label>Email</label>
    <input
      type="email"
      required
      value={email}
      onChange={(e) => {
        setEmail(e.target.value);
        setErrorMsg("");
        setShake(false);
      }}
      placeholder="Enter Email"
      className={shake ? "input-shake" : ""}
    />
  </div>

  {/* Password */}
  <div className="form-group">
    <label>Password</label>
    <div className="password-wrapper">
      <input
        type={showPassword ? "text" : "password"}
        required
        value={password}
        onChange={(e) => {
          setPassword(e.target.value);
          setErrorMsg("");
          setShake(false);
        }}
        placeholder="********"
        className={shake ? "input-shake" : ""}
      />
      <button
        type="button"
        onClick={() => setShowPassword(!showPassword)}
        className="password-toggle"
      >
        {showPassword ? (
          <EyeSlashIcon className="h-5 w-5" />
        ) : (
          <EyeIcon className="h-5 w-5" />
        )}
      </button>
    </div>
  </div>

  {/* Remember Me */}
  <div className="remember-row">
    <label className="remember-label">
      <input
        type="checkbox"
        checked={rememberMe}
        onChange={(e) => setRememberMe(e.target.checked)}
      />
      Remember Me
    </label>
  </div>

  {/* Submit */}
  <button
    type="submit"
    disabled={loading}
    className="submit-btn"
  >
    {loading ? "Signing in..." : "Sign In"}
  </button>
</form>

      </div>
    </div>
  );
}