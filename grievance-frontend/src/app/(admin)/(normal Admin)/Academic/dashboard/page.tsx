"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import {
  BookOpen,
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
  Shield,
  Sparkles,
  Briefcase,
  MessageSquare,
  PieChart,
  ChevronRight,
  Play,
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
  priority: "high" | "medium" | "low";
  status: "pending" | "in-review" | "resolved" | "rejected";
  timeAgo: string;
  department: string;
}

interface QuickMetric {
  label: string;
  value: number;
  max: number;
  color: string;
}

interface ActivityFeed {
  id: string;
  type: "resolved" | "new" | "escalated" | "comment";
  title: string;
  description: string;
  time: string;
  user: string;
}

interface DepartmentStat {
  name: string;
  pending: number;
  resolved: number;
  total: number;
  percentage: number;
  color: string;
}

export default function AcademicAdminDashboard() {
  const { user, isAdmin } = useAuth();
  const [selectedPeriod, setSelectedPeriod] = useState("7d");
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    setIsVisible(true);
    return () => clearInterval(timer);
  }, []);

  const statCards: StatCard[] = [
    {
      title: "Total Grievances",
      value: "2,847",
      change: "+12.5%",
      changeType: "positive",
      icon: <FileText className="w-6 h-6" />,
      color: "blue",
    },
    {
      title: "Pending Review",
      value: "24",
      change: "-8.2%",
      changeType: "positive",
      icon: <Clock className="w-6 h-6" />,
      color: "orange",
    },
    {
      title: "Resolved Today",
      value: "18",
      change: "+15.3%",
      changeType: "positive",
      icon: <CheckCircle className="w-6 h-6" />,
      color: "green",
    },
    {
      title: "Response Rate",
      value: "94.2%",
      change: "+2.1%",
      changeType: "positive",
      icon: <TrendingUp className="w-6 h-6" />,
      color: "purple",
    },
  ];

  const quickMetrics: QuickMetric[] = [
    { label: "Satisfaction", value: 96, max: 100, color: "green" },
    { label: "Efficiency", value: 88, max: 100, color: "blue" },
    { label: "Response Time", value: 92, max: 100, color: "purple" },
  ];

  const activityFeed: ActivityFeed[] = [
    {
      id: "1",
      type: "resolved",
      title: "Grievance Resolved",
      description: "Course registration issue fixed for Rahul Mehta",
      time: "5 min ago",
      user: "Dr. Sharma",
    },
    {
      id: "2",
      type: "new",
      title: "New Grievance",
      description: "Exam schedule conflict reported by Anita Singh",
      time: "12 min ago",
      user: "System",
    },
    {
      id: "3",
      type: "escalated",
      title: "Escalated Case",
      description: "Faculty complaint escalated to higher authority",
      time: "25 min ago",
      user: "Admin Team",
    },
    {
      id: "4",
      type: "comment",
      title: "New Comment",
      description: "Student provided additional information",
      time: "1 hour ago",
      user: "Vikram Patel",
    },
  ];

  const departmentStats: DepartmentStat[] = [
    {
      name: "Computer Science",
      pending: 8,
      resolved: 45,
      total: 53,
      percentage: 85,
      color: "blue",
    },
    {
      name: "Mathematics",
      pending: 3,
      resolved: 28,
      total: 31,
      percentage: 90,
      color: "green",
    },
    {
      name: "Physics",
      pending: 5,
      resolved: 22,
      total: 27,
      percentage: 81,
      color: "purple",
    },
    {
      name: "Chemistry",
      pending: 4,
      resolved: 19,
      total: 23,
      percentage: 83,
      color: "orange",
    },
  ];

  const recentGrievances: RecentGrievance[] = [
    {
      id: "GRV-2024-001",
      title: "Course Credit Transfer Issue",
      student: "Rajesh Kumar",
      priority: "high",
      status: "pending",
      timeAgo: "2 hours ago",
      department: "Computer Science",
    },
    {
      id: "GRV-2024-002",
      title: "Examination Rescheduling Request",
      student: "Priya Singh",
      priority: "medium",
      status: "in-review",
      timeAgo: "4 hours ago",
      department: "Mathematics",
    },
    {
      id: "GRV-2024-003",
      title: "Grade Correction Application",
      student: "Amit Sharma",
      priority: "low",
      status: "resolved",
      timeAgo: "6 hours ago",
      department: "Physics",
    },
    {
      id: "GRV-2024-004",
      title: "Faculty Assignment Concern",
      student: "Sneha Patel",
      priority: "high",
      status: "pending",
      timeAgo: "8 hours ago",
      department: "Chemistry",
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

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-500";
      case "medium":
        return "bg-yellow-500";
      case "low":
        return "bg-green-500";
      default:
        return "bg-gray-500";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50 relative overflow-hidden">
      {/* Enhanced Background Pattern */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-100 rounded-full opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-orange-100 rounded-full opacity-20 animate-pulse delay-1000"></div>
        <div className="absolute top-20 left-20 w-32 h-32 bg-blue-200 rounded-full opacity-10 animate-bounce"></div>
        <div className="absolute bottom-20 right-20 w-24 h-24 bg-orange-200 rounded-full opacity-10 animate-bounce delay-500"></div>

        {/* Floating Elements */}
        <div className="absolute top-1/4 right-1/4 w-3 h-3 bg-blue-400 rounded-full opacity-30 animate-ping"></div>
        <div className="absolute bottom-1/3 left-1/3 w-2 h-2 bg-orange-400 rounded-full opacity-40 animate-ping delay-700"></div>
        <div className="absolute top-1/2 left-1/4 w-4 h-4 bg-purple-300 rounded-full opacity-20 animate-pulse delay-300"></div>

        {/* Gradient Orbs */}
        <div className="absolute top-10 right-10 w-20 h-20 bg-gradient-to-br from-blue-200 to-purple-200 rounded-full opacity-30 blur-xl animate-pulse"></div>
        <div className="absolute bottom-10 left-10 w-16 h-16 bg-gradient-to-br from-orange-200 to-pink-200 rounded-full opacity-30 blur-xl animate-pulse delay-1000"></div>
      </div>

      <div
        className={`relative p-6 space-y-6 transition-all duration-1000 ${
          isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
        }`}
      >
        {/* Enhanced Header */}
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/20 p-8 relative overflow-hidden">
          {/* Header Background Pattern */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 to-orange-600/5"></div>
          <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-blue-100 to-transparent rounded-full -translate-y-20 translate-x-20 opacity-50"></div>

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-6 lg:space-y-0">
            <div className="flex items-center space-x-6">
              <div className="relative group">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700 rounded-3xl flex items-center justify-center shadow-2xl transform transition-all duration-300 group-hover:scale-110 group-hover:rotate-3">
                  <BookOpen className="w-10 h-10 text-white" />
                </div>
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-br from-orange-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg animate-bounce">
                  <Sparkles className="w-3 h-3 text-white" />
                </div>
                <div className="absolute -bottom-1 -left-1 w-5 h-5 bg-gradient-to-br from-green-400 to-green-500 rounded-full flex items-center justify-center shadow-lg">
                  <Shield className="w-3 h-3 text-white" />
                </div>
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                  Academic Admin Dashboard
                </h1>
                <p className="text-gray-600 mt-1">
                  Welcome back,{" "}
                  <span className="font-semibold text-blue-600">
                    {user?.name || "Admin"}
                  </span>
                  !
                  <span className="ml-2 text-sm text-blue-600 font-medium bg-blue-50 px-3 py-1 rounded-full">
                    {currentTime.toLocaleDateString()} •{" "}
                    {currentTime.toLocaleTimeString()}
                  </span>
                </p>
                <div className="flex items-center space-x-4 mt-2">
                  <div className="flex items-center space-x-2 text-sm text-green-600 bg-green-50 px-3 py-1 rounded-full">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span>System Online</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                    <Activity className="w-3 h-3" />
                    <span>Real-time Monitoring</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="relative">
                <select
                  value={selectedPeriod}
                  onChange={(e) => setSelectedPeriod(e.target.value)}
                  className="appearance-none px-6 py-3 bg-white/70 backdrop-blur-sm border border-gray-200/50 rounded-2xl text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-lg"
                >
                  <option value="7d">Last 7 days</option>
                  <option value="30d">Last 30 days</option>
                  <option value="90d">Last 90 days</option>
                </select>
                <ChevronRight className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 transform -translate-y-1/2 rotate-90 pointer-events-none" />
              </div>

              <button className="group inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700 text-white rounded-2xl font-medium shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 hover:-translate-y-1">
                <Download className="w-4 h-4 mr-2 group-hover:animate-bounce" />
                Export Report
              </button>

              <button className="relative p-3 bg-white/70 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 group">
                <Bell className="w-5 h-5 text-gray-600 group-hover:text-blue-600" />
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
                  <span className="text-xs text-white font-bold">3</span>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Enhanced Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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
                    {stat.changeType === "positive" ? (
                      <div className="p-1 bg-green-100 rounded-full">
                        <ArrowUpRight className="w-4 h-4 text-green-600" />
                      </div>
                    ) : (
                      <div className="p-1 bg-red-100 rounded-full">
                        <ArrowDownRight className="w-4 h-4 text-red-600" />
                      </div>
                    )}
                    <span
                      className={`text-sm font-bold ${
                        stat.changeType === "positive"
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {stat.change}
                    </span>
                  </div>
                </div>
                <div>
                  <h3 className="text-3xl font-bold text-gray-800 mb-2 group-hover:text-gray-900 transition-colors">
                    {stat.value}
                  </h3>
                  <p className="text-sm text-gray-600 font-medium group-hover:text-gray-700 transition-colors">
                    {stat.title}
                  </p>

                  {/* Progress Indicator */}
                  <div className="mt-4 w-full bg-gray-200 rounded-full h-1">
                    <div
                      className={`h-1 rounded-full transition-all duration-1000 ${
                        stat.color === "blue"
                          ? "bg-gradient-to-r from-blue-400 to-blue-600"
                          : stat.color === "orange"
                          ? "bg-gradient-to-r from-orange-400 to-orange-600"
                          : stat.color === "green"
                          ? "bg-gradient-to-r from-green-400 to-green-600"
                          : "bg-gradient-to-r from-purple-400 to-purple-600"
                      }`}
                      style={{
                        width: stat.changeType === "positive" ? "85%" : "65%",
                      }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* Hover Effect Overlay */}
              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 transform translate-x-full group-hover:-translate-x-full transition-transform duration-1000"></div>
            </div>
          ))}
        </div>

        {/* Enhanced Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Recent Grievances - Enhanced */}
          <div className="lg:col-span-7 bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 p-6 relative overflow-hidden">
            {/* Section Background */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-100 to-transparent rounded-full -translate-y-16 translate-x-16 opacity-30"></div>

            <div className="relative z-10">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-gradient-to-br from-blue-100 to-blue-200 rounded-xl">
                    <Activity className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-800">
                      Recent Grievances
                    </h2>
                    <p className="text-gray-600 text-sm">
                      Latest complaints and their status
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <button className="p-2 text-gray-400 hover:text-gray-600 rounded-xl hover:bg-gray-50 transition-all duration-200">
                    <Filter className="w-4 h-4" />
                  </button>
                  <button className="text-blue-600 text-sm font-medium hover:text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg transition-all duration-200 hover:bg-blue-100">
                    View All
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {recentGrievances.map((grievance, index) => (
                  <div
                    key={grievance.id}
                    className={`group p-6 border border-gray-100 rounded-2xl hover:shadow-lg transition-all duration-300 hover:border-blue-200 relative overflow-hidden ${
                      isVisible ? "animate-slideInLeft" : "opacity-0"
                    }`}
                    style={{ animationDelay: `${index * 100 + 600}ms` }}
                  >
                    {/* Card Background Effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-blue-50/30 to-transparent transform translate-x-full group-hover:-translate-x-full transition-transform duration-700"></div>

                    <div className="relative z-10 flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-4 mb-3">
                          <span className="text-sm font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                            {grievance.id}
                          </span>
                          <div className="flex items-center space-x-2">
                            <div
                              className={`w-3 h-3 rounded-full ${getPriorityColor(
                                grievance.priority
                              )} shadow-sm`}
                            ></div>
                            <span className="text-xs text-gray-500 capitalize font-medium bg-gray-50 px-2 py-1 rounded-full">
                              {grievance.priority} Priority
                            </span>
                          </div>
                        </div>
                        <h3 className="font-bold text-gray-800 mb-2 group-hover:text-blue-600 transition-colors text-lg">
                          {grievance.title}
                        </h3>
                        <div className="flex items-center space-x-6 text-sm text-gray-600">
                          <span className="flex items-center space-x-2">
                            <Users className="w-4 h-4" />
                            <span className="font-medium">
                              {grievance.student}
                            </span>
                          </span>
                          <span className="flex items-center space-x-2">
                            <BookOpen className="w-4 h-4" />
                            <span>{grievance.department}</span>
                          </span>
                          <span className="flex items-center space-x-2">
                            <Clock className="w-4 h-4" />
                            <span>{grievance.timeAgo}</span>
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <span
                          className={`px-4 py-2 rounded-full text-xs font-bold border-2 ${getStatusColor(
                            grievance.status
                          )}`}
                        >
                          {grievance.status.replace("-", " ").toUpperCase()}
                        </span>
                        <button className="p-3 text-gray-400 hover:text-blue-600 rounded-xl hover:bg-blue-50 transition-all duration-200 opacity-0 group-hover:opacity-100 transform translate-x-4 group-hover:translate-x-0">
                          <Eye className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Sidebar - Enhanced */}
          <div className="lg:col-span-5 space-y-4">
            {/* Activity Feed */}
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 p-5 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-20 h-20 bg-gradient-to-br from-orange-100 to-transparent rounded-full -translate-y-10 -translate-x-10 opacity-40"></div>

              <div className="relative z-10">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="p-2 bg-gradient-to-br from-orange-100 to-orange-200 rounded-xl">
                    <Zap className="w-4 h-4 text-orange-600" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-gray-800">
                      Live Activity
                    </h2>
                    <p className="text-xs text-gray-600">Real-time updates</p>
                  </div>
                </div>

                <div className="space-y-3 max-h-56 overflow-y-auto">
                  {activityFeed.map((activity, index) => (
                    <div
                      key={activity.id}
                      className={`flex items-start space-x-2 p-2 rounded-lg transition-all duration-300 hover:bg-gray-50 ${
                        isVisible ? "animate-fadeInUp" : "opacity-0"
                      }`}
                      style={{ animationDelay: `${index * 150 + 800}ms` }}
                    >
                      <div
                        className={`p-1.5 rounded-lg border ${getActivityColor(
                          activity.type
                        )}`}
                      >
                        {getActivityIcon(activity.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-gray-800">
                          {activity.title}
                        </p>
                        <p className="text-xs text-gray-600 mt-0.5 line-clamp-1">
                          {activity.description}
                        </p>
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-xs text-gray-500">
                            {activity.time}
                          </span>
                          <span className="text-xs text-blue-600 font-medium">
                            {activity.user}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 p-5 relative overflow-hidden">
              <div className="absolute bottom-0 right-0 w-16 h-16 bg-gradient-to-br from-purple-100 to-transparent rounded-full translate-y-8 translate-x-8 opacity-40"></div>

              <div className="relative z-10">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="p-2 bg-gradient-to-br from-purple-100 to-purple-200 rounded-xl">
                    <Target className="w-4 h-4 text-purple-600" />
                  </div>
                  <h2 className="text-lg font-bold text-gray-800">
                    Quick Metrics
                  </h2>
                </div>

                <div className="space-y-3">
                  {quickMetrics.map((metric, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-600">
                          {metric.label}
                        </span>
                        <span className="text-sm font-bold text-gray-800">
                          {metric.value}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                        <div
                          className={`h-2 rounded-full transition-all duration-1000 ${
                            metric.color === "green"
                              ? "bg-gradient-to-r from-green-400 to-green-500"
                              : metric.color === "blue"
                              ? "bg-gradient-to-r from-blue-400 to-blue-500"
                              : "bg-gradient-to-r from-purple-400 to-purple-500"
                          }`}
                          style={{
                            width: isVisible ? `${metric.value}%` : "0%",
                            transitionDelay: `${index * 200 + 1000}ms`,
                          }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Department Performance */}
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-14 h-14 bg-gradient-to-br from-green-100 to-transparent rounded-full -translate-y-7 translate-x-7 opacity-50"></div>

              <div className="relative z-10">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="p-2 bg-gradient-to-br from-green-100 to-green-200 rounded-xl">
                    <PieChart className="w-4 h-4 text-green-600" />
                  </div>
                  <h2 className="text-lg font-bold text-gray-800">
                    Departments
                  </h2>
                </div>

                <div className="space-y-3">
                  {departmentStats.map((dept, index) => (
                    <div
                      key={index}
                      className={`p-3 bg-gray-50 rounded-xl transition-all duration-300 hover:bg-gray-100 ${
                        isVisible ? "animate-fadeInUp" : "opacity-0"
                      }`}
                      style={{ animationDelay: `${index * 100 + 1200}ms` }}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-sm font-medium text-gray-800">
                          {dept.name}
                        </span>
                        <span className="text-xs font-bold text-gray-600">
                          {dept.percentage}%
                        </span>
                      </div>
                      <div className="flex items-center space-x-2 text-xs text-gray-600 mb-1.5">
                        <span>Pending: {dept.pending}</span>
                        <span>•</span>
                        <span>Resolved: {dept.resolved}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-1.5">
                        <div
                          className={`h-1.5 rounded-full transition-all duration-1000 ${
                            dept.color === "blue"
                              ? "bg-gradient-to-r from-blue-400 to-blue-500"
                              : dept.color === "green"
                              ? "bg-gradient-to-r from-green-400 to-green-500"
                              : dept.color === "purple"
                              ? "bg-gradient-to-r from-purple-400 to-purple-500"
                              : "bg-gradient-to-r from-orange-400 to-orange-500"
                          }`}
                          style={{
                            width: isVisible ? `${dept.percentage}%` : "0%",
                            transitionDelay: `${index * 200 + 1400}ms`,
                          }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Custom CSS for animations */}
      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideInLeft {
          from {
            opacity: 0;
            transform: translateX(-30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .animate-fadeInUp {
          animation: fadeInUp 0.6s ease-out forwards;
        }

        .animate-slideInLeft {
          animation: slideInLeft 0.6s ease-out forwards;
        }

        .line-clamp-1 {
          overflow: hidden;
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
        }

        .line-clamp-2 {
          overflow: hidden;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
        }

        /* Custom scrollbar for activity feed */
        .max-h-56::-webkit-scrollbar {
          width: 4px;
        }

        .max-h-56::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 2px;
        }

        .max-h-56::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 2px;
        }

        .max-h-56::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `}</style>
    </div>
  );
}
