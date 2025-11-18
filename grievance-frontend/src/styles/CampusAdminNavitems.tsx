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

export const CampusNavItems = [
  {
    title: "Dashboard",
    href: "/campusAdmin/dashboard",
    icon: <LayoutDashboard className="w-5 h-5" />,
    position: "top",
  },
  {
    title: "Pending Grievance",
    href: "/campusAdmin/pending",
    icon: <Clock className="w-5 h-5" />,
    position: "top",
  },
  {
    title: "Resolve Grievance",
    href: "/campusAdmin/resolve",
    icon: <CheckCircle className="w-5 h-5" />,
    position: "top",
  },
  {
    title: "Reject Grievance",
    href: "/campusAdmin/reject",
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
