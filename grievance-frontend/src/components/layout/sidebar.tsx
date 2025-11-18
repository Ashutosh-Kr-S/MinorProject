"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

// Import all navigation items
import { NavItems } from "@/styles/studentNavitems";
import { SuperAdminNavItems } from "@/styles/superAdminNavitems";
import { AcademicNavItems } from "@/styles/AcademicAdminNavitems";
import { CampusNavItems } from "@/styles/CampusAdminNavitems";
import { ExamNavItems } from "@/styles/ExamAdminNavitems";
import { NonAcademicNavItems } from "@/styles/NonAcademicAdminNavitems";

export default function Sidebar() {
  const [isHovered, setIsHovered] = useState(false);
  const pathname = usePathname();
  const { user, isStudent, isAdmin, getUserRole, isSuperAdmin } = useAuth();

  // Get navigation items based on user type and role
  const getNavigationItems = () => {
    if (isStudent()) {
      return NavItems;
    }

    if (isAdmin()) {
      const userRole = getUserRole();

      if (isSuperAdmin()) {
        return SuperAdminNavItems;
      }

      switch (userRole) {
        case "Campus admin":
          return CampusNavItems;
        case "Campus academic":
          return AcademicNavItems;
        case "Campus examination":
          return ExamNavItems;
        case "Campus non-academic":
          return NonAcademicNavItems;
        default:
          return SuperAdminNavItems; // Fallback to super admin
      }
    }

    return NavItems; // Fallback to student nav items
  };

  const currentNavItems = getNavigationItems();

  // Check if current path matches navigation item
  const isActiveItem = (href: string) => {
    // Handle different user types
    if (isStudent()) {
      if (href === "/dashboard") {
        return pathname === "/student/dashboard";
      }
      if (href === "/lodge") {
        return pathname === "/student/lodge";
      }
      if (href === "/history") {
        return pathname === "/student/history";
      }
      return pathname === href;
    }

    if (isAdmin()) {
      // For admin routes, check exact match
      return pathname === href;
    }

    return false;
  };

  // Convert paths for students only (admins use exact paths)
  const getNavigationPath = (href: string) => {
    if (isStudent()) {
      if (href === "/dashboard") return "/student/dashboard";
      if (href === "/lodge") return "/student/lodge";
      if (href === "/history") return "/student/history";
      if (href === "/logout") return "/logout";
    }

    // For admins and other cases, return the href as is
    return href;
  };

  return (
    <div
      className={`fixed left-0 top-16 h-[calc(100vh-4rem)] bg-white border-r border-gray-200 shadow-lg transition-all duration-300 ease-in-out z-40 ${
        isHovered ? "w-64" : "w-16"
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Sidebar Content */}
      <div className="flex flex-col h-full">
        {/* Main Navigation */}
        <div className="flex-1 py-4">
          <nav className="space-y-1 px-2">
            {currentNavItems
              .filter((item) => item.position === "top")
              .map((item, index) => (
                <a
                  key={index}
                  href={getNavigationPath(item.href)}
                  className={`group flex items-center px-3 py-3 text-sm font-medium rounded-lg transition-all duration-200 relative ${
                    isActiveItem(item.href)
                      ? "bg-blue-50 text-blue-700 border-r-2 border-blue-600"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                >
                  {/* Icon */}
                  <div className="flex-shrink-0">{item.icon}</div>

                  {/* Label with smooth reveal */}
                  <span
                    className={`ml-3 transition-all duration-300 ${
                      isHovered
                        ? "opacity-100 translate-x-0"
                        : "opacity-0 -translate-x-2 pointer-events-none"
                    }`}
                  >
                    {item.title}
                  </span>

                  {/* Tooltip for collapsed state */}
                  {!isHovered && (
                    <div className="absolute left-full top-1/2 transform -translate-y-1/2 ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50">
                      {item.title}
                    </div>
                  )}
                </a>
              ))}
          </nav>
        </div>

        {/* Expand Indicator */}
        <div className="px-4 pb-4">
          <div
            className={`flex items-center justify-center py-2 text-xs text-gray-400 transition-all duration-300 ${
              isHovered ? "opacity-0" : "opacity-100"
            }`}
          >
            <span className="text-center">Hover to expand</span>
          </div>
        </div>
      </div>

      {/* Gradient overlay for smooth expansion effect */}
      <div
        className={`absolute inset-y-0 right-0 w-1 bg-gradient-to-r from-transparent to-white transition-opacity duration-300 ${
          isHovered ? "opacity-0" : "opacity-100"
        }`}
      />
    </div>
  );
}
