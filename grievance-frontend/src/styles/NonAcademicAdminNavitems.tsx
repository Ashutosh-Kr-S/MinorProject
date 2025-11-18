import {
  LayoutDashboard,
  FilePlus,
  Clock,
  CheckCircle,
  Eye,
  XCircle,
  LogOut,
  Users,
} from "lucide-react";

export const NonAcademicNavItems = [
  {
    title: "Dashboard",
    href: "/Non-Academic/dashboard",
    icon: <LayoutDashboard className="w-5 h-5" />,
    position: "top",
  },
  {
    title: "New Grievance",
    href: "/Non-Academic/new",
    icon: <FilePlus className="w-5 h-5" />,
    position: "top",
  },
  {
    title: "Pending Grievance",
    href: "/Non-Academic/pending",
    icon: <Clock className="w-5 h-5" />,
    position: "top",
  },
  {
    title: "Resolve Grievance",
    href: "/Non-Academic/resolve",
    icon: <CheckCircle className="w-5 h-5" />,
    position: "top",
  },
  {
    title: "Reject Grievance",
    href: "/Non-Academic/reject",
    icon: <XCircle className="w-5 h-5" />,
    position: "top",
  },
  {
    title: "Logout",
    href: "/logout",
    icon: <LogOut className="w-5 h-5" />,
    position: "top",
  },
];
