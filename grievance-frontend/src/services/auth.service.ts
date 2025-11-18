// Authentication API service

const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;

if (!BASE_URL) {
  throw new Error(
    "NEXT_PUBLIC_BASE_URL is not defined in environment variables"
  );
}

export interface StudentLoginRequest {
  rollNumber: string;
  password: string;
}

export interface AdminLoginRequest {
  email: string;
  password: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  campusId: number | null;
}

export interface AdminLoginSuccessResponse {
  success: true;
  token: string;
  admin: AdminUser;
  message: string;
}

export interface LoginSuccessResponse {
  success: true;
  token: string;
  user?: any;
}

export interface LoginErrorResponse {
  success: false;
  message: string;
}

export type LoginResponse = LoginSuccessResponse | LoginErrorResponse;
export type AdminLoginResponse = AdminLoginSuccessResponse | LoginErrorResponse;

export const authService = {
  // Student login
  studentLogin: async (data: StudentLoginRequest): Promise<LoginResponse> => {
    try {
      const response = await fetch(`${BASE_URL}/users/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        return {
          success: false,
          message: result.message || `HTTP error! status: ${response.status}`,
        };
      }

      if (!result.token) {
        return {
          success: false,
          message: "No authentication token received from server",
        };
      }

      return {
        success: true,
        token: result.token,
        user: result.user,
      };
    } catch (error) {
      return {
        success: false,
        message:
          error instanceof Error ? error.message : "Network error occurred",
      };
    }
  },

  // Admin login
  adminLogin: async (data: AdminLoginRequest): Promise<AdminLoginResponse> => {
    try {
      const response = await fetch(
        `${BASE_URL}/admin/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        return {
          success: false,
          message: result.message || `HTTP error! status: ${response.status}`,
        };
      }

      if (!result.token) {
        return {
          success: false,
          message: "No authentication token received from server",
        };
      }

      return {
        success: true,
        token: result.token,
        admin: result.admin,
        message: result.message,
      };
    } catch (error) {
      return {
        success: false,
        message:
          error instanceof Error ? error.message : "Network error occurred",
      };
    }
  },
};
