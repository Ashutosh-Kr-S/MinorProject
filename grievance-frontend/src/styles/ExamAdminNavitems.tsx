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

export const ExamNavItems = [
  {
    title: "Dashboard",
    href: "/exam/dashboard",
    icon: <LayoutDashboard className="w-5 h-5" />,
    position: "top",
  },
  {
    title: "New Grievance",
    href: "/exam/new",
    icon: <FilePlus className="w-5 h-5" />,
    position: "top",
  },
  {
    title: "Pending Grievance",
    href: "/exam/pending",
    icon: <Clock className="w-5 h-5" />,
    position: "top",
  },
  {
    title: "Resolve Grievance",
    href: "/exam/resolve",
    icon: <CheckCircle className="w-5 h-5" />,
    position: "top",
  },
  {
    title: "Reject Grievance",
    href: "/exam/reject",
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
