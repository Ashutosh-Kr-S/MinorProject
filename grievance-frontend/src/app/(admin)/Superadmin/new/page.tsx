"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { SuperAdminGrievance } from "@/types/grievance";
import { GrievanceService } from "@/services/grievance.service";
import { useAuth } from "@/hooks/useAuth";
import AdminAttachmentList from "@/components/admin/AdminAttachmentList";
import PDFViewer from "@/components/student/PDFViewer";
import { Paperclip } from "lucide-react";

export default function SuperAdminGrievancesPage() {
  const { user } = useAuth();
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
  const [pendingUpdates, setPendingUpdates] = useState<Set<number>>(new Set());
  const [remarkText, setRemarkText] = useState("");
  const [isProcessingAction, setIsProcessingAction] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const router = useRouter();

  // Get unique campuses for filter
  const uniqueCampuses = Array.from(
    new Set(grievances.map((g) => g.campusname))
  ).filter(Boolean);

  const fetchGrievances = async (page: number = currentPage) => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      if (!token) {
        alert("Authentication required");
        router.push("/login");
        return;
      }

      // First, get all grievances to filter for NEW status and calculate pagination
      const allGrievances = await GrievanceService.getAllGrievances(token);
      console.log(
        "getAllGrievances API response - total fetched:",
        allGrievances.length
      );

      // Filter to only show NEW grievances
      const newGrievances = allGrievances.filter(
        (grievance) => (grievance.adminstatus || "").toUpperCase() === "NEW"
      );

      // Calculate pagination for NEW grievances
      const totalNewGrievances = newGrievances.length;
      const calculatedTotalPages = Math.ceil(totalNewGrievances / perPage);
      const startIndex = (page - 1) * perPage;
      const endIndex = startIndex + perPage;
      const paginatedGrievances = newGrievances.slice(startIndex, endIndex);

      setGrievances(paginatedGrievances);
      setFilteredGrievances(paginatedGrievances);
      setTotalRecords(totalNewGrievances);
      setTotalPages(calculatedTotalPages);
      setCurrentPage(page);

      console.log("New grievances loaded successfully:", {
        totalFetched: allGrievances.length,
        newGrievancesCount: totalNewGrievances,
        currentPage: page,
        totalPages: calculatedTotalPages,
        displayedCount: paginatedGrievances.length,
        sample: paginatedGrievances[0]
          ? {
              id: paginatedGrievances[0].grievanceid,
              hasAttachments: paginatedGrievances[0].hasattachments,
              attachmentCount: paginatedGrievances[0].attachment_count,
              attachments: paginatedGrievances[0].attachments,
            }
          : null,
      });
    } catch (error) {
      console.error("Error fetching grievances:", error);
      alert("Failed to fetch grievances");
      setGrievances([]);
      setFilteredGrievances([]);
      setTotalRecords(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGrievances();
  }, []);

  // Filter grievances based on search term and campus (only NEW grievances are loaded)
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

  const getStatusBadgeColor = (status: string | null | undefined) => {
    if (!status) {
      return "bg-gray-100 text-gray-800 border border-gray-200 px-2 py-1 rounded-full text-xs font-medium";
    }

    switch (status.toUpperCase()) {
      case "NEW":
        return "bg-blue-100 text-blue-800 border border-blue-200 px-2 py-1 rounded-full text-xs font-medium";
      case "ACKNOWLEDGED":
        return "bg-yellow-100 text-yellow-800 border border-yellow-200 px-2 py-1 rounded-full text-xs font-medium";
      case "IN_PROGRESS":
        return "bg-orange-100 text-orange-800 border border-orange-200 px-2 py-1 rounded-full text-xs font-medium";
      case "RESOLVED":
        return "bg-green-100 text-green-800 border border-green-200 px-2 py-1 rounded-full text-xs font-medium";
      case "REJECTED":
        return "bg-red-100 text-red-800 border border-red-200 px-2 py-1 rounded-full text-xs font-medium";
      case "REDIRECTED":
        return "bg-purple-100 text-purple-800 border border-purple-200 px-2 py-1 rounded-full text-xs font-medium";
      default:
        return "bg-gray-100 text-gray-800 border border-gray-200 px-2 py-1 rounded-full text-xs font-medium";
    }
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

  const handleViewGrievance = (grievance: SuperAdminGrievance) => {
    setSelectedGrievance(grievance);
    setShowDetailsModal(true);
  };

  const closeDetailsModal = () => {
    setShowDetailsModal(false);
    setSelectedGrievance(null);
    setRemarkText("");
    setIsProcessingAction(false);
  };

  const handleChangeToPending = async (grievance: SuperAdminGrievance) => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Authentication required");
      return;
    }

    // Add to pending updates
    setPendingUpdates((prev) => new Set(prev).add(grievance.id));

    try {
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
      if (!baseUrl) {
        throw new Error("Base URL is not configured");
      }

      const requestBody = {
        grievanceId: grievance.grievanceid,
        responseText:
          "Your grievance is currently under review. We are gathering information and will provide an update within 2-3 business days.",
        adminStatus: "PENDING",
        studentStatus: "UNDER_REVIEW",
        responseBy: user && user.type === "admin" ? user.id : "admin",
        isRedirect: false,
        hasAttachments: true,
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
      console.log("Status updated successfully:", result);

      // Refresh the grievances list to reflect changes
      await fetchGrievances(currentPage);

      alert("Grievance status updated to pending successfully!");
    } catch (error) {
      console.error("Error updating grievance status:", error);
      alert(
        `Error updating status: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    } finally {
      // Remove from pending updates
      setPendingUpdates((prev) => {
        const newSet = new Set(prev);
        newSet.delete(grievance.id);
        return newSet;
      });
    }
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
      await fetchGrievances(currentPage);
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
      await fetchGrievances(currentPage);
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
          <span className="text-gray-600">Loading grievances...</span>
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
            <h1 className="text-3xl font-bold text-gray-900">New Grievances</h1>
            <p className="mt-2 text-sm text-gray-600">
              Review and manage newly submitted grievances requiring attention
            </p>
          </div>
          <div className="mt-4 sm:mt-0">
            <button
              onClick={() => fetchGrievances(currentPage)}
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                placeholder="Search by ID, subject, student name, or roll number..."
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
          <span className="font-medium">
            {totalRecords === 0 ? 0 : (currentPage - 1) * perPage + 1}
          </span>{" "}
          -{" "}
          <span className="font-medium">
            {Math.min(currentPage * perPage, totalRecords)}
          </span>{" "}
          of <span className="font-medium">{totalRecords}</span> grievances
          {totalPages > 1 && (
            <span className="ml-2 text-xs text-gray-500">
              (Page {currentPage} of {totalPages})
            </span>
          )}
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
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">
              No grievances found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Try adjusting your search criteria or refresh the page
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredGrievances.map((grievance) => (
            <div
              key={grievance.id}
              className="bg-white shadow rounded-lg hover:shadow-md transition-shadow duration-200"
            >
              <div className="p-6">
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between">
                  {/* Main Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="text-lg font-semibold text-gray-900 truncate">
                        {grievance.subject}
                      </h3>
                      <span
                        className={getStatusBadgeColor(grievance.adminstatus)}
                      >
                        {grievance.adminstatus}
                      </span>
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
                          Issue Type:
                        </span>
                        <div className="text-gray-600">
                          {grievance.issuetitle}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-gray-500">
                      <div>
                        <span className="font-medium">Created:</span>{" "}
                        {formatDate(grievance.createdat)}
                      </div>
                      <div>
                        <span className="font-medium">Updated:</span>{" "}
                        {formatDate(grievance.updatedat)}
                      </div>
                      <div>
                        <span className="font-medium">Last Response:</span>{" "}
                        {grievance.lastrespondedby}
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
                  <div className="mt-4 lg:mt-0 lg:ml-6 flex-shrink-0 space-y-2 lg:space-y-0 lg:space-x-3 lg:flex">
                    <button
                      onClick={() => handleChangeToPending(grievance)}
                      disabled={pendingUpdates.has(grievance.id)}
                      className="inline-flex items-center px-4 py-2 border border-orange-300 shadow-sm text-sm font-medium rounded-md text-orange-700 bg-orange-50 hover:bg-orange-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 disabled:opacity-50 disabled:cursor-not-allowed w-full lg:w-auto justify-center"
                    >
                      {pendingUpdates.has(grievance.id) ? (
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
                          Updating...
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
                              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                          Mark Pending
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => handleViewGrievance(grievance)}
                      className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 w-full lg:w-auto justify-center"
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
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6 mt-6 rounded-lg shadow">
          <div className="flex-1 flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <label
                htmlFor="perPage"
                className="text-sm font-medium text-gray-700"
              >
                Items per page:
              </label>
              <select
                id="perPage"
                value={perPage}
                onChange={(e) => {
                  const newPerPage = parseInt(e.target.value);
                  setPerPage(newPerPage);
                  setCurrentPage(1);
                  fetchGrievances(1);
                }}
                className="border border-gray-300 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => fetchGrievances(1)}
                disabled={currentPage === 1 || loading}
                className="relative inline-flex items-center px-2 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed rounded-l-md"
              >
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 19l-7-7 7-7m8 14l-7-7 7-7"
                  />
                </svg>
              </button>

              <button
                onClick={() => fetchGrievances(currentPage - 1)}
                disabled={currentPage === 1 || loading}
                className="relative inline-flex items-center px-2 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
              </button>

              <div className="flex items-center space-x-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }

                  return (
                    <button
                      key={pageNum}
                      onClick={() => fetchGrievances(pageNum)}
                      disabled={loading}
                      className={`relative inline-flex items-center px-3 py-2 border text-sm font-medium disabled:cursor-not-allowed ${
                        currentPage === pageNum
                          ? "z-10 bg-indigo-50 border-indigo-500 text-indigo-600"
                          : "bg-white border-gray-300 text-gray-500 hover:bg-gray-50"
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => fetchGrievances(currentPage + 1)}
                disabled={currentPage === totalPages || loading}
                className="relative inline-flex items-center px-2 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </button>

              <button
                onClick={() => fetchGrievances(totalPages)}
                disabled={currentPage === totalPages || loading}
                className="relative inline-flex items-center px-2 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed rounded-r-md"
              >
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 5l7 7-7 7M5 5l7 7-7 7"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Grievance Details Modal */}
      {showDetailsModal && selectedGrievance && (
        <div className="fixed inset-0 backdrop-blur-sm bg-white bg-opacity-80 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-2/3 xl:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              {/* Modal Header */}
              <div className="flex items-center justify-between pb-4 border-b">
                <h3 className="text-lg font-semibold text-gray-900">
                  Grievance Details
                </h3>
                <button
                  onClick={closeDetailsModal}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <svg
                    className="w-6 h-6"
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

              {/* Modal Content */}
              <div className="mt-6 space-y-6">
                {/* Basic Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Grievance ID
                    </label>
                    <p className="text-sm text-indigo-600 font-mono bg-gray-50 p-2 rounded">
                      {selectedGrievance.grievanceid}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Status
                    </label>
                    <span
                      className={getStatusBadgeColor(
                        selectedGrievance.adminstatus
                      )}
                    >
                      {selectedGrievance.adminstatus}
                    </span>
                  </div>
                </div>

                {/* Student Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Student Name
                    </label>
                    <p className="text-sm text-gray-900">
                      {selectedGrievance.studentname}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Roll Number
                    </label>
                    <p className="text-sm text-gray-900">
                      {selectedGrievance.rollno}
                    </p>
                  </div>
                </div>

                {/* Campus and Issue Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Campus
                    </label>
                    <p className="text-sm text-gray-900">
                      {selectedGrievance.campusname}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Issue Type
                    </label>
                    <p className="text-sm text-gray-900">
                      {selectedGrievance.issuetitle}
                    </p>
                  </div>
                </div>

                {/* Subject and Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Subject
                  </label>
                  <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded">
                    {selectedGrievance.subject}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded min-h-20">
                    {selectedGrievance.description}
                  </p>
                </div>

                {/* Timestamps */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Created At
                    </label>
                    <p className="text-sm text-gray-900">
                      {formatDate(selectedGrievance.createdat)}
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Last Updated
                    </label>
                    <p className="text-sm text-gray-900">
                      {formatDate(selectedGrievance.updatedat)}
                    </p>
                  </div>
                </div>

                {/* Last Responded By */}
                {selectedGrievance.lastrespondedby && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Last Responded By
                    </label>
                    <p className="text-sm text-gray-900">
                      {selectedGrievance.lastrespondedby}
                    </p>
                  </div>
                )}
              </div>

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
function fetchAttachments(grievanceid: string) {
  throw new Error("Function not implemented.");
}
