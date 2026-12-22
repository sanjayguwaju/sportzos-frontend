import {
  BoxIcon,
  CalendarIcon,
  DollarIcon,
  LayoutGridIcon,
  ListIcon,
  PieChartIcon,
  PluginIcon,
  TableIcon,
  UserCircleIcon,
} from "@/icons";
import type { NavItem } from "./types";

export const navItems: NavItem[] = [
  {
    icon: <LayoutGridIcon className="size-6" />,
    key: "dashboard",
    path: "/dashboard",
  },
  {
    icon: <BoxIcon className="size-6" />,
    key: "smeVenues",
    path: "/venues",
  },
  {
    icon: <CalendarIcon className="size-6" />,
    key: "smeBookings",
    path: "/bookings",
  },
  {
    icon: <UserCircleIcon className="size-6" />,
    key: "smeCoaches",
    path: "/coaches",
  },
  {
    icon: <ListIcon className="size-6" />,
    key: "smeEvents",
    path: "/events",
  },
  {
    icon: <TableIcon className="size-6" />,
    key: "smeMarketplace",
    path: "/marketplace",
  },
  {
    icon: <DollarIcon className="size-6" />,
    key: "smePayments",
    path: "/payments",
  },
];

export const othersItems: NavItem[] = [
  {
    icon: <PieChartIcon className="size-6" />,
    key: "smeAdmin",
    path: "/admin",
  },
  {
    icon: <PluginIcon className="size-6" />,
    key: "userProfile",
    path: "/profile",
  },
];

export const supportItems: NavItem[] = [];
