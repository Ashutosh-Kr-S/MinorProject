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

export const AcademicNavItems = [
  {
    title: "Dashboard",
    href: "/Academic/dashboard",
    icon: <LayoutDashboard className="w-5 h-5" />,
    position: "top",
  },
  {
    title: "New Grievance",
    href: "/Academic/new",
    icon: <FilePlus className="w-5 h-5" />,
    position: "top",
  },
  {
    title: "Pending Grievance",
    href: "/Academic/pending",
    icon: <Clock className="w-5 h-5" />,
    position: "top",
  },
  {
    title: "Resolve Grievance",
    href: "/Academic/resolve",
    icon: <CheckCircle className="w-5 h-5" />,
    position: "top",
  },
  {
    title: "Reject Grievance",
    href: "/Academic/reject",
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
