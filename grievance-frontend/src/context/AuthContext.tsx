"use client";
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";

// ===================== TYPES DEFINITION =====================

export type LoginResponse = {
  success: boolean;
  token: string;
  user?: {
    rollNumber: string;
    name: string;
    email: string;
    [key: string]: any; //key bhi nhi hai
  };
  message?: string;
  admin?: {
    id: string;
    name: string;
    email: string;
    role: string | string[];
    campusId: number | null;
    [key: string]: any;
  };
};

export type UserType = "student" | "admin";

export type AdminRole =
  | "Super admin"
  | "Campus admin"
  | "Campus academic"
  | "Campus examination"
  | "Campus non-academic";

export type StudentUser = {
  type: "student";
  rollNumber: string;
  name: string;
  email: string;
  [key: string]: any;
};

export type AdminUser = {
  type: "admin";
  id: string;
  name: string;
  email: string;
  role: string | string[];
  roles: string[];
  campusId?: number;
  [key: string]: any;
};

export type User = StudentUser | AdminUser;

// ===================== HELPER FUNCTIONS =====================

// Function to decode JWT token
const decodeJWT = (token: string): any => {
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error("Error decoding JWT:", error);
    return null;
  }
};

// ===================== CONSTANTS =====================

export const USER_TYPES = {
  STUDENT: "student",
  ADMIN: "admin",
} as const;

export const ADMIN_ROLES = {
  SUPER_ADMIN: "Super admin",
  CAMPUS_ADMIN: "Campus admin",
  CAMPUS_ACADEMIC: "Campus academic",
  CAMPUS_EXAMINATION: "Campus examination",
  CAMPUS_NON_ACADEMIC: "Campus non-academic",
} as const;

// ===================== CONTEXT INTERFACE =====================

export interface AuthContextType {
  // User data
  user: User | null;
  token: string | null;
  userType: UserType | null;
  loading: boolean;
  error: string | null;

  // User info getters
  isAuthenticated: () => boolean;
  isStudent: () => boolean;
  isAdmin: () => boolean;
  getUserRole: () => string | null;
  getUserRoles: () => string[];
  hasRole: (role: string) => boolean;
  isSuperAdmin: () => boolean;

  // Actions
  login: (loginResponse: LoginResponse, userType: UserType) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

// ===================== CONTEXT CREATION =====================

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ===================== AUTH PROVIDER =====================

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [userType, setUserType] = useState<UserType | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize auth state from localStorage
  useEffect(() => {
    const initializeAuth = () => {
      try {
        if (typeof window !== "undefined") {
          const storedToken = localStorage.getItem("token");
          const storedUser = localStorage.getItem("user");
          const storedUserType = localStorage.getItem("userType");

          if (storedToken && storedUser && storedUserType) {
            const parsedUser = JSON.parse(storedUser) as User;

            setToken(storedToken);
            setUser(parsedUser);
            setUserType(storedUserType as UserType);
          }
        }
      } catch (error) {
        console.error("Error initializing auth:", error);
        // Clear corrupted data
        if (typeof window !== "undefined") {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          localStorage.removeItem("userType");
        }
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // Login function that handles both student and admin login
  const login = async (
    loginResponse: LoginResponse,
    userType: UserType
  ): Promise<void> => {
    try {
      setError(null);
      setToken(loginResponse.token);
      setUserType(userType);

      let transformedUser: User;

      if (userType === USER_TYPES.STUDENT && loginResponse.user) {
        // Transform student data
        transformedUser = {
          ...loginResponse.user, //why spread? when values are given manually
          type: USER_TYPES.STUDENT,
          rollNumber: loginResponse.user.rollNumber,
          name: loginResponse.user.name,
          email: loginResponse.user.email,
        } as StudentUser;
      } else if (userType === USER_TYPES.ADMIN) {
        // For admin login, we only have token, no user details in response
        // Extract admin details from JWT token
        if (loginResponse.admin) {
          // If admin details are provided in response
          const adminRoles = Array.isArray(loginResponse.admin.role)
            ? loginResponse.admin.role
            : [loginResponse.admin.role];

          transformedUser = {
            ...loginResponse.admin,
            type: USER_TYPES.ADMIN,
            id: loginResponse.admin.id,
            name: loginResponse.admin.name,
            email: loginResponse.admin.email,
            role: loginResponse.admin.role,
            roles: adminRoles,
            campusId: loginResponse.admin.campusId,
          } as AdminUser;
        } else {
          // If no admin details in response, extract from JWT token
          const decodedToken = decodeJWT(loginResponse.token);

          if (decodedToken) {
            transformedUser = {
              type: USER_TYPES.ADMIN,
              id: decodedToken.adminId || "admin",
              name: decodedToken.name || "Admin User",
              email: decodedToken.email || "",
              role: decodedToken.role || "admin",
              roles: Array.isArray(decodedToken.role)
                ? decodedToken.role
                : [decodedToken.role || "admin"],
            } as AdminUser;
          } else {
            // Fallback if token decoding fails
            transformedUser = {
              type: USER_TYPES.ADMIN,
              id: "admin",
              name: "Admin User",
              email: "",
              role: "admin",
              roles: ["admin"],
            } as AdminUser;
          }
        }
      } else {
        throw new Error("Invalid login response structure");
      }

      setUser(transformedUser);

      // Persist to localStorage
      if (typeof window !== "undefined") {
        localStorage.setItem("token", loginResponse.token);
        localStorage.setItem("user", JSON.stringify(transformedUser));
        localStorage.setItem("userType", userType);
      }

      console.log("Login successful:", { userType, user: transformedUser });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Login failed";
      console.error("Login error:", error);
      setError(errorMessage);
      throw error;
    }
  };

  // Logout function
  const logout = (): void => {
    setUser(null);
    setToken(null);
    setUserType(null);
    setError(null);

    if (typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      localStorage.removeItem("userType");
    }

    console.log("User logged out");
  };

  // Clear error function
  const clearError = (): void => {
    setError(null);
  };

  // Helper functions
  const isAuthenticated = (): boolean => {
    return !!(user && token);
  };

  const isStudent = (): boolean => {
    return userType === USER_TYPES.STUDENT;
  };

  const isAdmin = (): boolean => {
    return userType === USER_TYPES.ADMIN;
  };

  const getUserRole = (): string | null => {
    if (isAdmin() && user && "role" in user) {
      return Array.isArray(user.role) ? user.role[0] : user.role;
    }
    return userType;
  };

  const getUserRoles = (): string[] => {
    if (isAdmin() && user && "roles" in user && user.roles) {
      return user.roles;
    } else if (isAdmin() && user && "role" in user) {
      return Array.isArray(user.role) ? user.role : [user.role];
    }
    return userType ? [userType] : [];
  };

  const hasRole = (role: string): boolean => {
    const roles = getUserRoles();
    return roles.some(
      (
        userRole ///////////////////// STRICT CHECKING NHI HO RHI HAI
      ) =>
        userRole.toLowerCase().includes(role.toLowerCase()) ||
        role.toLowerCase().includes(userRole.toLowerCase())
    );
  };

  const isSuperAdmin = (): boolean => {
    return hasRole(ADMIN_ROLES.SUPER_ADMIN);
  };

  // Context value
  const contextValue: AuthContextType = {
    // User data
    user,
    token,
    userType,
    loading,
    error,

    // User info getters
    isAuthenticated,
    isStudent,
    isAdmin,
    getUserRole,
    getUserRoles,
    hasRole,
    isSuperAdmin,

    // Actions
    login,
    logout,
    clearError,
  };

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
};

// Export default
export default AuthContext;

// ===================== CUSTOM HOOK =====================

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
