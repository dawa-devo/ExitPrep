"use client";

import { usePathname } from "next/navigation";
import Footer from "@/components/Footer";

export default function RouteFooter() {
  const pathname = usePathname();
  const isAdminRoute =
    pathname === "/admin" || pathname.startsWith("/admin/");
  const isDashboardRoute =
    pathname === "/dashboard" || pathname.startsWith("/dashboard/");

  return isAdminRoute || isDashboardRoute ? null : <Footer />;
}
