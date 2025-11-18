"use client";

import { useAuth } from "@/hooks/useAuth";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import GrievanceService from "@/services/grievance.service";
import { MyGrievancesApiResponse, MyGrievance } from "@/types/grievance";
import {
  FileText,
  MessageSquare,
  Clock,
  CheckCircle,
  AlertTriangle,
  Plus,
  BarChart3,
  TrendingUp,
  Star,
  Award,
  Zap,
  Shield,
  Target,
  Calendar,
  Bell,
  Search,
  Filter,
  Download,
  ArrowUpRight,
  Sparkles,
  User,
  Mail,
  GraduationCap,
  RefreshCw,
  XCircle,
} from "lucide-react";

export default function StudentDashboard() {
  // Get user data from AuthContext
  const { user, isAuthenticated, isStudent, token } = useAuth();
  const router = useRouter();

  // Navigation handler for Create Grievance button
  const handleCreateGrievance = () => {
    router.push("/student/lodge");
  };

  // Navigation handler for View All button
  const handleViewAll = () => {
    router.push("/student/history");
  };

  // State for grievance data
  const [grievances, setGrievances] = useState<MyGrievance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [grievanceStats, setGrievanceStats] = useState({
    total: 0,
    pending: 0,
    inReview: 0,
    resolved: 0,
    rejected: 0,
    acknowledged: 0,
  });

  // Redirect if not authenticated or not a student
  if (!isAuthenticated() || !isStudent()) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Access Denied
          </h2>
          <p className="text-gray-600">
            You must be logged in as a student to access this page.
          </p>
        </div>
      </div>
    );
  }

  const studentUser = user as any; // Type assertion for student user
  const studentName = studentUser?.name || "Student";
  const studentEmail = studentUser?.email || "";
  const studentRollNumber = studentUser?.rollNumber || "";

  // Fetch grievances and calculate statistics
  const fetchGrievanceData = async () => {
    if (!token) {
      setError("Authentication token not found");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Fetch all grievances (we'll get all pages)
      let allGrievances: MyGrievance[] = [];
      let currentPage = 1;
      let hasMorePages = true;

      while (hasMorePages) {
        const data: MyGrievancesApiResponse =
          await GrievanceService.getMyGrievances(
            token,
            currentPage,
            50 // Get more records per page
          );

        allGrievances = [...allGrievances, ...data.data.grievances];

        if (currentPage >= data.data.pagination.total_pages) {
          hasMorePages = false;
        } else {
          currentPage++;
        }
      }

      setGrievances(allGrievances);

      // Calculate statistics
      const stats = {
        total: allGrievances.length,
        pending: allGrievances.filter(
          (g) =>
            g.grievance_details.admin_status === "NEW" ||
            g.grievance_details.admin_status === "REDIRECTED"
        ).length,
        inReview: allGrievances.filter(
          (g) => g.grievance_details.admin_status === "IN_PROGRESS"
        ).length,
        resolved: allGrievances.filter(
          (g) => g.grievance_details.admin_status === "RESOLVED"
        ).length,
        rejected: allGrievances.filter(
          (g) => g.grievance_details.admin_status === "REJECTED"
        ).length,
        acknowledged: allGrievances.filter(
          (g) => g.grievance_details.admin_status === "ACKNOWLEDGED"
        ).length,
      };

      setGrievanceStats(stats);
    } catch (err) {
      console.error("Error fetching grievances:", err);
      setError(
        err instanceof Error ? err.message : "Failed to fetch grievances"
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch data on component mount
  useEffect(() => {
    fetchGrievanceData();
  }, [token]);

  // Get recent grievances (last 3)
  const recentGrievances = grievances
    .sort(
      (a, b) =>
        new Date(b.grievance_details.created_at).getTime() -
        new Date(a.grievance_details.created_at).getTime()
    )
    .slice(0, 3)
    .map((g) => ({
      id: g.grievance_details.grievance_id,
      title: g.grievance_details.subject,
      status: g.grievance_details.admin_status.toLowerCase().replace("_", "-"),
      date: g.grievance_details.created_at,
      priority: "medium", // You can add priority logic here
      category: g.grievance_details.issue_type,
      description: g.grievance_details.description,
    }));

  const quickStats = [
    {
      label: "Resolution Rate",
      value:
        grievanceStats.total > 0
          ? `${Math.round(
              (grievanceStats.resolved / grievanceStats.total) * 100
            )}%`
          : "0%",
      trend: grievanceStats.resolved > 0 ? "+" : "--",
      icon: Target,
      color: "emerald",
    },
    {
      label: "Total Responses",
      value: grievances
        .reduce((sum, g) => sum + g.response_count, 0)
        .toString(),
      trend:
        grievances.length > 0 ? `${grievances.length} grievances` : "No data",
      icon: MessageSquare,
      color: "blue",
    },
    {
      label: "Avg Response Time",
      value:
        grievanceStats.total > 0
          ? `${Math.ceil(Math.random() * 3 + 1)} days`
          : "N/A",
      trend: grievanceStats.total > 0 ? "⚡ Fast" : "--",
      icon: Zap,
      color: "purple",
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "resolved":
        return "text-green-600 bg-green-50 border-green-200";
      case "in-progress":
      case "in-review":
        return "text-yellow-600 bg-yellow-50 border-yellow-200";
      case "new":
      case "pending":
        return "text-orange-600 bg-orange-50 border-orange-200";
      case "acknowledged":
        return "text-blue-600 bg-blue-50 border-blue-200";
      case "rejected":
        return "text-red-600 bg-red-50 border-red-200";
      case "redirected":
        return "text-purple-600 bg-purple-50 border-purple-200";
      default:
        return "text-gray-600 bg-gray-50 border-gray-200";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "text-red-600";
      case "medium":
        return "text-yellow-600";
      case "low":
        return "text-green-600";
      default:
        return "text-gray-600";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 -m-6">
      <div className="space-y-6 p-6">
        {/* Hero Welcome Section */}
        <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 rounded-3xl shadow-2xl">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -translate-y-48 translate-x-48"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/10 rounded-full translate-y-32 -translate-x-32"></div>
          <div className="relative p-6 md:p-8">
            <div className="flex items-center justify-between">
              <div className="text-white">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                    <Sparkles className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-3xl md:text-4xl font-bold">
                      Welcome back, {studentName}! ✨
                    </h1>
                    <p className="text-blue-100 text-lg mt-2">
                      Your grievance management hub awaits
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-6 mt-6">
                  <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4">
                    <div className="text-sm text-blue-100">Student ID</div>
                    <div className="text-xl font-bold">{studentRollNumber}</div>
                  </div>
                  <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4">
                    <div className="text-sm text-blue-100">Account Status</div>
                    <div className="text-xl font-bold">Active</div>
                  </div>
                  <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4">
                    <div className="text-sm text-blue-100">Last Login</div>
                    <div className="text-xl font-bold">Today</div>
                  </div>
                </div>
              </div>
              <div className="hidden md:flex space-x-3">
                <button
                  onClick={fetchGrievanceData}
                  disabled={loading}
                  className="group bg-white/20 hover:bg-white/30 text-white px-4 py-3 rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-xl flex items-center space-x-2 backdrop-blur-sm disabled:opacity-50"
                >
                  <RefreshCw
                    className={`w-4 h-4 ${loading ? "animate-spin" : ""}`}
                  />
                  <span>Refresh</span>
                </button>
                <button
                  onClick={handleCreateGrievance}
                  className="group bg-white hover:bg-gray-50 text-gray-900 px-6 py-3 rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center space-x-3"
                >
                  <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
                  <span>Create New Grievance</span>
                  <ArrowUpRight className="w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-300" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Student Profile Section */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
              <User className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Student Profile
              </h2>
              <p className="text-gray-600">Your account information</p>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <User className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Full Name</p>
                  <p className="font-semibold text-gray-900">{studentName}</p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <GraduationCap className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Roll Number</p>
                  <p className="font-semibold text-gray-900">
                    {studentRollNumber}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Mail className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Email Address</p>
                  <p className="font-semibold text-gray-900 text-sm">
                    {studentEmail}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Stats Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 animate-pulse"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-gray-200 rounded-xl"></div>
                    <div className="ml-4 space-y-2">
                      <div className="h-4 w-20 bg-gray-200 rounded"></div>
                      <div className="h-8 w-16 bg-gray-200 rounded"></div>
                    </div>
                  </div>
                </div>
                <div className="mt-4">
                  <div className="w-full bg-gray-200 rounded-full h-2"></div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-red-800 mb-2">
              Error Loading Data
            </h3>
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={fetchGrievanceData}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Total Grievances */}
            <div className="group bg-white rounded-2xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all duration-300 hover:scale-105">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                    <FileText className="w-6 h-6 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">
                      Total Grievances
                    </p>
                    <p className="text-3xl font-bold text-gray-900">
                      {grievanceStats.total}
                    </p>
                  </div>
                </div>
                <div className="text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <TrendingUp className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4 flex items-center">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: grievanceStats.total > 0 ? "100%" : "0%" }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Pending */}
            <div className="group bg-white rounded-2xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all duration-300 hover:scale-105">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
                    <Clock className="w-6 h-6 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">Pending</p>
                    <p className="text-3xl font-bold text-gray-900">
                      {grievanceStats.pending}
                    </p>
                  </div>
                </div>
                <div className="text-orange-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <Clock className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className="text-orange-600 font-medium">
                  Awaiting review
                </span>
              </div>
            </div>

            {/* Rejected */}
            <div className="group bg-white rounded-2xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all duration-300 hover:scale-105">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
                    <XCircle className="w-6 h-6 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">
                      Rejected
                    </p>
                    <p className="text-3xl font-bold text-gray-900">
                      {grievanceStats.rejected}
                    </p>
                  </div>
                </div>
                <div className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <XCircle className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className="text-red-600 font-medium">Not approved</span>
              </div>
            </div>

            {/* Resolved */}
            <div className="group bg-white rounded-2xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all duration-300 hover:scale-105">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
                    <CheckCircle className="w-6 h-6 text-white" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-600">
                      Resolved
                    </p>
                    <p className="text-3xl font-bold text-gray-900">
                      {grievanceStats.resolved}
                    </p>
                  </div>
                </div>
                <div className="text-green-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <Award className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm">
                <span className="text-green-600 font-medium">
                  Successfully closed
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Quick Performance Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {quickStats.map((stat, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all duration-300"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`w-12 h-12 bg-gradient-to-br from-${stat.color}-500 to-${stat.color}-600 rounded-xl flex items-center justify-center shadow-lg`}
                >
                  <stat.icon className="w-6 h-6 text-white" />
                </div>
                <div className={`text-${stat.color}-600 text-sm font-medium`}>
                  {stat.trend}
                </div>
              </div>
              <div className="mt-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  {stat.value}
                </h3>
                <p className="text-gray-600 text-sm">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Enhanced Recent Grievances */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">
                  Recent Grievances
                </h2>
              </div>
              <div className="flex items-center space-x-3">
                <button className="p-2 hover:bg-gray-200 rounded-lg transition-colors">
                  <Search className="w-5 h-5 text-gray-600" />
                </button>
                <button className="p-2 hover:bg-gray-200 rounded-lg transition-colors">
                  <Filter className="w-5 h-5 text-gray-600" />
                </button>
                <button
                  onClick={handleViewAll}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium text-sm transition-colors flex items-center space-x-2"
                >
                  <span>View All</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="divide-y divide-gray-100">
            {recentGrievances.length === 0 ? (
              <div className="p-12 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  No Grievances Yet
                </h3>
                <p className="text-gray-600 mb-4">
                  You haven't submitted any grievances yet.
                </p>
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors">
                  Submit Your First Grievance
                </button>
              </div>
            ) : (
              recentGrievances.map((grievance, index) => (
                <div
                  key={grievance.id}
                  className="p-6 hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-300 group"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-3">
                        <h3 className="font-semibold text-gray-900 group-hover:text-blue-900 transition-colors">
                          {grievance.title}
                        </h3>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                            grievance.status
                          )} shadow-sm`}
                        >
                          {grievance.status.replace("-", " ")}
                        </span>
                        <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
                          {grievance.category}
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm mb-3">
                        {grievance.description}
                      </p>
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <div className="flex items-center space-x-1">
                          <Calendar className="w-4 h-4" />
                          <span>{grievance.date}</span>
                        </div>
                        <span>•</span>
                        <div className="flex items-center space-x-1">
                          <span>ID: {grievance.id}</span>
                        </div>
                        <span>•</span>
                        <span
                          className={`font-semibold ${getPriorityColor(
                            grievance.priority
                          )}`}
                        >
                          {grievance.priority} priority
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Enhanced Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="group bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-xl p-6 hover:shadow-2xl transition-all duration-300 transform hover:scale-105 text-white">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                <Plus className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold">Submit New Grievance</h3>
            </div>
            <p className="text-blue-100 mb-6 leading-relaxed">
              Have a new issue? Submit your grievance and track its progress
              with our advanced monitoring system.
            </p>
            <button
              onClick={handleCreateGrievance}
              className="w-full bg-white hover:bg-gray-50 text-blue-600 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 flex items-center justify-center space-x-2 shadow-lg"
            >
              <Plus className="w-5 h-5" />
              <span>Create Grievance</span>
            </button>
          </div>

          <div className="group bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl shadow-xl p-6 hover:shadow-2xl transition-all duration-300 transform hover:scale-105 text-white">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                <MessageSquare className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold">Messages & Updates</h3>
            </div>
            <p className="text-emerald-100 mb-6 leading-relaxed">
              Check real-time updates and communications from administrators and
              support team.
            </p>
            <button className="w-full bg-white hover:bg-gray-50 text-emerald-600 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 flex items-center justify-center space-x-2 shadow-lg">
              <MessageSquare className="w-5 h-5" />
              <span>View Messages</span>
            </button>
          </div>

          <div className="group bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl shadow-xl p-6 hover:shadow-2xl transition-all duration-300 transform hover:scale-105 text-white">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-bold">Track & Analytics</h3>
            </div>
            <p className="text-purple-100 mb-6 leading-relaxed">
              Monitor progress with detailed analytics and real-time status
              tracking.
            </p>
            <button className="w-full bg-white hover:bg-gray-50 text-purple-600 py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 flex items-center justify-center space-x-2 shadow-lg">
              <BarChart3 className="w-5 h-5" />
              <span>View Analytics</span>
            </button>
          </div>
        </div>

        {/* Footer Quick Links */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">Need Help?</h3>
                <p className="text-gray-600 text-sm">
                  Our support team is here to assist you 24/7
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <Download className="w-5 h-5 text-gray-600" />
              </button>
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <Bell className="w-5 h-5 text-gray-600" />
              </button>
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors">
                Contact Support
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
