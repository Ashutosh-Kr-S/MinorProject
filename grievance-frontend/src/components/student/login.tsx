"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import AdminLogin from "@/components/admin/login";
import { authService } from "@/services/auth.service";
import {
  Eye,
  EyeOff,
  User,
  Lock,
  GraduationCap,
  Shield,
  BookOpen,
} from "lucide-react";

export default function StudentLogin() {
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    rollNumber: "",
    password: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const { login, error, clearError } = useAuth();
  const router = useRouter();

  // If admin login is requested, render the admin component
  if (showAdminLogin) {
    return <AdminLogin onBackToStudent={() => setShowAdminLogin(false)} />;
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear any existing errors when user starts typing
    if (error) clearError();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Call the real API
      const loginResponse = await authService.studentLogin({
        rollNumber: formData.rollNumber,
        password: formData.password,
      });

      console.log("Student login response:", loginResponse);

      if (!loginResponse.success) {
        throw new Error(loginResponse.message || "Login failed");
      }

      // Type guard to ensure we have a successful response with token
      if (loginResponse.success && loginResponse.token) {
        // Use AuthProvider login function
        await login(loginResponse, "student");

        // Redirect to student dashboard
        router.push("/student/dashboard");
      } else {
        throw new Error("Invalid response from server");
      }
    } catch (error) {
      console.error("Student login failed:", error);
      // Error is automatically handled by AuthProvider
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50 flex items-center justify-center p-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-100 rounded-full opacity-20"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-orange-100 rounded-full opacity-20"></div>
        <div className="absolute top-20 left-20 w-32 h-32 bg-blue-200 rounded-full opacity-10"></div>
        <div className="absolute bottom-20 right-20 w-24 h-24 bg-orange-200 rounded-full opacity-10"></div>
      </div>

      {/* Main Container */}
      <div className="relative w-full max-w-5xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-6 items-center">
          {/* Left Side - Illustration/Info */}
          <div className="hidden lg:flex flex-col items-center justify-center text-center space-y-6">
            <div className="relative">
              <div className="w-48 h-48 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-2xl">
                <GraduationCap className="w-24 h-24 text-white" />
              </div>
              <div className="absolute -top-3 -right-3 w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center shadow-lg">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
              <div className="absolute -bottom-3 -left-3 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg">
                <Shield className="w-5 h-5 text-blue-600" />
              </div>
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl font-bold text-gray-800">
                Welcome to <span className="text-blue-600">Student Portal</span>
              </h1>
              <p className="text-base text-gray-600 max-w-sm">
                Access your grievance management system and stay connected with
                your academic journey.
              </p>
              <div className="flex items-center justify-center space-x-6 text-sm text-gray-500">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span>Secure Access</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                  <span>24/7 Support</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span>Quick Resolution</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Login Form */}
          <div className="w-full max-w-sm mx-auto">
            <div className="bg-white rounded-2xl shadow-2xl p-6 border border-gray-100">
              {/* Header */}
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl mb-3 shadow-lg">
                  <User className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-xl font-bold text-gray-800 mb-1">
                  Student Login
                </h2>
                <p className="text-sm text-gray-600">
                  Enter your credentials to access your account
                </p>
              </div>

              {/* Login Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Error Display */}
                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <svg
                          className="w-4 h-4 text-red-400"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </div>
                      <div className="ml-2">
                        <p className="text-xs font-medium text-red-800">
                          {error}
                        </p>
                      </div>
                      <div className="ml-auto pl-2">
                        <button
                          type="button"
                          onClick={clearError}
                          className="inline-flex text-red-400 hover:text-red-600"
                        >
                          <svg
                            className="w-3 h-3"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path
                              fillRule="evenodd"
                              d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Roll Number Field */}
                <div className="space-y-1">
                  <label
                    htmlFor="rollNumber"
                    className="text-xs font-medium text-gray-700 flex items-center space-x-1"
                  >
                    <User className="w-3 h-3 text-blue-600" />
                    <span>Roll Number</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      id="rollNumber"
                      name="rollNumber"
                      value={formData.rollNumber}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 pl-10 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white text-gray-900 font-medium placeholder-gray-400 hover:border-gray-400 text-sm"
                      placeholder="Enter your roll number"
                      required
                    />
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  </div>
                </div>

                {/* Password Field */}
                <div className="space-y-1">
                  <label
                    htmlFor="password"
                    className="text-xs font-medium text-gray-700 flex items-center space-x-1"
                  >
                    <Lock className="w-3 h-3 text-blue-600" />
                    <span>Password</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      id="password"
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 pl-10 pr-10 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 bg-white text-gray-900 font-medium placeholder-gray-400 hover:border-gray-400 text-sm"
                      placeholder="Enter your password"
                      required
                    />
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Remember Me & Forgot Password */}
                <div className="flex items-center justify-between">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      className="w-3 h-3 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                    />
                    <span className="text-xs text-gray-600">Remember me</span>
                  </label>
                  <a
                    href="#"
                    className="text-xs text-blue-600 hover:text-blue-800 font-medium transition-colors"
                  >
                    Forgot password?
                  </a>
                </div>

                {/* Login Button */}
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-2 px-4 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none text-sm"
                >
                  {isLoading ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Signing in...</span>
                    </div>
                  ) : (
                    "Sign In"
                  )}
                </button>

                {/* Admin Login Switch */}
                <div className="text-center pt-3 border-t border-gray-100">
                  <p className="text-xs text-gray-600 mb-2">
                    Are you an administrator?
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowAdminLogin(true)}
                    className="inline-flex items-center space-x-1 px-3 py-1.5 bg-gradient-to-r from-indigo-600 to-purple-700 hover:from-indigo-700 hover:to-purple-800 text-white text-xs font-medium rounded-md transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105"
                  >
                    <Shield className="w-3 h-3" />
                    <span>Admin Login</span>
                  </button>
                </div>

                {/* Help Section */}
                <div className="text-center pt-3 border-t border-gray-100 mt-3">
                  <p className="text-xs text-gray-600 mb-2">
                    Need help accessing your account?
                  </p>
                  <div className="flex justify-center space-x-3">
                    <a
                      href="#"
                      className="text-xs text-orange-600 hover:text-orange-800 font-medium transition-colors"
                    >
                      Contact Admin
                    </a>
                    <span className="text-gray-300">|</span>
                    <a
                      href="#"
                      className="text-xs text-orange-600 hover:text-orange-800 font-medium transition-colors"
                    >
                      User Guide
                    </a>
                  </div>
                </div>
              </form>
            </div>

            {/* Footer */}
            <div className="text-center mt-4">
              <p className="text-xs text-gray-500">
                Protected by institutional security protocols
              </p>
              <div className="flex items-center justify-center space-x-1 mt-1">
                <Shield className="w-3 h-3 text-green-500" />
                <span className="text-xs text-gray-400">Secure Connection</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
