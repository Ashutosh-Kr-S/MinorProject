"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";
import { GrievanceService } from "@/services/grievance.service";
import { Grievance } from "@/types/grievance";
import {
  ArrowLeft,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Eye,
  Calendar,
  FileText,
  Download,
  ArrowUpRight,
  RefreshCw,
  User,
  Building,
  Tag,
  MessageSquare,
  Paperclip,
  MapPin,
  Phone,
  Mail,
  Share2,
} from "lucide-react";
import Link from "next/link";

interface GrievanceDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function GrievanceDetailPage({
  params,
}: GrievanceDetailPageProps) {
  const { user, token, userType } = useAuth();
  const router = useRouter();
  const [grievance, setGrievance] = useState<Grievance | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Unwrap the params Promise
  const resolvedParams = React.use(params);

  useEffect(() => {
    if (token && userType === "student" && resolvedParams.id) {
      fetchGrievanceDetails();
    }
  }, [token, userType, resolvedParams.id]);

  const fetchGrievanceDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await GrievanceService.getGrievanceById(
        token!,
        resolvedParams.id
      );
      setGrievance(data);
    } catch (err) {
      console.error("Error fetching grievance details:", err);
      setError(
        err instanceof Error ? err.message : "Failed to fetch grievance details"
      );
    } finally {
      setLoading(false);
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "SUBMITTED":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "ACKNOWLEDGED":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "IN_PROGRESS":
        return "bg-orange-100 text-orange-800 border-orange-200";
      case "RESOLVED":
        return "bg-green-100 text-green-800 border-green-200";
      case "REJECTED":
        return "bg-red-100 text-red-800 border-red-200";
      case "REDIRECTED":
        return "bg-purple-100 text-purple-800 border-purple-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "SUBMITTED":
        return <Clock className="w-5 h-5" />;
      case "ACKNOWLEDGED":
        return <Eye className="w-5 h-5" />;
      case "IN_PROGRESS":
        return <RefreshCw className="w-5 h-5" />;
      case "RESOLVED":
        return <CheckCircle className="w-5 h-5" />;
      case "REJECTED":
        return <XCircle className="w-5 h-5" />;
      case "REDIRECTED":
        return <ArrowUpRight className="w-5 h-5" />;
      default:
        return <AlertCircle className="w-5 h-5" />;
    }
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12">
            <div className="flex items-center justify-center">
              <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mr-3" />
              <span className="text-lg text-gray-600">
                Loading grievance details...
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error && !grievance) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-red-50 border border-red-200 rounded-xl p-6">
            <div className="flex items-center">
              <XCircle className="w-6 h-6 text-red-600 mr-3" />
              <div>
                <h3 className="text-lg font-semibold text-red-800">
                  Error Loading Grievance
                </h3>
                <p className="text-red-700 mt-1">{error}</p>
                <div className="mt-4 space-x-3">
                  <button
                    onClick={fetchGrievanceDetails}
                    className="inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Try Again
                  </button>
                  <button
                    onClick={() => router.back()}
                    className="inline-flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Go Back
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!grievance) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Grievance Not Found
            </h3>
            <p className="text-gray-600 mb-6">
              The requested grievance could not be found.
            </p>
            <button
              onClick={() => router.back()}
              className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.back()}
                className="inline-flex items-center px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 mr-2" />
                Back
              </button>

              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    Grievance Details
                  </h1>
                  <p className="text-gray-600 text-sm">
                    ID: {grievance.issuse_id}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <button className="inline-flex items-center px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </button>

              <button
                onClick={fetchGrievanceDetails}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Main Grievance Info */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-8">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">
                  {grievance.subject}
                </h2>
                <div className="flex items-center space-x-3 mb-4">
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusStyle(
                      grievance.status
                    )}`}
                  >
                    {getStatusIcon(grievance.status)}
                    <span className="ml-2">
                      {grievance.status.replace("_", " ")}
                    </span>
                  </span>
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
                    <Tag className="w-4 h-4 mr-2" />
                    {grievance.issuse_type.replace("_", " ")}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="flex items-center text-gray-600">
                <User className="w-5 h-5 mr-3 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    Student ID
                  </p>
                  <p className="text-sm">{grievance.rollno}</p>
                </div>
              </div>

              <div className="flex items-center text-gray-600">
                <Building className="w-5 h-5 mr-3 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Campus</p>
                  <p className="text-sm">{grievance.campus}</p>
                </div>
              </div>

              <div className="flex items-center text-gray-600">
                <Calendar className="w-5 h-5 mr-3 text-gray-400" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Submitted</p>
                  <p className="text-sm">
                    {new Date(grievance.date).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="text-sm font-medium text-gray-900 mb-2">
                Description
              </h3>
              <p className="text-gray-700 whitespace-pre-wrap">
                {grievance.description}
              </p>
            </div>

            {grievance.attachment && (
              <div className="mt-4 flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center">
                  <Paperclip className="w-5 h-5 text-blue-600 mr-2" />
                  <span className="text-sm font-medium text-blue-900">
                    Attachments Available
                  </span>
                </div>
                <button className="inline-flex items-center px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors text-sm">
                  <Download className="w-4 h-4 mr-1" />
                  Download
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Timeline */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-8">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Clock className="w-5 h-5 mr-2" />
              Progress Timeline
            </h3>
          </div>
          <div className="p-6">
            {grievance.history && grievance.history.length > 0 ? (
              <div className="space-y-4">
                {grievance.history.map((item: any, index: number) => (
                  <div
                    key={item.id || index}
                    className="flex items-start space-x-4"
                  >
                    <div className="flex-shrink-0">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${getStatusStyle(
                          item.status
                        )} border-2`}
                      >
                        {getStatusIcon(item.status)}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-gray-900">
                          {item.action.replace("_", " ")}
                        </p>
                        <p className="text-sm text-gray-500">
                          {new Date(item.timestamp).toLocaleDateString(
                            "en-US",
                            {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            }
                          )}
                        </p>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        {item.description}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        By: {item.actor}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">
                No timeline data available
              </p>
            )}
          </div>
        </div>

        {/* Responses */}
        {grievance.responses && grievance.responses.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-8">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <MessageSquare className="w-5 h-5 mr-2" />
                Responses & Updates
              </h3>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {grievance.responses.map((response: any, index: number) => (
                  <div
                    key={response.id || index}
                    className="border border-gray-200 rounded-lg p-4"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-medium text-gray-900">
                          {response.respondent}
                        </span>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            response.type === "response"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-green-100 text-green-800"
                          }`}
                        >
                          {response.type}
                        </span>
                      </div>
                      <span className="text-sm text-gray-500">
                        {new Date(response.timestamp).toLocaleDateString(
                          "en-US",
                          {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          }
                        )}
                      </span>
                    </div>
                    <p className="text-gray-700 whitespace-pre-wrap">
                      {response.message}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Contact Information */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Phone className="w-5 h-5 mr-2" />
              Need Help?
            </h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Phone className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    Student Helpdesk
                  </p>
                  <a
                    href="tel:011-2659-1234"
                    className="text-sm text-blue-600 hover:text-blue-700"
                  >
                    011-2659-1234
                  </a>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <Mail className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    Support Email
                  </p>
                  <a
                    href="mailto:support@dseu.ac.in"
                    className="text-sm text-green-600 hover:text-green-700"
                  >
                    support@dseu.ac.in
                  </a>
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-start">
                <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 mr-3" />
                <div>
                  <p className="text-sm font-medium text-yellow-800">
                    Important Note
                  </p>
                  <p className="text-sm text-yellow-700 mt-1">
                    If your grievance is urgent or requires immediate attention,
                    please contact the helpdesk directly or visit the
                    administration office.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
