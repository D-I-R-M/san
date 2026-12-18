import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { LocationProvider } from "./context/LocationContext";
import { ToastProvider } from "./context/ToastContext";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import ChatWidget from "./components/ChatWidget";

// Public Pages
import HomePage from "./pages/HomePage";
import AboutPage from "./pages/AboutPage";
import WhyDonatePage from "./pages/WhyDonatePage";
import ProcessPage from "./pages/ProcessPage";
import BloodGroupsPage from "./pages/BloodGroupsPage";
import EligibilityCheckerPage from "./pages/EligibilityCheckerPage";
import FindBloodPage from "./pages/FindBloodPage";
import FindDonorsPage from "./pages/FindDonorsPage";
import BloodBanksPage from "./pages/BloodBanksPage";
import HospitalsPage from "./pages/HospitalsPage";
import RequestBloodPage from "./pages/RequestBloodPage";
import EmergencyRequestPage from "./pages/EmergencyRequestPage";
import BecomeDonorPage from "./pages/BecomeDonorPage";
import RegisterUserPage from "./pages/RegisterUserPage";
import RegisterDonorPage from "./pages/RegisterDonorPage";
import LoginPage from "./pages/LoginPage";
import ContactPage from "./pages/ContactPage";
import FaqPage from "./pages/FaqPage";

// Donor Pages
import DonorDashboard from "./pages/donor/DonorDashboard";
import DonorProfile from "./pages/donor/DonorProfile";
import DonationHistory from "./pages/donor/DonationHistory";
import AvailableRequests from "./pages/donor/AvailableRequests";
import DonorNotifications from "./pages/donor/DonorNotifications";

// User / Patient Pages
import UserDashboard from "./pages/user/UserDashboard";
import MyRequests from "./pages/user/MyRequests";
import TrackRequest from "./pages/user/TrackRequest";
import UserNotifications from "./pages/user/UserNotifications";

// Blood Bank Pages
import BloodBankDashboard from "./pages/bloodbank/BloodBankDashboard";
import BloodInventory from "./pages/bloodbank/BloodInventory";
import ManageBankRequests from "./pages/bloodbank/ManageBankRequests";

// Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageUsers from "./pages/admin/ManageUsers";
import ManageDonors from "./pages/admin/ManageDonors";
import ManageBloodBanks from "./pages/admin/ManageBloodBanks";
import ManageAdminRequests from "./pages/admin/ManageAdminRequests";
import SystemReports from "./pages/admin/SystemReports";

export default function App() {
  return (
    <AuthProvider>
      <LocationProvider>
        <ToastProvider>
          <Router>
            <div className="app-container">
              <Navbar />
              <main className="main-content">
                <Routes>
                  {/* Public Pages */}
                  <Route path="/" element={<HomePage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/why-donate" element={<WhyDonatePage />} />
                  <Route path="/process" element={<ProcessPage />} />
                  <Route path="/blood-groups" element={<BloodGroupsPage />} />
                  <Route path="/eligibility-checker" element={<EligibilityCheckerPage />} />
                  <Route path="/find-blood" element={<FindBloodPage />} />
                  <Route path="/find-donors" element={<FindDonorsPage />} />
                  <Route path="/blood-banks" element={<BloodBanksPage />} />
                  <Route path="/hospitals" element={<HospitalsPage />} />
                  <Route path="/request-blood" element={<RequestBloodPage />} />
                  <Route path="/emergency-request" element={<EmergencyRequestPage />} />
                  <Route path="/become-donor" element={<BecomeDonorPage />} />
                  <Route path="/register" element={<RegisterUserPage />} />
                  <Route path="/register-donor" element={<RegisterDonorPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/faq" element={<FaqPage />} />

                  {/* Donor Portal (Protected) */}
                  <Route
                    path="/donor/dashboard"
                    element={
                      <ProtectedRoute allowedRoles={["donor", "admin"]}>
                        <DonorDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/donor/profile"
                    element={
                      <ProtectedRoute allowedRoles={["donor", "admin"]}>
                        <DonorProfile />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/donor/history"
                    element={
                      <ProtectedRoute allowedRoles={["donor", "admin"]}>
                        <DonationHistory />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/donor/requests"
                    element={
                      <ProtectedRoute allowedRoles={["donor", "admin"]}>
                        <AvailableRequests />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/donor/notifications"
                    element={
                      <ProtectedRoute allowedRoles={["donor", "admin"]}>
                        <DonorNotifications />
                      </ProtectedRoute>
                    }
                  />

                  {/* Patient / User Portal */}
                  <Route
                    path="/user/dashboard"
                    element={
                      <ProtectedRoute allowedRoles={["user", "donor", "bloodbank", "admin"]}>
                        <UserDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/user/my-requests"
                    element={
                      <ProtectedRoute allowedRoles={["user", "donor", "bloodbank", "admin"]}>
                        <MyRequests />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/user/track-request/:id" element={<TrackRequest />} />
                  <Route
                    path="/user/notifications"
                    element={
                      <ProtectedRoute allowedRoles={["user", "donor", "bloodbank", "admin"]}>
                        <UserNotifications />
                      </ProtectedRoute>
                    }
                  />

                  {/* Blood Bank Portal */}
                  <Route
                    path="/bloodbank/dashboard"
                    element={
                      <ProtectedRoute allowedRoles={["bloodbank", "admin"]}>
                        <BloodBankDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/bloodbank/inventory"
                    element={
                      <ProtectedRoute allowedRoles={["bloodbank", "admin"]}>
                        <BloodInventory />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/bloodbank/requests"
                    element={
                      <ProtectedRoute allowedRoles={["bloodbank", "admin"]}>
                        <ManageBankRequests />
                      </ProtectedRoute>
                    }
                  />

                  {/* Administrator Portal */}
                  <Route
                    path="/admin/dashboard"
                    element={
                      <ProtectedRoute allowedRoles={["admin"]}>
                        <AdminDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/users"
                    element={
                      <ProtectedRoute allowedRoles={["admin"]}>
                        <ManageUsers />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/donors"
                    element={
                      <ProtectedRoute allowedRoles={["admin"]}>
                        <ManageDonors />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/blood-banks"
                    element={
                      <ProtectedRoute allowedRoles={["admin"]}>
                        <ManageBloodBanks />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/requests"
                    element={
                      <ProtectedRoute allowedRoles={["admin"]}>
                        <ManageAdminRequests />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/reports"
                    element={
                      <ProtectedRoute allowedRoles={["admin"]}>
                        <SystemReports />
                      </ProtectedRoute>
                    }
                  />

                  {/* 404 Fallback */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
              <Footer />
              <ChatWidget />
            </div>
          </Router>
        </ToastProvider>
      </LocationProvider>
    </AuthProvider>
  );
}
