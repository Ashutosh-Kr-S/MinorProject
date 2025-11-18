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

export const SuperAdminNavItems = [
  {
    title: "Dashboard",
    href: "/Superadmin/dashboard",
    icon: <LayoutDashboard className="w-5 h-5" />,
    position: "top",
  },
  {
    title: "New Grievance",
    href: "/Superadmin/new",
    icon: <FilePlus className="w-5 h-5" />,
    position: "top",
  },
  {
    title: "Pending Grievance",
    href: "/Superadmin/pending",
    icon: <Clock className="w-5 h-5" />,
    position: "top",
  },
  {
    title: "Resolve Grievance",
    href: "/Superadmin/resolve",
    icon: <CheckCircle className="w-5 h-5" />,
    position: "top",
  },
  {
    title: "Reject Grievance",
    href: "/Superadmin/rejected",
    icon: <XCircle className="w-5 h-5" />,
    position: "top",
  },
  // {
  //   title: "Admins List",
  //   href: "/Superadmin/adminlist",
  //   icon: <Users className="w-5 h-5" />,
  //   position: "top",
  // },
  {
    title: "Logout",
    href: "/logout",
    icon: <LogOut className="w-5 h-5" />,
    position: "top",
  },
];
