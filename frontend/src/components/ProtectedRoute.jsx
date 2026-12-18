import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, allowedRoles = [] }) {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ minHeight: "60vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center" }}>
          <div className="btn btn-primary" style={{ pointerEvents: "none" }}>Loading...</div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user?.role)) {
    // If user has a role, send them to their own dashboard instead
    let target = "/user/dashboard";
    if (user?.role === "donor") target = "/donor/dashboard";
    if (user?.role === "bloodbank") target = "/bloodbank/dashboard";
    if (user?.role === "admin") target = "/admin/dashboard";
    return <Navigate to={target} replace />;
  }

  return children;
}
