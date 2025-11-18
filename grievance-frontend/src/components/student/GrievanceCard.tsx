import React from "react";
import Link from "next/link";
import {
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Eye,
  Calendar,
  Download,
  ArrowUpRight,
  RefreshCw,
  User,
  Building,
  Tag,
} from "lucide-react";
import { Grievance } from "@/types/grievance";

interface GrievanceCardProps {
  grievance: Grievance;
}

export default function GrievanceCard({ grievance }: GrievanceCardProps) {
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
        return <Clock className="w-4 h-4" />;
      case "ACKNOWLEDGED":
        return <Eye className="w-4 h-4" />;
      case "IN_PROGRESS":
        return <RefreshCw className="w-4 h-4" />;
      case "RESOLVED":
        return <CheckCircle className="w-4 h-4" />;
      case "REJECTED":
        return <XCircle className="w-4 h-4" />;
      case "REDIRECTED":
        return <ArrowUpRight className="w-4 h-4" />;
      default:
        return <AlertCircle className="w-4 h-4" />;
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-3">
            <h3 className="text-lg font-semibold text-gray-900">
              {grievance.subject}
            </h3>
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusStyle(
                grievance.status
              )}`}
            >
              {getStatusIcon(grievance.status)}
              <span className="ml-1">{grievance.status.replace("_", " ")}</span>
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
              <Tag className="w-3 h-3 mr-1" />
              {grievance.issuse_type.replace("_", " ")}
            </span>
          </div>

          <p className="text-gray-600 mb-4 line-clamp-2">
            {grievance.description}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
            <div className="flex items-center text-gray-600">
              <User className="w-4 h-4 mr-2" />
              <span className="font-medium">ID:</span>
              <span className="ml-1">{grievance.issuse_id}</span>
            </div>
            <div className="flex items-center text-gray-600">
              <Building className="w-4 h-4 mr-2" />
              <span className="font-medium">Campus:</span>
              <span className="ml-1 truncate">{grievance.campus}</span>
            </div>
            <div className="flex items-center text-gray-600">
              <Calendar className="w-4 h-4 mr-2" />
              <span className="font-medium">Submitted:</span>
              <span className="ml-1">
                {new Date(grievance.date).toLocaleDateString()}
              </span>
            </div>
            <div className="flex items-center text-gray-600">
              <Clock className="w-4 h-4 mr-2" />
              <span className="font-medium">Updated:</span>
              <span className="ml-1">
                {grievance.updatedAt
                  ? new Date(grievance.updatedAt).toLocaleDateString()
                  : "N/A"}
              </span>
            </div>
          </div>

          {grievance.attachment && (
            <div className="mt-3 flex items-center text-blue-600 text-sm">
              <Download className="w-4 h-4 mr-1" />
              <span>Has attachments</span>
            </div>
          )}
        </div>

        <div className="flex flex-col space-y-2 ml-6">
          <Link
            href={`/student/grievance/${grievance.issuse_id}`}
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
          >
            <Eye className="w-4 h-4 mr-2" />
            View Details
          </Link>

          {grievance.status === "RESOLVED" && (
            <button className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm">
              <Download className="w-4 h-4 mr-2" />
              Download
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
