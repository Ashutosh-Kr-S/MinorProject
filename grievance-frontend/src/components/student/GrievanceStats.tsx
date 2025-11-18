import React from "react";
import { FileText, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { Grievance } from "@/types/grievance";

interface GrievanceStatsProps {
  grievances: Grievance[];
}

export default function GrievanceStats({ grievances }: GrievanceStatsProps) {
  const totalGrievances = grievances.length;
  const resolvedCount = grievances.filter(
    (g) => g.status === "RESOLVED"
  ).length;
  const inProgressCount = grievances.filter(
    (g) => g.status === "IN_PROGRESS"
  ).length;
  const pendingCount = grievances.filter((g) =>
    ["SUBMITTED", "ACKNOWLEDGED"].includes(g.status)
  ).length;

  const stats = [
    {
      title: "Total Grievances",
      value: totalGrievances,
      icon: FileText,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "Resolved",
      value: resolvedCount,
      icon: CheckCircle,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      title: "In Progress",
      value: inProgressCount,
      icon: Clock,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
    },
    {
      title: "Pending",
      value: pendingCount,
      icon: AlertCircle,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      {stats.map((stat, index) => (
        <div
          key={index}
          className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">{stat.title}</p>
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
            </div>
            <div className={`p-3 rounded-lg ${stat.bgColor}`}>
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
