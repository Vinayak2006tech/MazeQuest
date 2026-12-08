import React from 'react';
import { Navigate } from 'react-router-dom';
import { getAuth } from '../utils/auth';

/**
 * AdminRoute
 * ----------
 * Guards the /admin portal.
 * - If there is no token -> redirect to /admin/login.
 * - If the logged-in role is "user" -> redirect to /dashboard so normal users can never open /admin.
 * - Only allows role === "admin".
 */
export default function AdminRoute({ children }) {
  const auth = getAuth();

  // No active token -> send to admin login
  if (!auth || !auth.token) {
    return <Navigate to="/admin/login" replace />;
  }

  // Normal users must never access the admin portal
  if (auth.role === 'user') {
    return <Navigate to="/dashboard" replace />;
  }

  // Any unexpected role -> send to admin login
  if (auth.role !== 'admin') {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}
