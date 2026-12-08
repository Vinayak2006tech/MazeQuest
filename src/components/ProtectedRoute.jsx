import React from 'react';
import { Navigate } from 'react-router-dom';
import { getAuth } from '../utils/auth';

/**
 * ProtectedRoute
 * --------------
 * Guards all normal-player routes (/dashboard, /lobby, /game, /leaderboard, /profile).
 * - If there is no token -> redirect to /login.
 * - If the logged-in role is "admin" -> redirect to /admin so admins stay in the admin portal.
 * - Only allows role === "user".
 */
export default function ProtectedRoute({ children }) {
  const auth = getAuth();

  // No active token -> send to normal user login
  if (!auth || !auth.token) {
    return <Navigate to="/login" replace />;
  }

  // Admin accounts must not access user pages by accident
  if (auth.role === 'admin') {
    return <Navigate to="/admin" replace />;
  }

  // Any unexpected role -> send to login
  if (auth.role !== 'user') {
    return <Navigate to="/login" replace />;
  }

  return children;
}
