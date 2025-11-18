"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { SuperAdminGrievance } from "@/types/grievance";
import { GrievanceService } from "@/services/grievance.service";
import { useAuth } from "@/hooks/useAuth";
import AdminAttachmentList from "@/components/admin/AdminAttachmentList";
import PDFViewer from "@/components/student/PDFViewer";
import { Paperclip } from "lucide-react";

export default function PendingGrievancesPage() {
  const [grievances, setGrievances] = useState<SuperAdminGrievance[]>([]);
  const [filteredGrievances, setFilteredGrievances] = useState<
    SuperAdminGrievance[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [campusFilter, setCampusFilter] = useState("all");
  const [selectedGrievance, setSelectedGrievance] =
    useState<SuperAdminGrievance | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [remarkText, setRemarkText] = useState("");
  const [isProcessingAction, setIsProcessingAction] = useState(false);
  const router = useRouter();
  const { user } = useAuth();

  // Get unique campuses for filter
  const uniqueCampuses = Array.from(
    new Set(grievances.map((g) => g.campusname))
  ).filter(Boolean);

  // Define pending statuses
  const pendingStatuses = ["PENDING"];

  const fetchPendingGrievances = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      if (!token) {
        alert("Authentication required");
        router.push("/login");
        return;
      }

      const allGrievances = await GrievanceService.getAllGrievances(token);
      // Filter only pending grievances with null safety
      const pendingGrievances = allGrievances.filter((grievance) =>
        pendingStatuses.includes((grievance.adminstatus || "").toUpperCase())
      );

      setGrievances(pendingGrievances);
      setFilteredGrievances(pendingGrievances);
      console.log("Pending grievances loaded successfully:", {
        total: pendingGrievances.length,
        sample: pendingGrievances[0]
          ? {
              id: pendingGrievances[0].grievanceid,
              hasAttachments: pendingGrievances[0].hasattachments,
              attachments: pendingGrievances[0].attachments,
            }
          : null,
      });
    } catch (error) {
      console.error("Error fetching pending grievances:", error);
      alert("Failed to fetch pending grievances");
      setGrievances([]);
      setFilteredGrievances([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingGrievances();
  }, []);

  // Filter grievances based on search term, status, and campus
  useEffect(() => {
    let filtered = grievances;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (grievance) =>
          (grievance.grievanceid || "")
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          (grievance.subject || "")
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          (grievance.studentname || "")
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          (grievance.rollno || "")
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          (grievance.campusname || "")
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          (grievance.lastrespondedby || "")
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
      );
    }

    // Campus filter
    if (campusFilter !== "all") {
      filtered = filtered.filter(
        (grievance) => (grievance.campusname || "") === campusFilter
      );
    }

    setFilteredGrievances(filtered);
  }, [searchTerm, campusFilter, grievances]);

  const getStatusBadgeColor = (status: string) => {
    switch (status.toUpperCase()) {
      case "NEW":
        return "bg-red-100 text-red-800 border border-red-200 px-3 py-1 rounded-full text-xs font-medium";
      case "ACKNOWLEDGED":
        return "bg-yellow-100 text-yellow-800 border border-yellow-200 px-3 py-1 rounded-full text-xs font-medium";
      case "IN_PROGRESS":
        return "bg-blue-100 text-blue-800 border border-blue-200 px-3 py-1 rounded-full text-xs font-medium";
      default:
        return "bg-gray-100 text-gray-800 border border-gray-200 px-3 py-1 rounded-full text-xs font-medium";
    }
  };

  const getPriorityColor = (status: string, createdAt: string) => {
    const daysSinceCreated = Math.floor(
      (new Date().getTime() - new Date(createdAt).getTime()) /
        (1000 * 60 * 60 * 24)
    );

    if (status === "NEW" && daysSinceCreated > 3) {
      return "border-l-4 border-red-500";
    } else if (status === "ACKNOWLEDGED" && daysSinceCreated > 7) {
      return "border-l-4 border-orange-500";
    } else if (status === "IN_PROGRESS" && daysSinceCreated > 14) {
      return "border-l-4 border-red-600";
    }
    return "border-l-4 border-gray-200";
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getTimeSinceCreated = (dateString: string) => {
    const daysSince = Math.floor(
      (new Date().getTime() - new Date(dateString).getTime()) /
        (1000 * 60 * 60 * 24)
    );

    if (daysSince === 0) return "Today";
    if (daysSince === 1) return "1 day ago";
    return `${daysSince} days ago`;
  };

  const handleViewGrievance = (grievanceId: string) => {
    const grievance = grievances.find((g) => g.grievanceid === grievanceId);
    if (grievance) {
      setSelectedGrievance(grievance);
      setShowDetailsModal(true);
    }
  };

  const closeDetailsModal = () => {
    setShowDetailsModal(false);
    setSelectedGrievance(null);
    setRemarkText("");
    setIsProcessingAction(false);
  };

  const handleResolveGrievance = async () => {
    if (!selectedGrievance) {
      alert("Please select a grievance to resolve.");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      alert("Authentication required");
      return;
    }

    setIsProcessingAction(true);

    try {
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
      if (!baseUrl) {
        throw new Error("Base URL is not configured");
      }

      const requestBody = {
        grievanceId: selectedGrievance.grievanceid,
        responseText:
          remarkText.trim() ||
          "Your grievance has been successfully resolved. The issue has been addressed and appropriate actions have been taken. If you have any further concerns, please feel free to submit a new grievance.",
        adminStatus: "RESOLVED",
        studentStatus: "RESOLVED",
        responseBy: user && user.type === "admin" ? user.id : "admin",
        isRedirect: false,
        hasAttachments: false,
      };

      const response = await fetch(`${baseUrl}/tracking`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log("Grievance resolved successfully:", result);

      alert("Grievance resolved successfully!");
      closeDetailsModal();
      await fetchPendingGrievances();
    } catch (error) {
      console.error("Error resolving grievance:", error);
      alert(
        `Error resolving grievance: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    } finally {
      setIsProcessingAction(false);
    }
  };

  const handleRejectGrievance = async () => {
    if (!selectedGrievance) {
      alert("Please select a grievance to reject.");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      alert("Authentication required");
      return;
    }

    setIsProcessingAction(true);

    try {
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
      if (!baseUrl) {
        throw new Error("Base URL is not configured");
      }

      const requestBody = {
        grievanceId: selectedGrievance.grievanceid,
        responseText:
          remarkText.trim() ||
          "Your grievance has been reviewed and has been rejected. If you believe this decision is incorrect or you have additional information, you may submit a new grievance with further details.",
        adminStatus: "REJECTED",
        studentStatus: "REJECTED",
        responseBy: user && user.type === "admin" ? user.id : "admin",
        isRedirect: false,
        hasAttachments: false,
      };

      const response = await fetch(`${baseUrl}/tracking`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log("Grievance rejected successfully:", result);

      alert("Grievance rejected successfully!");
      closeDetailsModal();
      await fetchPendingGrievances();
    } catch (error) {
      console.error("Error rejecting grievance:", error);
      alert(
        `Error rejecting grievance: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    } finally {
      setIsProcessingAction(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex items-center space-x-2">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600"></div>
          <span className="text-gray-600">Loading pending grievances...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Pending Grievances
            </h1>
            <p className="mt-2 text-sm text-gray-600">
              Review and manage grievances with NEW, ACKNOWLEDGED, or
              IN_PROGRESS status
            </p>
            <div className="mt-2 flex items-center space-x-4 text-sm">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                <span className="text-gray-600">High Priority (Overdue)</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-orange-500 rounded-full mr-2"></div>
                <span className="text-gray-600">Medium Priority</span>
              </div>
            </div>
          </div>
          <div className="mt-4 sm:mt-0">
            <button
              onClick={fetchPendingGrievances}
              className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            >
              <svg
                className="h-4 w-4 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8 8 0 01-15.357-2m15.357 2H15"
                />
              </svg>
              Refresh
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-red-100 rounded-md flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-red-600"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    New
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {grievances.filter((g) => g.adminstatus === "NEW").length}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-yellow-100 rounded-md flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-yellow-600"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Acknowledged
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {
                      grievances.filter((g) => g.adminstatus === "ACKNOWLEDGED")
                        .length
                    }
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-blue-100 rounded-md flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-blue-600"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    In Progress
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {
                      grievances.filter((g) => g.adminstatus === "IN_PROGRESS")
                        .length
                    }
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-purple-100 rounded-md flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-purple-600"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Total Pending
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {grievances.length}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white shadow rounded-lg mb-6">
        <div className="px-6 py-4">
          <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
            <svg
              className="h-5 w-5 mr-2 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2a1 1 0 01-.293.707L13 14.414V17a1 1 0 01-.293.707l-2 2A1 1 0 0110 19v-4.586L2.293 6.707A1 1 0 012 6V4z"
              />
            </svg>
            Filters
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Search */}
            <div>
              <label
                htmlFor="search"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Search
              </label>
              <input
                type="text"
                id="search"
                placeholder="Search by ID, subject, student, admin..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 text-sm"
              />
            </div>

            {/* Campus Filter */}
            <div>
              <label
                htmlFor="campus"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Campus
              </label>
              <select
                id="campus"
                value={campusFilter}
                onChange={(e) => setCampusFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 text-sm text-gray-900"
              >
                <option value="all">All Campuses</option>
                {uniqueCampuses.map((campus) => (
                  <option key={campus} value={campus}>
                    {campus}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Results Summary */}
      <div className="mb-6">
        <p className="text-sm text-gray-600">
          Showing{" "}
          <span className="font-medium">{filteredGrievances.length}</span> of{" "}
          <span className="font-medium">{grievances.length}</span> pending
          grievances
        </p>
      </div>

      {/* Grievances List */}
      {filteredGrievances.length === 0 ? (
        <div className="bg-white shadow rounded-lg">
          <div className="text-center py-12">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">
              No pending grievances found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              All grievances are up to date or try adjusting your search
              criteria
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredGrievances.map((grievance) => (
            <div
              key={grievance.id}
              className={`bg-white shadow rounded-lg hover:shadow-md transition-shadow duration-200 ${getPriorityColor(
                grievance.adminstatus,
                grievance.createdat
              )}`}
            >
              <div className="p-6">
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between">
                  {/* Main Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="text-lg font-semibold text-gray-900 truncate">
                        {grievance.subject}
                      </h3>
                      <div className="flex items-center space-x-2">
                        <span
                          className={getStatusBadgeColor(grievance.adminstatus)}
                        >
                          {grievance.adminstatus}
                        </span>
                        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                          {getTimeSinceCreated(grievance.createdat)}
                        </span>
                      </div>
                    </div>

                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                      {grievance.description}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="font-medium text-gray-900">
                          Grievance ID:
                        </span>
                        <div className="text-indigo-600 font-mono">
                          {grievance.grievanceid}
                        </div>
                      </div>

                      <div>
                        <span className="font-medium text-gray-900">
                          Student:
                        </span>
                        <div className="text-gray-600">
                          {grievance.studentname}
                        </div>
                        <div className="text-xs text-gray-500">
                          {grievance.rollno}
                        </div>
                      </div>

                      <div>
                        <span className="font-medium text-gray-900">
                          Campus:
                        </span>
                        <div className="text-gray-600">
                          {grievance.campusname}
                        </div>
                      </div>

                      <div>
                        <span className="font-medium text-gray-900">
                          Assigned Admin:
                        </span>
                        <div className="text-gray-600 font-medium">
                          {grievance.lastrespondedby || "Not assigned"}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-gray-500">
                      <div>
                        <span className="font-medium">Created:</span>{" "}
                        {formatDate(grievance.createdat)}
                      </div>
                      <div>
                        <span className="font-medium">Last Updated:</span>{" "}
                        {formatDate(grievance.updatedat)}
                      </div>
                      <div>
                        <span className="font-medium">Issue Type:</span>{" "}
                        {grievance.issuetitle}
                      </div>
                    </div>

                    {/* Attachments Section */}
                    {grievance.hasattachments &&
                      grievance.attachments &&
                      grievance.attachments.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-gray-200">
                          <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
                            <Paperclip className="w-4 h-4" />
                            Attachments ({grievance.attachments.length})
                          </h4>
                          <div className="space-y-2">
                            {grievance.attachments.map((attachment: any) => (
                              <PDFViewer
                                key={attachment.attachment_id}
                                grievanceId={grievance.grievanceid}
                                filename={attachment.file_name}
                                fileSize={attachment.file_size}
                              />
                            ))}
                          </div>
                        </div>
                      )}
                  </div>

                  {/* Actions */}
                  <div className="mt-4 lg:mt-0 lg:ml-6 flex-shrink-0">
                    <div className="flex flex-col space-y-2">
                      <button
                        onClick={() =>
                          handleViewGrievance(grievance.grievanceid)
                        }
                        className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                      >
                        <svg
                          className="h-4 w-4 mr-2"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                          />
                        </svg>
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* View Details Modal */}
      {showDetailsModal && selectedGrievance && (
        <div
          className="fixed inset-0 bg-white bg-opacity-50 flex items-center justify-center p-4 z-50"
          style={{ backdropFilter: "blur(4px)" }}
        >
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              {/* Modal Header */}
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    Grievance Details
                  </h2>
                  <p className="text-sm text-gray-600 mt-1">
                    ID: {selectedGrievance.grievanceid}
                  </p>
                </div>
                <button
                  onClick={closeDetailsModal}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <svg
                    className="h-6 w-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              {/* Status Badge */}
              <div className="mb-6">
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    (selectedGrievance.adminstatus || "").toLowerCase() ===
                    "pending"
                      ? "bg-yellow-100 text-yellow-800"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {selectedGrievance.adminstatus || "Unknown"}
                </span>
              </div>

              {/* Grievance Information Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Subject
                    </label>
                    <p className="text-gray-900 bg-gray-50 p-3 rounded-md">
                      {selectedGrievance.subject || "N/A"}
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Student Name
                    </label>
                    <p className="text-gray-900 bg-gray-50 p-3 rounded-md">
                      {selectedGrievance.studentname || "N/A"}
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Roll Number
                    </label>
                    <p className="text-gray-900 bg-gray-50 p-3 rounded-md">
                      {selectedGrievance.rollno || "N/A"}
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Issue Type
                    </label>
                    <p className="text-gray-900 bg-gray-50 p-3 rounded-md">
                      {selectedGrievance.issuetitle || "N/A"}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Campus
                    </label>
                    <p className="text-gray-900 bg-gray-50 p-3 rounded-md">
                      {selectedGrievance.campusname || "N/A"}
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Submitted On
                    </label>
                    <p className="text-gray-900 bg-gray-50 p-3 rounded-md">
                      {selectedGrievance.createdat
                        ? new Date(
                            selectedGrievance.createdat
                          ).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "N/A"}
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Last Updated
                    </label>
                    <p className="text-gray-900 bg-gray-50 p-3 rounded-md">
                      {selectedGrievance.lastupdate
                        ? new Date(
                            selectedGrievance.lastupdate
                          ).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "N/A"}
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Has Attachments
                    </label>
                    <p className="text-gray-900 bg-gray-50 p-3 rounded-md">
                      {selectedGrievance.hasattachments ? "Yes" : "No"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <div className="bg-gray-50 p-4 rounded-md">
                  <p className="text-gray-900 whitespace-pre-wrap">
                    {selectedGrievance.description || "No description provided"}
                  </p>
                </div>
              </div>

              {/* Tracking Information */}
              {selectedGrievance.lastrespondedby && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">
                    Response History
                  </h3>
                  <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                    <p className="text-sm text-gray-700 mb-2">
                      <span className="font-medium">Last Responded By:</span>{" "}
                      {selectedGrievance.lastrespondedby}
                    </p>
                  </div>
                </div>
              )}

              {/* Admin Remark Section */}
              <div className="mt-6 pt-4 border-t">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Admin Remark/Solution
                </label>
                <textarea
                  value={remarkText}
                  onChange={(e) => setRemarkText(e.target.value)}
                  placeholder="Enter your thoughts, solution, or reason for the decision..."
                  rows={4}
                  className="w-full px-3 py-2 border text-gray-800 border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  disabled={isProcessingAction}
                />
                <p className="text-xs text-gray-500 mt-1">
                  This remark will be sent to the student along with your
                  decision.
                </p>
              </div>

              {/* Modal Footer */}
              <div className="mt-6 flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-3 pt-4 border-t">
                <button
                  onClick={closeDetailsModal}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors disabled:opacity-50"
                  disabled={isProcessingAction}
                >
                  Close
                </button>
                <button
                  onClick={handleRejectGrievance}
                  disabled={isProcessingAction}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {isProcessingAction ? (
                    <>
                      <svg
                        className="animate-spin h-4 w-4 mr-2"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Processing...
                    </>
                  ) : (
                    <>
                      <svg
                        className="h-4 w-4 mr-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                      Reject
                    </>
                  )}
                </button>
                <button
                  onClick={handleResolveGrievance}
                  disabled={isProcessingAction}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {isProcessingAction ? (
                    <>
                      <svg
                        className="animate-spin h-4 w-4 mr-2"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Processing...
                    </>
                  ) : (
                    <>
                      <svg
                        className="h-4 w-4 mr-2"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      Resolve
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
