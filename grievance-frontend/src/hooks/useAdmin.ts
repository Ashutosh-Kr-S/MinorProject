import { useAuth } from "./useAuth";
import type { AdminUser } from "@/context/AuthContext";

/**
 * Custom hook for admin-specific functionality
 * Provides direct access to admin data and properties
 * @throws {Error} If used by non-admin users
 */
export const useAdmin = () => {
  const auth = useAuth();

  if (!auth.isAdmin()) {
    throw new Error("useAdmin can only be used by authenticated admins");
  }

  const admin = auth.user as AdminUser;

  return {
    admin,
    adminId: admin.id,
    adminRoles: auth.getUserRoles(),
    campusId: admin.campusId,
    ...auth,
  };
};

export default useAdmin;
