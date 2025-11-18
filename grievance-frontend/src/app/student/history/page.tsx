"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/hooks/useAuth";
import GrievanceService from "@/services/grievance.service";
import { MyGrievance, MyGrievancesApiResponse } from "@/types/grievance";
import PDFViewer from "@/components/student/PDFViewer";
import {
  FileText,
  RefreshCw,
  SortAsc,
  SortDesc,
  ChevronLeft,
  ChevronRight,
  XCircle,
  Calendar,
  Tag,
  MessageCircle,
  Paperclip,
  AlertCircle,
  CheckCircle,
  Clock,
  Eye,
  Filter,
  Search,
} from "lucide-react";

interface GrievanceFilters {
  searchQuery: string;
  status: string;
  issueType: string;
  hasAttachments: string;
}

export default function StudentHistoryPage() {
  const { user, token, userType } = useAuth();
  const [grievances, setGrievances] = useState<MyGrievance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<GrievanceFilters>({
    searchQuery: "",
    status: "",
    issueType: "",
    hasAttachments: "",
  });
  const [sortBy, setSortBy] = useState<"date" | "status" | "subject" | "type">(
    "date"
  );
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [showFilters, setShowFilters] = useState(false);
  const [pagination, setPagination] = useState({
    current_page: 1,
    per_page: 10,
    total_records: 0,
    total_pages: 1,
  });

  // Fetch grievances on component mount and when page changes
  useEffect(() => {
    fetchGrievances();
  }, [currentPage]);

  const fetchGrievances = async () => {
    if (!token) {
      setError("Authentication token not found");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const data: MyGrievancesApiResponse =
        await GrievanceService.getMyGrievances(
          token,
          currentPage,
          itemsPerPage
        );
      setGrievances(data.data.grievances);
      setPagination(data.data.pagination);
    } catch (err) {
      console.error("Error fetching grievances:", err);
      setError(
        err instanceof Error ? err.message : "Failed to fetch grievances"
      );
    } finally {
      setLoading(false);
    }
  };

  // Filter and search grievances
  const filteredGrievances = useMemo(() => {
    return grievances.filter((grievance) => {
      const matchesSearch =
        !searchQuery ||
        grievance.grievance_details.subject
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        grievance.grievance_details.grievance_id
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        grievance.grievance_details.description
          .toLowerCase()
          .includes(searchQuery.toLowerCase());

      const matchesStatus =
        !filters.status ||
        grievance.grievance_details.admin_status === filters.status;

      const matchesIssueType =
        !filters.issueType ||
        grievance.grievance_details.issue_type === filters.issueType;

      const matchesAttachments =
        !filters.hasAttachments ||
        grievance.grievance_details.has_attachments.toString() ===
          filters.hasAttachments;

      return (
        matchesSearch && matchesStatus && matchesIssueType && matchesAttachments
      );
    });
  }, [grievances, searchQuery, filters]);

  // Sort grievances
  const sortedGrievances = useMemo(() => {
    return [...filteredGrievances].sort((a, b) => {
      let aValue, bValue;

      switch (sortBy) {
        case "date":
          aValue = new Date(a.grievance_details.created_at).getTime();
          bValue = new Date(b.grievance_details.created_at).getTime();
          break;
        case "status":
          aValue = a.grievance_details.admin_status;
          bValue = b.grievance_details.admin_status;
          break;
        case "subject":
          aValue = a.grievance_details.subject.toLowerCase();
          bValue = b.grievance_details.subject.toLowerCase();
          break;
        case "type":
          aValue = a.grievance_details.issue_type;
          bValue = b.grievance_details.issue_type;
          break;
        default:
          return 0;
      }

      if (sortOrder === "asc") {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
  }, [filteredGrievances, sortBy, sortOrder]);

  const handleSort = (field: "date" | "status" | "subject" | "type") => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
  };

  const clearFilters = () => {
    setSearchQuery("");
    setFilters({
      searchQuery: "",
      status: "",
      issueType: "",
      hasAttachments: "",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "NEW":
        return "bg-blue-100 text-blue-800";
      case "ACKNOWLEDGED":
        return "bg-yellow-100 text-yellow-800";
      case "IN_PROGRESS":
        return "bg-orange-100 text-orange-800";
      case "RESOLVED":
        return "bg-green-100 text-green-800";
      case "REJECTED":
        return "bg-red-100 text-red-800";
      case "REDIRECTED":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "NEW":
        return <AlertCircle className="w-4 h-4" />;
      case "ACKNOWLEDGED":
      case "IN_PROGRESS":
        return <Clock className="w-4 h-4" />;
      case "RESOLVED":
        return <CheckCircle className="w-4 h-4" />;
      case "REJECTED":
        return <XCircle className="w-4 h-4" />;
      case "REDIRECTED":
        return <RefreshCw className="w-4 h-4" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (userType !== "student") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">
            Access Denied
          </h1>
          <p className="text-gray-600">
            This page is only accessible to students.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    My Grievances
                  </h1>
                  <p className="text-gray-600 text-sm">
                    Track and manage your submitted grievances
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={fetchGrievances}
                disabled={loading}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                <RefreshCw
                  className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`}
                />
                Refresh
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">
              Search & Filter
            </h2>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="inline-flex items-center px-3 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Filter className="w-4 h-4 mr-2" />
              {showFilters ? "Hide Filters" : "Show Filters"}
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search by subject, ID, or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500"
            />
          </div>

          {/* Filters */}
          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <select
                  value={filters.status}
                  onChange={(e) =>
                    setFilters({ ...filters, status: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                >
                  <option value="">All Statuses</option>
                  <option value="NEW">New</option>
                  <option value="ACKNOWLEDGED">Acknowledged</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="RESOLVED">Resolved</option>
                  <option value="REJECTED">Rejected</option>
                  <option value="REDIRECTED">Redirected</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Issue Type
                </label>
                <select
                  value={filters.issueType}
                  onChange={(e) =>
                    setFilters({ ...filters, issueType: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                >
                  <option value="">All Types</option>
                  <option value="Academic Issues - Course Related">
                    Academic - Course Related
                  </option>
                  <option value="Internet/WiFi Issues">
                    Internet/WiFi Issues
                  </option>
                  <option value="Hostel Issues">Hostel Issues</option>
                  <option value="Library Issues">Library Issues</option>
                  <option value="Fee Related Issues">Fee Related Issues</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Attachments
                </label>
                <select
                  value={filters.hasAttachments}
                  onChange={(e) =>
                    setFilters({ ...filters, hasAttachments: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                >
                  <option value="">All</option>
                  <option value="true">With Attachments</option>
                  <option value="false">Without Attachments</option>
                </select>
              </div>
            </div>
          )}

          {/* Clear Filters Button */}
          {(searchQuery ||
            filters.status ||
            filters.issueType ||
            filters.hasAttachments) && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <button
                onClick={clearFilters}
                className="inline-flex items-center px-3 py-2 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
              >
                <XCircle className="w-4 h-4 mr-2" />
                Clear All Filters
              </button>
            </div>
          )}
        </div>

        {/* Results Info */}
        <div className="flex items-center justify-between mb-6">
          <div className="text-sm text-gray-600">
            Showing {sortedGrievances.length} of {pagination.total_records}{" "}
            grievances
            {searchQuery && ` for "${searchQuery}"`}
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">Sort by:</span>
              <button
                onClick={() => handleSort("date")}
                className={`inline-flex items-center px-3 py-1 rounded-md text-sm ${
                  sortBy === "date"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                Date
                {sortBy === "date" &&
                  (sortOrder === "asc" ? (
                    <SortAsc className="w-4 h-4 ml-1" />
                  ) : (
                    <SortDesc className="w-4 h-4 ml-1" />
                  ))}
              </button>
              <button
                onClick={() => handleSort("status")}
                className={`inline-flex items-center px-3 py-1 rounded-md text-sm ${
                  sortBy === "status"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                Status
                {sortBy === "status" &&
                  (sortOrder === "asc" ? (
                    <SortAsc className="w-4 h-4 ml-1" />
                  ) : (
                    <SortDesc className="w-4 h-4 ml-1" />
                  ))}
              </button>
              <button
                onClick={() => handleSort("subject")}
                className={`inline-flex items-center px-3 py-1 rounded-md text-sm ${
                  sortBy === "subject"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                Subject
                {sortBy === "subject" &&
                  (sortOrder === "asc" ? (
                    <SortAsc className="w-4 h-4 ml-1" />
                  ) : (
                    <SortDesc className="w-4 h-4 ml-1" />
                  ))}
              </button>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12">
            <div className="flex items-center justify-center">
              <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mr-3" />
              <span className="text-lg text-gray-600">
                Loading grievances...
              </span>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-8">
            <div className="flex items-center">
              <XCircle className="w-6 h-6 text-red-600 mr-3" />
              <div>
                <h3 className="text-lg font-semibold text-red-800">
                  Error Loading Grievances
                </h3>
                <p className="text-red-700 mt-1">{error}</p>
                <button
                  onClick={fetchGrievances}
                  className="mt-3 inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Try Again
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Grievances List */}
        {!loading && !error && (
          <>
            {sortedGrievances.length === 0 ? (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
                <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  No Grievances Found
                </h3>
                <p className="text-gray-600 mb-6">
                  {searchQuery ||
                  filters.status ||
                  filters.issueType ||
                  filters.hasAttachments
                    ? "No grievances match your current filters."
                    : "You haven't submitted any grievances yet."}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {sortedGrievances.map((grievance) => (
                  <div
                    key={grievance.grievance_details.id}
                    className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900">
                            {grievance.grievance_details.subject}
                          </h3>
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                              grievance.grievance_details.admin_status
                            )}`}
                          >
                            {getStatusIcon(
                              grievance.grievance_details.admin_status
                            )}
                            <span className="ml-1">
                              {grievance.grievance_details.admin_status}
                            </span>
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">
                          ID: {grievance.grievance_details.grievance_id}
                        </p>
                        <p className="text-gray-700 mb-4 line-clamp-2">
                          {grievance.grievance_details.description}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div className="flex items-center text-sm text-gray-600">
                        <Tag className="w-4 h-4 mr-2" />
                        <span>{grievance.grievance_details.issue_type}</span>
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <Calendar className="w-4 h-4 mr-2" />
                        <span>
                          {formatDate(grievance.grievance_details.created_at)}
                        </span>
                      </div>
                      {/* <div className="flex items-center text-sm text-gray-600">
                        <MessageCircle className="w-4 h-4 mr-2" />
                        <span>{grievance.response_count} responses</span>
                      </div> */}
                      {grievance.grievance_details.has_attachments && (
                        <div className="flex items-center text-sm text-blue-600">
                          <Paperclip className="w-4 h-4 mr-2" />
                          <span>{grievance.attachment_count || 0} attachment(s)</span>
                        </div>
                      )}
                    </div>

                    {/* Attachments Section */}
                    {grievance.attachments && grievance.attachments.length > 0 && (
                      <div className="mb-4">
                        <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                          <Paperclip className="w-4 h-4" />
                          Attachments ({grievance.attachments.length})
                        </h4>
                        <div className="space-y-2">
                          {grievance.attachments.map((attachment: any) => (
                            <PDFViewer
                              key={attachment.attachment_id}
                              grievanceId={grievance.grievance_details.grievance_id}
                              filename={attachment.file_name}
                              fileSize={attachment.file_size}
                            />
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="bg-gray-50 rounded-lg p-3 mb-4">
                      <p className="text-sm text-gray-700">
                        <strong>Latest Response:</strong>{" "}
                        {grievance.latest_response}
                      </p>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="text-xs text-gray-500">
                        Updated:{" "}
                        {formatDate(grievance.grievance_details.updated_at)}
                      </div>
                      <button className="inline-flex items-center px-3 py-1.5 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors">
                        <Eye className="w-4 h-4 mr-1" />
                        View Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Pagination */}
            {pagination.total_pages > 1 && (
              <div className="mt-8 flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  Page {pagination.current_page} of {pagination.total_pages}
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4 mr-1" />
                    Previous
                  </button>

                  <div className="flex items-center space-x-1">
                    {Array.from(
                      { length: Math.min(5, pagination.total_pages) },
                      (_, i) => {
                        const pageNum = i + 1;
                        return (
                          <button
                            key={pageNum}
                            onClick={() => setCurrentPage(pageNum)}
                            className={`px-3 py-2 rounded-lg text-sm font-medium ${
                              currentPage === pageNum
                                ? "bg-blue-600 text-white"
                                : "text-gray-700 hover:bg-gray-100"
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      }
                    )}
                  </div>

                  <button
                    onClick={() =>
                      setCurrentPage(
                        Math.min(pagination.total_pages, currentPage + 1)
                      )
                    }
                    disabled={currentPage === pagination.total_pages}
                    className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
