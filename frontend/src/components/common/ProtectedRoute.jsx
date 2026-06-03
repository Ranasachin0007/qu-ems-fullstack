import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

/**
 * ProtectedRoute component that checks for an authentication token
 * and optionally validates the user's role.
 */
const ProtectedRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem('token');
  const userString = localStorage.getItem('user');
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    try {
      const user = JSON.parse(userString);
      if (!user || !allowedRoles.includes(user.role)) {
        // Redirect to a generic unauthorized page, or back to their specific dashboard
        const dashboardRoute = user && user.role ? `/${user.role.toLowerCase()}/dashboard` : '/login';
        return <Navigate to={dashboardRoute} replace />;
      }
    } catch (e) {
      return <Navigate to="/login" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
