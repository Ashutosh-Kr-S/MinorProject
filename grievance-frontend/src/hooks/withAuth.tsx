import React from "react";
import { useAuth } from "./useAuth";

interface WithAuthOptions {
  allowedRoles?: string[];
  redirectTo?: string;
  fallback?: React.ComponentType;
}

/**
 * Higher-Order Component for protected routes
 * Wraps components with authentication and role-based access control
 * @param WrappedComponent Component to protect
 * @param options Configuration options for protection
 */
export const withAuth = <P extends object>(
  WrappedComponent: React.ComponentType<P>,
  options: WithAuthOptions = {}
) => {
  const AuthenticatedComponent: React.FC<P> = (props) => {
    const { isAuthenticated, hasRole, loading } = useAuth();
    const { allowedRoles = [], fallback: Fallback } = options;

    if (loading) {
      return (
        <div className="flex justify-center items-center h-screen">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600 text-lg">Loading...</p>
          </div>
        </div>
      );
    }

    if (!isAuthenticated()) {
      if (Fallback) {
        return <Fallback />;
      }
      return (
        <div className="flex justify-center items-center h-screen">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">Authentication Required</h2>
            <p>Please login to access this page</p>
          </div>
        </div>
      );
    }

    if (
      allowedRoles.length > 0 &&
      !allowedRoles.some((role) => hasRole(role))
    ) {
      if (Fallback) {
        return <Fallback />;
      }
      return (
        <div className="flex justify-center items-center h-screen">
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-4">Access Denied</h2>
            <p>You don&#39;t have permission to access this page</p>
          </div>
        </div>
      );
    }

    return <WrappedComponent {...props} />;
  };

  AuthenticatedComponent.displayName = `withAuth(${
    WrappedComponent.displayName || WrappedComponent.name
  })`;

  return AuthenticatedComponent;
};

export default withAuth;
