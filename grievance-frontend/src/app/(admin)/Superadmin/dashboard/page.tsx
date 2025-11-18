"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import GrievanceService from "@/services/grievance.service";
import { SuperAdminGrievance } from "@/types/grievance";
import {
  Shield,
  Users,
  Clock,
  CheckCircle,
  AlertTriangle,
  XCircle,
  TrendingUp,
  Calendar,
  FileText,
  Award,
  BarChart3,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Eye,
  Filter,
  Download,
  Bell,
  Star,
  Target,
  Zap,
  Heart,
  Sparkles,
  Briefcase,
  MessageSquare,
  PieChart,
  ChevronRight,
  Play,
  Settings,
  Database,
  Server,
  Globe,
  UserCheck,
  Building,
  Layers,
} from "lucide-react";

interface StatCard {
  title: string;
  value: string;
  change: string;
  changeType: "positive" | "negative" | "neutral";
  icon: React.ReactNode;
  color: string;
}

interface RecentGrievance {
  id: string;
  title: string;
  student: string;
  status: "NEW" | "PENDING" | "RESOLVED" | "REJECTED";
  timeAgo: string;
  department: string;
  campus: string;
}

interface QuickMetric {
  label: string;
  value: number;
  max: number;
  color: string;
}

interface ActivityFeed {
  id: string;
  type: "resolved" | "new" | "escalated" | "comment" | "system" | "admin";
  title: string;
  description: string;
  time: string;
  user: string;
}

interface CampusStat {
  name: string;
  pending: number;
  resolved: number;
  total: number;
  percentage: number;
  color: string;
  admins: number;
}

interface SystemHealth {
  component: string;
  status: "healthy" | "warning" | "error";
  uptime: string;
  load: number;
}

export default function SuperAdminDashboard() {
  const { user, isAdmin, token } = useAuth();
  const [selectedPeriod, setSelectedPeriod] = useState("7d");
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isVisible, setIsVisible] = useState(false);
  const [grievances, setGrievances] = useState<SuperAdminGrievance[]>([]);
  const [grievancesLoading, setGrievancesLoading] = useState(true);
  const [grievancesError, setGrievancesError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    setIsVisible(true);
    return () => clearInterval(timer);
  }, []);

  // Fetch grievances data from API
  useEffect(() => {
    const fetchGrievances = async () => {
      if (!token) {
        setGrievancesError("Authentication token not found");
        setGrievancesLoading(false);
        return;
      }

      try {
        setGrievancesLoading(true);
        setGrievancesError(null);
        const data = await GrievanceService.getAllGrievances(token);
        setGrievances(data);
      } catch (error) {
        console.error("Error fetching grievances:", error);
        setGrievancesError(
          error instanceof Error ? error.message : "Failed to fetch grievances"
        );
      } finally {
        setGrievancesLoading(false);
      }
    };

    fetchGrievances();
  }, [token]);

  // Function to refresh only the recent grievances
  const refreshGrievances = async () => {
    if (!token) {
      setGrievancesError("Authentication token not found");
      return;
    }

    try {
      setGrievancesLoading(true);
      setGrievancesError(null);
      const data = await GrievanceService.getAllGrievances(token);
      setGrievances(data);
    } catch (error) {
      console.error("Error fetching grievances:", error);
      setGrievancesError(
        error instanceof Error ? error.message : "Failed to fetch grievances"
      );
    } finally {
      setGrievancesLoading(false);
    }
  };

  const statCards: StatCard[] = [
    {
      title: "System-wide Grievances",
      value: "8,452",
      change: "+18.7%",
      changeType: "positive",
      icon: <FileText className="w-6 h-6" />,
      color: "blue",
    },
    {
      title: "Active Campuses",
      value: "20",
      change: "+2",
      changeType: "positive",
      icon: <Building className="w-6 h-6" />,
      color: "green",
    },
    {
      title: "Total Administrators",
      value: "89",
      change: "+5.2%",
      changeType: "positive",
      icon: <UserCheck className="w-6 h-6" />,
      color: "purple",
    },
    {
      title: "System Uptime",
      value: "99.97%",
      change: "+0.02%",
      changeType: "positive",
      icon: <Server className="w-6 h-6" />,
      color: "orange",
    },
  ];

  const quickMetrics: QuickMetric[] = [
    { label: "Platform Health", value: 98, max: 100, color: "green" },
    { label: "Admin Activity", value: 85, max: 100, color: "blue" },
    { label: "Resolution Rate", value: 94, max: 100, color: "purple" },
    { label: "User Satisfaction", value: 92, max: 100, color: "orange" },
  ];

  const activityFeed: ActivityFeed[] = [
    {
      id: "1",
      type: "system",
      title: "System Update",
      description: "Platform updated to version 2.4.1 with enhanced security",
      time: "2 min ago",
      user: "System",
    },
    {
      id: "2",
      type: "admin",
      title: "New Admin Added",
      description: "Campus Admin assigned to G.B Pant DSEU Okhla-I",
      time: "8 min ago",
      user: "Super Admin",
    },
    {
      id: "3",
      type: "escalated",
      title: "Critical Grievance",
      description:
        "High-priority academic issue escalated from Shakarpur Campus",
      time: "15 min ago",
      user: "Campus Admin",
    },
    {
      id: "4",
      type: "resolved",
      title: "Mass Resolution",
      description: "15 grievances batch-resolved across 3 campuses",
      time: "25 min ago",
      user: "System",
    },
    {
      id: "5",
      type: "new",
      title: "Student Registration",
      description: "500+ new student registrations processed today",
      time: "45 min ago",
      user: "Admission Office",
    },
    {
      id: "6",
      type: "comment",
      title: "Admin Response",
      description: "Academic Admin responded to 12 pending grievances",
      time: "1 hour ago",
      user: "Academic Admin",
    },
  ];

  // Transform API data to match RecentGrievance interface
  const recentGrievances: RecentGrievance[] = grievances
    .slice(0, 6)
    .map((grievance) => ({
      id: grievance.grievanceid,
      title: grievance.subject,
      student: grievance.studentname || `Student ${grievance.rollno}`,
      status: getStatusMapping(grievance.adminstatus),
      timeAgo: getTimeAgo(grievance.createdat),
      department: getIssueDepartment(grievance.issuecode),
      campus: grievance.campusname || "DSEU Campus",
    }));

  // Helper functions for data transformation

  // 'NEW' | 'PENDING' | 'REDIRECTED' | 'RESOLVED' | 'REJECTED'

  function getStatusMapping(
    status: string
  ): "NEW" | "PENDING" | "RESOLVED" | "REJECTED" {
    switch (status) {
      case "NEW":
        return "NEW";
      case "RESOLVED":
        return "RESOLVED";
      case "REJECTED":
        return "REJECTED";
      default:
        return "PENDING";
    }
  }

  function getTimeAgo(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60)
    );

    if (diffInMinutes < 60) {
      return `${diffInMinutes} min ago`;
    } else if (diffInMinutes < 1440) {
      return `${Math.floor(diffInMinutes / 60)} hour${
        Math.floor(diffInMinutes / 60) > 1 ? "s" : ""
      } ago`;
    } else {
      return `${Math.floor(diffInMinutes / 1440)} day${
        Math.floor(diffInMinutes / 1440) > 1 ? "s" : ""
      } ago`;
    }
  }

  function getIssueDepartment(issueCode: number): string {
    // Map issue codes to departments - you can customize this based on your issue codes
    const departmentMap: { [key: number]: string } = {
      1001: "Academic Affairs",
      1002: "Student Services",
      1003: "IT Services",
      1004: "Finance Department",
      1005: "Library Services",
      // Add more mappings as needed
    };
    return departmentMap[issueCode] || "General";
  }

  const campusStats: CampusStat[] = [
    {
      name: "G.B Pant DSEU Okhla-I",
      pending: 45,
      resolved: 287,
      total: 332,
      percentage: 86.4,
      color: "blue",
      admins: 12,
    },
    {
      name: "G.B Pant DSEU Okhla-II",
      pending: 32,
      resolved: 198,
      total: 230,
      percentage: 86.1,
      color: "green",
      admins: 8,
    },
    {
      name: "DSEU Shakarpur Campus-I",
      pending: 28,
      resolved: 156,
      total: 184,
      percentage: 84.8,
      color: "purple",
      admins: 7,
    },
    {
      name: "DSEU Shakarpur Campus-II",
      pending: 18,
      resolved: 124,
      total: 142,
      percentage: 87.3,
      color: "orange",
      admins: 6,
    },
  ];

  const systemHealth: SystemHealth[] = [
    { component: "Database", status: "healthy", uptime: "99.98%", load: 45 },
    { component: "API Gateway", status: "healthy", uptime: "99.95%", load: 62 },
    {
      component: "File Storage",
      status: "warning",
      uptime: "99.87%",
      load: 78,
    },
    {
      component: "Email Service",
      status: "healthy",
      uptime: "99.99%",
      load: 34,
    },
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "resolved":
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case "new":
        return <FileText className="w-4 h-4 text-blue-600" />;
      case "escalated":
        return <AlertTriangle className="w-4 h-4 text-orange-600" />;
      case "comment":
        return <MessageSquare className="w-4 h-4 text-purple-600" />;
      case "system":
        return <Settings className="w-4 h-4 text-indigo-600" />;
      case "admin":
        return <UserCheck className="w-4 h-4 text-cyan-600" />;
      default:
        return <Activity className="w-4 h-4 text-gray-600" />;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case "resolved":
        return "bg-green-100 border-green-200";
      case "new":
        return "bg-blue-100 border-blue-200";
      case "escalated":
        return "bg-orange-100 border-orange-200";
      case "comment":
        return "bg-purple-100 border-purple-200";
      case "system":
        return "bg-indigo-100 border-indigo-200";
      case "admin":
        return "bg-cyan-100 border-cyan-200";
      default:
        return "bg-gray-100 border-gray-200";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-orange-100 text-orange-800 border-orange-200";
      case "in-review":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "resolved":
        return "bg-green-100 text-green-800 border-green-200";
      case "rejected":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getSystemHealthColor = (status: string) => {
    switch (status) {
      case "healthy":
        return "text-green-600 bg-green-100";
      case "warning":
        return "text-orange-600 bg-orange-100";
      case "error":
        return "text-red-600 bg-red-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 opacity-30">
        <div
          className="w-full h-full"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23e0e7ff' fill-opacity='0.3'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        ></div>
      </div>

      <div className="relative z-10 p-8">
        {/* Header Section */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/20 p-8 mb-8">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-6 lg:space-y-0">
            <div className="flex items-center space-x-6">
              <div className="relative">
                <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-3xl flex items-center justify-center shadow-2xl transform rotate-3 hover:rotate-6 transition-all duration-300">
                  <Shield className="w-10 h-10 text-white" />
                </div>
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full border-4 border-white flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                </div>
              </div>

              <div>
                <h1 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-gray-900 via-indigo-900 to-purple-900 bg-clip-text text-transparent">
                  Super Admin Dashboard
                </h1>
                <p className="text-xl text-gray-600 mt-2">
                  Welcome back,{" "}
                  <span className="font-semibold text-indigo-600">
                    {user?.name || "Super Admin"}
                  </span>
                  !
                  <span className="ml-2 text-sm text-indigo-600 font-medium bg-indigo-50 px-3 py-1 rounded-full">
                    {currentTime.toLocaleDateString()} •{" "}
                    {currentTime.toLocaleTimeString()}
                  </span>
                </p>
                <div className="flex items-center space-x-4 mt-2">
                  <div className="flex items-center space-x-2 text-sm text-green-600 bg-green-50 px-3 py-1 rounded-full">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span>All Systems Operational</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                    <Activity className="w-3 h-3" />
                    <span>Global Monitoring Active</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="relative">
                <select
                  value={selectedPeriod}
                  onChange={(e) => setSelectedPeriod(e.target.value)}
                  className="appearance-none px-6 py-3 bg-white/70 backdrop-blur-sm border border-gray-200/50 rounded-2xl text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent shadow-lg"
                >
                  <option value="7d">Last 7 days</option>
                  <option value="30d">Last 30 days</option>
                  <option value="90d">Last 90 days</option>
                </select>
                <ChevronRight className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 rotate-90 pointer-events-none" />
              </div>

              <button className="group inline-flex items-center px-6 py-3 bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-600 text-white rounded-2xl font-medium shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 hover:-translate-y-1">
                <Download className="w-4 h-4 mr-2 group-hover:animate-bounce" />
                System Report
              </button>

              <button className="relative p-3 bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 group">
                <Bell className="w-5 h-5 text-gray-600 group-hover:text-indigo-600" />
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
                  <span className="text-xs text-white font-bold">5</span>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Enhanced Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((stat, index) => (
            <div
              key={index}
              className={`group bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 p-8 transform transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:-translate-y-2 relative overflow-hidden ${
                isVisible ? "animate-fadeInUp" : "opacity-0"
              }`}
              style={{ animationDelay: `${index * 150}ms` }}
            >
              {/* Card Background Pattern */}
              <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-gray-50/50"></div>
              <div
                className={`absolute -top-10 -right-10 w-20 h-20 rounded-full opacity-10 ${
                  stat.color === "blue"
                    ? "bg-blue-500"
                    : stat.color === "orange"
                    ? "bg-orange-500"
                    : stat.color === "green"
                    ? "bg-green-500"
                    : "bg-purple-500"
                }`}
              ></div>

              <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                  <div
                    className={`p-4 rounded-2xl transition-all duration-300 group-hover:scale-110 group-hover:rotate-6 ${
                      stat.color === "blue"
                        ? "bg-gradient-to-br from-blue-100 to-blue-200 group-hover:from-blue-200 group-hover:to-blue-300"
                        : stat.color === "orange"
                        ? "bg-gradient-to-br from-orange-100 to-orange-200 group-hover:from-orange-200 group-hover:to-orange-300"
                        : stat.color === "green"
                        ? "bg-gradient-to-br from-green-100 to-green-200 group-hover:from-green-200 group-hover:to-green-300"
                        : "bg-gradient-to-br from-purple-100 to-purple-200 group-hover:from-purple-200 group-hover:to-purple-300"
                    }`}
                  >
                    <div
                      className={`transition-all duration-300 ${
                        stat.color === "blue"
                          ? "text-blue-600 group-hover:text-blue-700"
                          : stat.color === "orange"
                          ? "text-orange-600 group-hover:text-orange-700"
                          : stat.color === "green"
                          ? "text-green-600 group-hover:text-green-700"
                          : "text-purple-600 group-hover:text-purple-700"
                      }`}
                    >
                      {stat.icon}
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <div
                      className={`flex items-center space-x-1 text-sm font-medium px-3 py-1 rounded-full ${
                        stat.changeType === "positive"
                          ? "text-green-700 bg-green-100"
                          : stat.changeType === "negative"
                          ? "text-red-700 bg-red-100"
                          : "text-gray-700 bg-gray-100"
                      }`}
                    >
                      {stat.changeType === "positive" ? (
                        <ArrowUpRight className="w-3 h-3" />
                      ) : stat.changeType === "negative" ? (
                        <ArrowDownRight className="w-3 h-3" />
                      ) : null}
                      <span>{stat.change}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-gray-600 tracking-wide uppercase">
                    {stat.title}
                  </h3>
                  <p className="text-3xl font-bold text-gray-900 group-hover:scale-105 transition-all duration-300">
                    {stat.value}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* System Health Overview */}
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 p-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-900 flex items-center">
                <Server className="w-6 h-6 mr-3 text-indigo-600" />
                System Health
              </h3>
              <button className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                <Eye className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="space-y-4">
              {systemHealth.map((system, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-gray-50/50 rounded-2xl"
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-3 h-3 rounded-full ${
                        system.status === "healthy"
                          ? "bg-green-500"
                          : system.status === "warning"
                          ? "bg-orange-500"
                          : "bg-red-500"
                      }`}
                    ></div>
                    <span className="font-medium text-gray-900">
                      {system.component}
                    </span>
                  </div>
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <span>Uptime: {system.uptime}</span>
                    <div className="w-20 bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          system.load > 70
                            ? "bg-red-500"
                            : system.load > 50
                            ? "bg-orange-500"
                            : "bg-green-500"
                        }`}
                        style={{ width: `${system.load}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 p-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-900 flex items-center">
                <BarChart3 className="w-6 h-6 mr-3 text-indigo-600" />
                Performance Metrics
              </h3>
              <button className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                <Filter className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {quickMetrics.map((metric, index) => (
                <div key={index} className="text-center">
                  <div className="relative w-24 h-24 mx-auto mb-3">
                    <svg
                      className="w-24 h-24 transform -rotate-90"
                      viewBox="0 0 36 36"
                    >
                      <path
                        d="M18 2.0845
                           a 15.9155 15.9155 0 0 1 0 31.831
                           a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="#e5e7eb"
                        strokeWidth="2"
                      />
                      <path
                        d="M18 2.0845
                           a 15.9155 15.9155 0 0 1 0 31.831
                           a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke={
                          metric.color === "green"
                            ? "#10b981"
                            : metric.color === "blue"
                            ? "#3b82f6"
                            : metric.color === "purple"
                            ? "#8b5cf6"
                            : "#f59e0b"
                        }
                        strokeWidth="2"
                        strokeDasharray={`${metric.value}, 100`}
                        className="transition-all duration-1000"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-lg font-bold text-gray-900">
                        {metric.value}%
                      </span>
                    </div>
                  </div>
                  <h4 className="text-sm font-semibold text-gray-700">
                    {metric.label}
                  </h4>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Campus Performance & Activity Feed */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Campus Performance */}
          <div className="lg:col-span-2 bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 p-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-gray-900 flex items-center">
                <Building className="w-6 h-6 mr-3 text-indigo-600" />
                Campus Performance
              </h3>
              <button className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100 transition-colors">
                <Globe className="w-4 h-4" />
                <span className="text-sm font-medium">View All</span>
              </button>
            </div>

            <div className="space-y-4">
              {campusStats.map((campus, index) => (
                <div
                  key={index}
                  className="p-6 bg-gray-50/50 rounded-2xl hover:bg-gray-100/50 transition-colors"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-4 h-4 rounded-full ${
                          campus.color === "blue"
                            ? "bg-blue-500"
                            : campus.color === "green"
                            ? "bg-green-500"
                            : campus.color === "purple"
                            ? "bg-purple-500"
                            : "bg-orange-500"
                        }`}
                      ></div>
                      <h4 className="font-semibold text-gray-900">
                        {campus.name}
                      </h4>
                      <span className="text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded-full">
                        {campus.admins} admins
                      </span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-600">
                        Resolution Rate
                      </div>
                      <div className="text-lg font-bold text-gray-900">
                        {campus.percentage}%
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <span>Total: {campus.total}</span>
                    <span>Pending: {campus.pending}</span>
                    <span>Resolved: {campus.resolved}</span>
                  </div>

                  <div className="mt-3 w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        campus.color === "blue"
                          ? "bg-blue-500"
                          : campus.color === "green"
                          ? "bg-green-500"
                          : campus.color === "purple"
                          ? "bg-purple-500"
                          : "bg-orange-500"
                      }`}
                      style={{ width: `${campus.percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Activity Feed */}
          <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 p-6 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-gray-900 flex items-center">
                <Activity className="w-5 h-5 mr-2 text-indigo-600" />
                System Activity
              </h3>
              <button className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
                <Bell className="w-4 h-4 text-gray-400" />
              </button>
            </div>

            <div className="space-y-3 h-full overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
              {activityFeed.map((activity) => (
                <div
                  key={activity.id}
                  className={`p-3 rounded-xl border-l-4 ${getActivityColor(
                    activity.type
                  )} hover:shadow-md transition-all duration-200 bg-gray-50/30 hover:bg-gray-50/60`}
                >
                  <div className="flex items-start space-x-3">
                    <div className="flex-shrink-0 mt-1">
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-semibold text-gray-900">
                        {activity.title}
                      </h4>
                      <p className="text-sm text-gray-600 mt-1">
                        {activity.description}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs text-gray-500">
                          {activity.user}
                        </span>
                        <span className="text-xs text-gray-500">
                          {activity.time}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Grievances */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 p-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-gray-900 flex items-center">
              <FileText className="w-6 h-6 mr-3 text-indigo-600" />
              Recent Grievances
              {grievancesLoading && (
                <div className="ml-3 w-4 h-4 border-2 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
              )}
            </h3>
            <div className="flex items-center space-x-3">
              <button
                onClick={refreshGrievances}
                className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100 transition-colors"
              >
                <ArrowUpRight className="w-4 h-4" />
                <span className="text-sm font-medium">Refresh</span>
              </button>
            </div>
          </div>

          {grievancesError ? (
            <div className="text-center py-8">
              <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
              <h4 className="text-lg font-semibold text-gray-900 mb-2">
                Error Loading Grievances
              </h4>
              <p className="text-gray-600 mb-4">{grievancesError}</p>
              <button
                onClick={refreshGrievances}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Try Again
              </button>
            </div>
          ) : grievancesLoading ? (
            <div className="text-center py-12">
              <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Loading recent grievances...</p>
            </div>
          ) : recentGrievances.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h4 className="text-lg font-semibold text-gray-900 mb-2">
                No Grievances Found
              </h4>
              <p className="text-gray-600">
                There are no recent grievances to display.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-4 px-2 text-sm font-semibold text-gray-600 uppercase tracking-wider">
                      Grievance
                    </th>
                    <th className="text-left py-4 px-2 text-sm font-semibold text-gray-600 uppercase tracking-wider">
                      Student
                    </th>
                    <th className="text-left py-4 px-2 text-sm font-semibold text-gray-600 uppercase tracking-wider">
                      Campus
                    </th>
                    <th className="text-left py-4 px-2 text-sm font-semibold text-gray-600 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="text-left py-4 px-2 text-sm font-semibold text-gray-600 uppercase tracking-wider">
                      Time
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {recentGrievances.map((grievance) => (
                    <tr
                      key={grievance.id}
                      className="hover:bg-gray-50/50 transition-colors"
                    >
                      <td className="py-4 px-2">
                        <div>
                          <div className="text-sm font-semibold text-gray-900">
                            {grievance.title}
                          </div>
                          <div className="text-sm text-gray-500">
                            ID: {grievance.id}
                          </div>
                          <div className="text-xs text-gray-400">
                            {grievance.department}
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-2">
                        <div className="text-sm font-medium text-gray-900">
                          {grievance.student}
                        </div>
                      </td>
                      <td className="py-4 px-2">
                        <div className="text-sm text-gray-900">
                          {grievance.campus}
                        </div>
                      </td>
                      <td className="py-4 px-2">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                            grievance.status
                          )}`}
                        >
                          {grievance.status.replace("-", " ")}
                        </span>
                      </td>
                      <td className="py-4 px-2">
                        <div className="text-sm text-gray-500">
                          {grievance.timeAgo}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
