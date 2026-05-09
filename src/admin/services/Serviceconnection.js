import axios from "axios";
import { retrieveData, removeData } from "./LocalConnection";

/* ================= BASE URL ================= */
let APL_LINK = "http://localhost:5050/";
APL_LINK = "https://carefingernodejs.onrender.com/";


/* ================= ADMIN Link ================= */
let local_server_link_react = APL_LINK + "api/admin_link/";

/* ================= Provider Link ================= */
let local_server_link_react_provider= APL_LINK + "api/provider/";

/* ================= ADMIN APIS ================= */
const login_admin = local_server_link_react + "admin_login";
const get_all_users = local_server_link_react + "users";
const users_status = local_server_link_react + "user-status";
const all_bookings = local_server_link_react + "all-bookings";
const live_bookings = local_server_link_react + "live-bookings";
const completed_bookings = local_server_link_react + "completed-bookings";
const provider_payouts = local_server_link_react + "provider-payouts";
const pay_provider = local_server_link_react + "pay-provider";
const transactions = local_server_link_react + "transactions";
const dashboard_summary = local_server_link_react + "dashboard-summary";
const dashboard_analytics = local_server_link_react + "dashboard-analytics";
const get_company_settings = local_server_link_react + "get-company-settings";
const update_company_settings = local_server_link_react + "update-company-settings";
const create_plan = local_server_link_react + "create-plan";
const get_plans = local_server_link_react + "get-plans";
const update_plan = local_server_link_react + "update-plan";
const delete_plan = local_server_link_react + "delete-plan";


/* ================= Provider APIS ================= */
const get_providers = local_server_link_react_provider + "get_providers";
const provider_status = local_server_link_react_provider + "provider-status";
const verify_provider = local_server_link_react_provider + "verify";
const approved_providers = local_server_link_react_provider + "approved-providers";
const training = local_server_link_react_provider + "training";
const quiz = local_server_link_react_provider + "quiz";





/* ================= ADMIN APIS ================= */



// City APIs
const get_all_cities = local_server_link_react + "get_all_city";
const delete_city_endpoint = local_server_link_react + "delete_city";
const create_city_endpoint = local_server_link_react + "create_city";
const update_city_status_endpoint = local_server_link_react + "active_deactive_city";

// Driver APIs
const get_all_drivers = local_server_link_react + "get_all_drivers";
const get_driver_on_off = local_server_link_react + "get_all_driver_on_off_list";
const driver_approval_endpoint = local_server_link_react + "driver_approval_status";

// Withdraw APIs
const all_withdraw_requests_endpoint = local_server_link_react + "all_withdraw_requests";
const approve_withdraw_request_endpoint = local_server_link_react + "approve_withdraw_request";

// Payment APIs
const online_payment_list_endpoint = local_server_link_react + "online_payment_list";


// Complaint APIs
const get_complaints_list_endpoint = local_server_link_react + "get_complaints_list";
const get_complaint_detail_endpoint = local_server_link_react + "get_complaint_detail";
const update_complaint_endpoint = local_server_link_react + "update_complaint";

// Service APIs
const create_service_endpoint = local_server_link_react + "create_service";
const admin_get_services_endpoint = local_server_link_react + "admin_get_services";
const admin_update_status_service_endpoint = local_server_link_react + "admin_update_status_service";

// Report APIs
const driver_earning_report_endpoint = local_server_link_react + "driver_earning_report";


// Policy  APIs
//T&C 
const save_terms_condition = local_server_link_react + "save_terms_condition";
const get_user_terms = local_server_link_react + "get_user_terms";
const get_provider_terms = local_server_link_react + "get_provider_terms";

//PP 

const save_privacy_policy = local_server_link_react + "save_privacy_policy";
const get_user_privacy = local_server_link_react + "get_user_privacy";
const get_provider_privacy = local_server_link_react + "get_provider_privacy";

/* ================= HELPERS ================= */
const getFreshToken = () => retrieveData("care_admin_token");

/* ================= POST (FORM DATA) ================= */
const server_post_data = async (url_for, form_data = new FormData()) => {
  try {
    const auth_token = getFreshToken();
    return await axios.post(url_for, form_data, {
      headers: {
        Accept: "application/json",
        Authorization: auth_token ? `Bearer ${auth_token}` : "",
      },
    });
  } catch (error) {
    if (error?.response?.status === 401) {
      removeData();
      window.dispatchEvent(new Event("TOKEN_EXPIRED"));
    }
    throw error;
  }
};

/* ================= POST (JSON) ================= */
const server_post_json = async (url_for, data = {}) => {
  const auth_token = getFreshToken();
  const isLoginApi = url_for.includes("admin_login");

  if (!auth_token && !isLoginApi) {
    window.dispatchEvent(new Event("TOKEN_EXPIRED"));
    return Promise.reject("NO_TOKEN");
  }

  try {
    return await axios.post(url_for, data, {
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: auth_token ? `Bearer ${auth_token}` : "",
      },
    });
  } catch (error) {
    if (error?.response?.status === 401) {
      removeData();
      window.dispatchEvent(new Event("TOKEN_EXPIRED"));
    }
    throw error;
  }
};

/* ================= EXPORTS ================= */
export {
  APL_LINK,
  server_post_data,
  server_post_json,
  login_admin,
  get_all_users,
  users_status,
  get_providers,
  provider_status,
  verify_provider,
  approved_providers,
  training,
  quiz,
  all_bookings,
  live_bookings,
  completed_bookings,
  provider_payouts,
  pay_provider,
  transactions,
  dashboard_summary,
  dashboard_analytics,
  get_company_settings,
  update_company_settings,
  create_plan,
  get_plans,
  update_plan,
  delete_plan,
  get_all_cities,
  delete_city_endpoint,
  create_city_endpoint,
  update_city_status_endpoint,
  get_all_drivers,
  get_driver_on_off,
  driver_approval_endpoint,
  all_withdraw_requests_endpoint,
  approve_withdraw_request_endpoint,
  online_payment_list_endpoint,
  get_complaints_list_endpoint,
  get_complaint_detail_endpoint,
  update_complaint_endpoint,
  create_service_endpoint,
  admin_get_services_endpoint,
  admin_update_status_service_endpoint,
  driver_earning_report_endpoint,
 
  save_terms_condition,
  get_user_terms,
  save_privacy_policy,
  get_user_privacy,
  get_provider_terms
  ,
  get_provider_privacy
};
