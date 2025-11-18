import React from "react";
import { Issue } from "@/types/grievance-types";
import {
  BookOpen,
  Building,
  GraduationCap,
  Activity,
  AlertCircle,
} from "lucide-react";

interface IssueStatsProps {
  issues: Issue[];
}

const IssueStats: React.FC<IssueStatsProps> = ({ issues }) => {
  const stats = {
    total: issues.length,
    academic: issues.filter((issue) => issue.Category === "ACADEMIC").length,
    exam: issues.filter((issue) => issue.Category === "EXAM").length,
    other: issues.filter((issue) => issue.Category === "OTHER").length,
    nonAcademic: issues.filter((issue) => issue.Category === "NON_ACADEMIC")
      .length,
    examination: issues.filter((issue) => issue.Category === "EXAMINATION")
      .length,
    active: issues.filter((issue) => issue.IsActive).length,
    inactive: issues.filter((issue) => !issue.IsActive).length,
  };

  const statCards = [
    {
      label: "Total Issues",
      value: stats.total,
      icon: BookOpen,
      color: "bg-blue-500",
      bgColor: "bg-blue-50",
      textColor: "text-blue-700",
    },
    {
      label: "Academic",
      value: stats.academic,
      icon: GraduationCap,
      color: "bg-green-500",
      bgColor: "bg-green-50",
      textColor: "text-green-700",
    },
    {
      label: "Exam",
      value: stats.exam,
      icon: AlertCircle,
      color: "bg-purple-500",
      bgColor: "bg-purple-50",
      textColor: "text-purple-700",
    },
    {
      label: "Other",
      value: stats.other,
      icon: Building,
      color: "bg-orange-500",
      bgColor: "bg-orange-50",
      textColor: "text-orange-700",
    },
    {
      label: "Active",
      value: stats.active,
      icon: Activity,
      color: "bg-emerald-500",
      bgColor: "bg-emerald-50",
      textColor: "text-emerald-700",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
      {statCards.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <div
            key={index}
            className={`${stat.bgColor} rounded-xl p-6 border border-gray-200`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 mb-1">
                  {stat.label}
                </p>
                <p className={`text-2xl font-bold ${stat.textColor}`}>
                  {stat.value}
                </p>
              </div>
              <div className={`${stat.color} rounded-lg p-3`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default IssueStats;
