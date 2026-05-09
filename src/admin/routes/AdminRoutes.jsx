import { Routes, Route, Navigate } from "react-router-dom";
import AdminLayout from "../layout/adminLayout.jsx";
import AdminLogin from "../pages/AdminLogin";
import CityList from "../pages/CityList";

import PatientList from "../pages/PatientList";
import ProviderOnboarding from "../pages/ProviderOnboarding";

import WithdrawRequests from "../pages/WithdrawRequests";
import ComplaintsList from "../pages/ComplaintsList";
import ComplaintDetail from "../pages/ComplaintDetail";
import ServiceList from "../pages/ServiceList";
import Transactions from "../pages/Transactions";
import TermsCondition from "../pages/TermsCondition";
import PrivacyPolicy from "../pages/PrivacyPolicy.jsx";
import AllBookings from "../pages/AllBookings.jsx";
import LiveServices from "../pages/LiveServices.jsx";
import CompletedBookings from "../pages/CompletedBookings.jsx";
import ProviderPayouts from "../pages/ProviderPayouts.jsx";
import AdminDashboard from "../pages/AdminDashboard.jsx";
import ApprovedProviders from "../pages/ApprovedProviders.jsx";
import CompanySetting from "../pages/CompanySetting.jsx";
import Plans from "../pages/Plans.jsx";
export default function AdminRoutes() {
  return (
    <Routes>
      {/* <Route path="/" element={<Navigate to="/admin/cities" replace />} /> */}
      <Route path="/" element={<AdminLogin/>} />
      <Route path="/admin" element={<AdminLayout />}>

        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="cities" element={<CityList />} />
        <Route path="patient" element={<PatientList />} />
        <Route path="provider-onboarding" element={<ProviderOnboarding />} />
        <Route path="bookings" element={<AllBookings />} />
        <Route path="live-bookings" element={<LiveServices />} />
        <Route path="completed-bookings" element={<CompletedBookings />} />
        <Route path="transactions" element={<Transactions />} />
        <Route path="provider-payouts" element={<ProviderPayouts />} />
        <Route path="approved-providers" element={<ApprovedProviders />} />
        <Route path="withdraw-requests" element={<WithdrawRequests />} />
        <Route path="Plans" element={<Plans />} />
        <Route path="withdraw-requests" element={<WithdrawRequests />} />
        <Route path="complaints" element={<ComplaintsList />} />
        <Route path="complaint/:rideNumber" element={<ComplaintDetail />} />
        <Route path="services" element={<ServiceList />} />
        <Route path="settings" element={<CompanySetting />} />

        <Route path="terms_condition" element={<TermsCondition />} />
        <Route path="privacy_policy" element={<PrivacyPolicy />} />
      </Route>
    </Routes>
  );
}
