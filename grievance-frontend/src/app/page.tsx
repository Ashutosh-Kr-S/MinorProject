"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import StudentLogin from "@/components/student/login";

export default function Home() {
  const router = useRouter();
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    const checkAuth = () => {
      if (typeof window !== "undefined") {
        const userData = localStorage.getItem("user");
        const token = localStorage.getItem("token");

        if (userData && token) {
          try {
            const user = JSON.parse(userData);
            // Redirect authenticated users to their dashboard
            if (user.role === "student" || user.userType === "student") {
              router.push("/student/dashboard");
              return;
            }
            // Add other role redirections if needed
            // if (user.role === 'admin') router.push('/admin/dashboard');
          } catch (error) {
            console.error("Error parsing user data:", error);
            // Clear invalid data
            localStorage.removeItem("user");
            localStorage.removeItem("token");
          }
        }
      }
      setIsCheckingAuth(false);
    };

    checkAuth();
  }, [router]);

  // Show loading while checking authentication
  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  // Show login page by default
  return <StudentLogin />;
}
