"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { SuperAdminGrievance } from "@/types/grievance";
import { GrievanceService } from "@/services/grievance.service";
import { useAuth } from "@/hooks/useAuth";
import AdminAttachmentList from "@/components/admin/AdminAttachmentList";

export default function ResolvedGrievancesPage() {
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
  const router = useRouter();
  const { user } = useAuth();

  // Get unique campuses for filter
  const uniqueCampuses = Array.from(
    new Set(grievances.map((g) => g.campusname))
  ).filter(Boolean);

  // Define resolved statuses
  const resolvedStatuses = ["RESOLVED"];

  const fetchResolvedGrievances = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      if (!token) {
        alert("Authentication required");
        router.push("/login");
        return;
      }

      const allGrievances = await GrievanceService.getAllGrievances(token);
      // Filter only resolved grievances with null safety
      const resolvedGrievances = allGrievances.filter((grievance) =>
        resolvedStatuses.includes((grievance.adminstatus || "").toUpperCase())
      );

      setGrievances(resolvedGrievances);
      setFilteredGrievances(resolvedGrievances);
      console.log("Resolved grievances loaded successfully");
    } catch (error) {
      console.error("Error fetching resolved grievances:", error);
      alert("Failed to fetch resolved grievances");
      setGrievances([]);
      setFilteredGrievances([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResolvedGrievances();
  }, []);

  // Filter grievances based on search term and campus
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
        (grievance) =>
          (grievance.campusname || "").toLowerCase() ===
          campusFilter.toLowerCase()
      );
    }

    setFilteredGrievances(filtered);
  }, [grievances, searchTerm, campusFilter]);

  const getStatusBadgeColor = (status: string | null | undefined) => {
    if (!status) {
      return "bg-gray-100 text-gray-800 border border-gray-200 px-2 py-1 rounded-full text-xs font-medium";
    }

    switch (status.toUpperCase()) {
      case "RESOLVED":
        return "bg-green-100 text-green-800 border border-green-200 px-2 py-1 rounded-full text-xs font-medium";
      case "NEW":
        return "bg-blue-100 text-blue-800 border border-blue-200 px-2 py-1 rounded-full text-xs font-medium";
      case "ACKNOWLEDGED":
        return "bg-yellow-100 text-yellow-800 border border-yellow-200 px-2 py-1 rounded-full text-xs font-medium";
      case "IN_PROGRESS":
        return "bg-orange-100 text-orange-800 border border-orange-200 px-2 py-1 rounded-full text-xs font-medium";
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
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex items-center space-x-2">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600"></div>
          <span className="text-gray-600">Loading resolved grievances...</span>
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
              Resolved Grievances
            </h1>
            <p className="mt-2 text-sm text-gray-600">
              View all resolved grievances and their resolution details
            </p>
          </div>
          <div className="mt-4 sm:mt-0">
            <button
              onClick={fetchResolvedGrievances}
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
            Search & Filters
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search
              </label>
              <input
                type="text"
                placeholder="Search by ID, subject, student name, roll number..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-900"
              />
            </div>

            {/* Campus Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Campus
              </label>
              <select
                value={campusFilter}
                onChange={(e) => setCampusFilter(e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-900"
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

          {/* Summary */}
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">
                Showing{" "}
                <span className="font-medium">{filteredGrievances.length}</span>{" "}
                of <span className="font-medium">{grievances.length}</span>{" "}
                resolved grievances
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Grievances */}
      {filteredGrievances.length === 0 ? (
        <div className="bg-white shadow rounded-lg p-8 text-center">
          <div className="text-gray-400 mb-4">
            <svg
              className="mx-auto h-12 w-12"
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
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No resolved grievances found
          </h3>
          <p className="text-gray-600">
            {searchTerm || campusFilter !== "all"
              ? "Try adjusting your search criteria or filters."
              : "There are no resolved grievances at the moment."}
          </p>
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
                        {grievance.createdat
                          ? new Date(grievance.createdat).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                                year: "2-digit",
                              }
                            )
                          : "N/A"}
                      </div>
                      <div>
                        <span className="font-medium">Resolved:</span>{" "}
                        {grievance.lastupdate
                          ? new Date(grievance.lastupdate).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                                year: "2-digit",
                              }
                            )
                          : "N/A"}
                      </div>
                      <div>
                        <span className="font-medium">Resolved by:</span>{" "}
                        {grievance.lastrespondedby || "N/A"}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex-shrink-0 ml-6 mt-4 lg:mt-0">
                    <div className="flex flex-col space-y-2">
                      <button
                        onClick={() => handleViewGrievance(grievance)}
                        className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-xs font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                      >
                        <svg
                          className="h-3 w-3 mr-1"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 12a3 3 0 11-6 0 3 3 0 616 0z"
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
          className="fixed inset-0 bg-white bg-opacity-80 flex items-center justify-center p-4 z-50"
          style={{ backdropFilter: "blur(4px)" }}
        >
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              {/* Modal Header */}
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    Resolved Grievance Details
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
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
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
                        ? formatDate(selectedGrievance.createdat)
                        : "N/A"}
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Resolved On
                    </label>
                    <p className="text-gray-900 bg-gray-50 p-3 rounded-md">
                      {selectedGrievance.lastupdate
                        ? formatDate(selectedGrievance.lastupdate)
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

              {/* Resolution Information */}
              {selectedGrievance.lastrespondedby && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">
                    Resolution Details
                  </h3>
                  <div className="bg-green-50 border border-green-200 rounded-md p-4">
                    <p className="text-sm text-gray-700 mb-2">
                      <span className="font-medium">Resolved By:</span>{" "}
                      {selectedGrievance.lastrespondedby}
                    </p>
                    <p className="text-sm text-gray-700">
                      <span className="font-medium">Resolution Date:</span>{" "}
                      {selectedGrievance.lastupdate
                        ? formatDate(selectedGrievance.lastupdate)
                        : "N/A"}
                    </p>
                  </div>
                </div>
              )}

              {/* Modal Footer */}
              <div className="mt-6 flex justify-end pt-4 border-t">
                <button
                  onClick={closeDetailsModal}
                  className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
