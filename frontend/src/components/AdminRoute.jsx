import React from "react";
import { Navigate } from "react-router-dom";

export default function AdminRoute({ children }) {
  const userString = localStorage.getItem("user");
  const token = localStorage.getItem("token");

  if (!token || !userString) {
    return <Navigate to="/login" replace />;
  }

  try {
    const user = JSON.parse(userString);
    if (user.role === 'admin') {
      return children;
    } else {
      // Regular user trying to access admin route
      return <Navigate to="/dashboard" replace />;
    }
  } catch (error) {
    return <Navigate to="/login" replace />;
  }
}
