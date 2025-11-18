import { useContext } from "react";
import AuthContext from "@/context/AuthContext";
import type { AuthContextType } from "@/context/AuthContext";

/**
 * Custom hook to access authentication context
 * Provides access to user data, token, login/logout functions, role checking, etc.
 * @throws {Error} If used outside AuthProvider
 */
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
};

export default useAuth;
