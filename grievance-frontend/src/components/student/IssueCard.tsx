import React from "react";
import { Issue } from "@/types/grievance-types";
import { Calendar, Tag, FileText, Shield, Clock } from "lucide-react";

interface IssueCardProps {
  issue: Issue;
}

const IssueCard: React.FC<IssueCardProps> = ({ issue }) => {
  const getCategoryStyle = (category: string) => {
    switch (category) {
      case "ACADEMIC":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "NON_ACADEMIC":
        return "bg-green-100 text-green-800 border-green-200";
      case "EXAMINATION":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "EXAM":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "OTHER":
        return "bg-orange-100 text-orange-800 border-orange-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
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

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-all duration-200 p-6">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center space-x-3 mb-2">
            <span className="text-sm font-medium text-gray-600">
              Issue Code: #{issue.IssueCode}
            </span>
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getCategoryStyle(
                issue.Category
              )}`}
            >
              <Tag className="w-3 h-3 mr-1" />
              {issue.Category.replace("_", " ")}
            </span>
          </div>

          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {issue.IssueTitle}
          </h3>

          <div className="flex items-center space-x-4 text-sm text-gray-600 mb-4">
            <div className="flex items-center">
              <Shield className="w-4 h-4 mr-1" />
              {issue.IssueLevel.replace("_", " ")}
            </div>
            <div className="flex items-center">
              <Calendar className="w-4 h-4 mr-1" />
              Created: {formatDate(issue.CreatedAt)}
            </div>
            {issue.UpdatedAt !== issue.CreatedAt && (
              <div className="flex items-center">
                <Clock className="w-4 h-4 mr-1" />
                Updated: {formatDate(issue.UpdatedAt)}
              </div>
            )}
          </div>

          {issue.RequiredAttachments &&
            issue.RequiredAttachments.length > 0 && (
              <div className="mb-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                  <FileText className="w-4 h-4 mr-1" />
                  Required Attachments:
                </h4>
                <div className="flex flex-wrap gap-2">
                  {issue.RequiredAttachments.map((attachment, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-700 border border-gray-200"
                    >
                      {attachment.replace("_", " ")}
                    </span>
                  ))}
                </div>
              </div>
            )}
        </div>

        <div className="flex flex-col items-end space-y-2">
          <span
            className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
              issue.IsActive
                ? "bg-green-100 text-green-800 border border-green-200"
                : "bg-red-100 text-red-800 border border-red-200"
            }`}
          >
            {issue.IsActive ? "Active" : "Inactive"}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <div className="text-xs text-gray-500">Issue ID: {issue.Id}</div>
        <button className="inline-flex items-center px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors">
          View Details
        </button>
      </div>
    </div>
  );
};

export default IssueCard;
