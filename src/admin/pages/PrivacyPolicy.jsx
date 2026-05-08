// TermsCondition.jsx
import React, { useEffect, useState } from "react";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";

import {
  server_post_json,
  save_privacy_policy,
  get_user_privacy,
  get_provider_privacy,
} from "../services/Serviceconnection";

import "../layout/Css/TermsCondition.css";

export default function PrivacyPolicy() {
  const [activeTab, setActiveTab] = useState("user");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState({
    show: false,
    type: "success", // "success" | "error"
    message: "",
  });

  const showModal = (type, message) => {
    setModal({ show: true, type, message });
    setTimeout(() => setModal({ show: false, type: "", message: "" }), 2800);
  };

  /* ================= FETCH TERMS ================= */
  const fetchTerms = async (type) => {
    try {
      setLoading(true);
      const endpoint = type === "user" ? get_user_privacy : get_provider_privacy;
      const res = await server_post_json(endpoint, {});

      if (res?.data?.success) {
        setContent(res.data.data.content || "");
      } else {
        setContent("");
      }
    } catch (err) {
      console.log("Error fetching terms:", err);
      setContent("");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTerms(activeTab);
  }, [activeTab]);

  /* ================= SAVE TERMS ================= */
  const handleSave = async () => {
    if (!content.trim()) {
      showModal("error", "Content cannot be empty");
      return;
    }

    try {
      setLoading(true);
      const res = await server_post_json(save_privacy_policy, {
        type: activeTab,
        content,
      });

      if (res?.data?.success) {
        showModal("success", "Terms & Conditions saved successfully!");
      } else {
        showModal("error", "Failed to save terms");
      }
    } catch (err) {
      console.error(err);
      showModal("error", "Something went wrong while saving");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="terms-page">
      <div className="terms-card">
        <h1 className="page-title">Privacy And Policy  Management</h1>

        {/* Tabs */}
        <div className="tabs">
          <button
            className={`tab ${activeTab === "user" ? "active" : ""}`}
            onClick={() => setActiveTab("user")}
            disabled={loading}
          >
            Patient Privacy Policy
          </button>
          <button
            className={`tab ${activeTab === "provider" ? "active" : ""}`}
            onClick={() => setActiveTab("provider")}
            disabled={loading}
          >
            Provider Privacy Policy
          </button>
        </div>

        <div className="editor-wrapper">
          {loading ? (
            <div className="loading-overlay">
              <div className="spinner"></div>
              <p>{activeTab === "user" ? "Loading user terms..." : "Loading provider terms..."}</p>
            </div>
          ) : (
            <CKEditor
              editor={ClassicEditor}
              data={content}
              config={{
                toolbar: [
                  "heading", "|",
                  "bold", "italic", "link", "bulletedList", "numberedList", "|",
                  "outdent", "indent", "|",
                  "undo", "redo"
                ],
              }}
              onChange={(event, editor) => {
                const data = editor.getData();
                setContent(data);
              }}
            />
          )}
        </div>

        <div className="action-bar">
          <button
            className="save-button"
            onClick={handleSave}
            disabled={loading || !content.trim()}
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      {/* Modal */}
      {modal.show && (
        <div className="modal-overlay">
          <div className={`modal ${modal.type}`}>
            <div className="modal-icon">
              {modal.type === "success" ? "✓" : "✕"}
            </div>
            <p className="modal-message">{modal.message}</p>
          </div>
        </div>
      )}
    </div>
  );
}