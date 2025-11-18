/**
 * Navbar Component
 *
 * Integrated navigation bar that:
 * - Uses AuthContext for user authentication and data
 * - Fetches real notifications from the API
 * - Displays user profile information based on user type (student/admin)
 * - Handles logout functionality
 * - Shows loading states and error handling
 *
 * Replaces all dummy data with real data from login response
 */
"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Bell,
  User,
  ChevronDown,
  Settings,
  LogOut,
  MessageSquare,
  AlertCircle,
  CheckCircle,
  Clock,
  X,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import {
  getUserNotifications,
  markNotificationAsRead as markNotificationAsReadAPI,
  markAllNotificationsAsRead as markAllNotificationsAsReadAPI,
  type Notification,
} from "@/services/notification.service";

export default function Navbar() {
  const { user, isAuthenticated, isStudent, isAdmin, logout } = useAuth();
  const router = useRouter();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  // Fetch notifications when component mounts or when authenticated
  const fetchNotifications = useCallback(async () => {
    if (!isAuthenticated()) return;

    setNotificationsLoading(true);
    try {
      const response = await getUserNotifications();
      if (response.success) {
        setNotifications(response.data);
      }
    } catch (error) {
      console.error("Error fetching notifications:", error);
    } finally {
      setNotificationsLoading(false);
    }
  }, [isAuthenticated]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target as Node)
      ) {
        setShowNotifications(false);
      }
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setShowProfile(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch notifications on mount
  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const markAsRead = async (notificationId: string) => {
    // Optimistically update UI
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
    );

    // Update on server
    try {
      await markNotificationAsReadAPI(notificationId);
    } catch (error) {
      console.error("Error marking notification as read:", error);
      // Revert optimistic update on error
      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, read: false } : n))
      );
    }
  };

  const markAllAsRead = async () => {
    // Optimistically update UI
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));

    // Update on server
    try {
      await markAllNotificationsAsReadAPI();
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
      // Refresh notifications on error
      fetchNotifications();
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "success":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "warning":
        return <AlertCircle className="w-4 h-4 text-orange-500" />;
      case "error":
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <MessageSquare className="w-4 h-4 text-blue-500" />;
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  const getUserDisplayInfo = () => {
    if (!user) return null;

    if (isStudent()) {
      const studentUser = user as any; // Type assertion for student user
      return {
        name: studentUser.name || "Student",
        identifier: studentUser.rollNumber || studentUser.rollno || "N/A",
        email: studentUser.email || "",
        avatar: studentUser.avatar,
      };
    }

    if (isAdmin()) {
      const adminUser = user as any; // Type assertion for admin user
      return {
        name: adminUser.name || "Admin",
        identifier: Array.isArray(adminUser.role)
          ? adminUser.role.join(", ")
          : adminUser.role || adminUser.id || "Admin",
        email: adminUser.email || "",
        avatar: adminUser.avatar,
      };
    }

    return null;
  };

  const userInfo = getUserDisplayInfo();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  // Don't render anything if user is not authenticated
  if (!isAuthenticated() || !userInfo) {
    return null;
  }

  return (
    <nav className="bg-white shadow-lg border-b border-gray-200 sticky top-0 z-50">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Left Side - Logo and Title */}
          <div className="flex items-center space-x-4 flex-shrink-0">
            {/* College Logo */}
            <div className="flex-shrink-0">
              <Image
                src="/logo.png"
                width={50}
                height={50}
                alt="DSEU Logo"
                className="cursor-pointer"
              />
            </div>

            {/* Portal Title */}
            <div className="hidden sm:block">
              <h1 className="text-xl font-bold text-gray-800 whitespace-nowrap">
                Student <span className="text-blue-600">Support Portal</span>
              </h1>
              <p className="text-xs text-gray-500 -mt-1 whitespace-nowrap">
                Grievance Management System
              </p>
            </div>
          </div>

          {/* Center Spacer - Takes up available space */}
          <div className="flex-1 hidden lg:block"></div>

          {/* Right Side - Notifications and Profile */}
          <div className="flex items-center space-x-4 flex-shrink-0">
            {/* Notifications */}
            <div className="relative" ref={notificationRef}>
              <button
                onClick={() => {
                  // setShowNotifications(!showNotifications);
                  // setShowProfile(false);
                }}
                className="relative p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              >
                <Bell className="w-6 h-6" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center animate-pulse">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {/* Notifications Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-gray-200 py-2 transform transition-all duration-200 origin-top-right">
                  {/* Header */}
                  <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                    <h3 className="font-semibold text-gray-800">
                      Notifications
                    </h3>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllAsRead}
                        className="text-sm text-blue-600 hover:text-blue-800 font-medium"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  {/* Notifications List */}
                  <div className="max-h-96 overflow-y-auto">
                    {notificationsLoading ? (
                      <div className="px-4 py-8 text-center text-gray-500">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                        <p>Loading notifications...</p>
                      </div>
                    ) : notifications.length === 0 ? (
                      <div className="px-4 py-8 text-center text-gray-500">
                        <Bell className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                        <p>No notifications yet</p>
                      </div>
                    ) : (
                      notifications.map((notification) => (
                        <div
                          key={notification.id}
                          className={`px-4 py-3 hover:bg-gray-50 cursor-pointer border-l-4 ${
                            notification.read
                              ? "border-transparent"
                              : "border-blue-500 bg-blue-50/30"
                          }`}
                          onClick={() => markAsRead(notification.id)}
                        >
                          <div className="flex items-start space-x-3">
                            {getNotificationIcon(notification.type)}
                            <div className="flex-1 min-w-0">
                              <p
                                className={`text-sm font-medium ${
                                  notification.read
                                    ? "text-gray-600"
                                    : "text-gray-900"
                                }`}
                              >
                                {notification.title}
                              </p>
                              <p
                                className={`text-sm ${
                                  notification.read
                                    ? "text-gray-500"
                                    : "text-gray-700"
                                }`}
                              >
                                {notification.message}
                              </p>
                              <div className="flex items-center mt-1 text-xs text-gray-400">
                                <Clock className="w-3 h-3 mr-1" />
                                {notification.time}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Footer */}
                  <div className="px-4 py-2 border-t border-gray-100 flex justify-between items-center">
                    <button
                      onClick={fetchNotifications}
                      disabled={notificationsLoading}
                      className="text-sm text-gray-600 hover:text-gray-800 font-medium py-1 disabled:opacity-50"
                    >
                      {notificationsLoading ? "Refreshing..." : "Refresh"}
                    </button>
                    <button className="text-sm text-blue-600 hover:text-blue-800 font-medium py-1">
                      View All Notifications
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => {
                  setShowProfile(!showProfile);
                  setShowNotifications(false);
                }}
                className="flex items-center space-x-3 p-1 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors duration-200"
              >
                {/* Profile Avatar */}
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                  {userInfo.avatar ? (
                    <img
                      src={userInfo.avatar}
                      alt={userInfo.name}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    getInitials(userInfo.name)
                  )}
                </div>

                {/* Profile Info */}
                <div className="hidden md:block text-left">
                  <p className="text-sm font-medium text-gray-800">
                    {userInfo.name}
                  </p>
                  <p className="text-xs text-gray-500">{userInfo.identifier}</p>
                </div>

                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    showProfile ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Profile Dropdown */}
              {showProfile && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-2xl border border-gray-200 py-2 transform transition-all duration-200 origin-top-right">
                  {/* Profile Header */}
                  <div className="px-4 py-3 border-b border-gray-100">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                        {userInfo.avatar ? (
                          <img
                            src={userInfo.avatar}
                            alt={userInfo.name}
                            className="w-full h-full rounded-full object-cover"
                          />
                        ) : (
                          getInitials(userInfo.name)
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-800">
                          {userInfo.name}
                        </p>
                        <p className="text-sm text-gray-600">
                          {userInfo.identifier}
                        </p>
                        <p className="text-xs text-gray-500">
                          {userInfo.email}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Menu Items */}
                  <div className="py-2">
                    <a
                      href="#"
                      className="flex items-center space-x-3 px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <User className="w-4 h-4" />
                      <span className="text-sm">My Profile</span>
                    </a>
                    <a
                      href="#"
                      className="flex items-center space-x-3 px-4 py-2 text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <Settings className="w-4 h-4" />
                      <span className="text-sm">Settings</span>
                    </a>
                  </div>

                  {/* Logout */}
                  <div className="border-t border-gray-100 pt-2">
                    <button
                      onClick={handleLogout}
                      className="flex items-center space-x-3 px-4 py-2 w-full text-left text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span className="text-sm">Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
