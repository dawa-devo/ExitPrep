"use client";

import { usePathname } from "next/navigation";
import Footer from "@/components/Footer";

export default function RouteFooter() {
  const pathname = usePathname();
  const isAdminRoute =
    pathname === "/admin" || pathname.startsWith("/admin/");

  return isAdminRoute ? null : <Footer />;
}
