"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    LayoutDashboard,
    BookOpen,
    FileCheck2,
    BarChart3,
    LogOut,
} from "lucide-react";
import { User } from "@/types";

interface StudentNavbarProps {
    user: User | null;
}

export default function StudentNavbar({ user }: StudentNavbarProps) {
    const pathname = usePathname();
    const router = useRouter();

    const navItems = [
        { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { href: "/materials", label: "Materials", icon: BookOpen },
        { href: "/exams", label: "Exit Exams", icon: FileCheck2 },
        { href: "/results", label: "Results", icon: BarChart3 },
    ];

    const handleLogout = () => {
        localStorage.removeItem("exitprep_token");
        localStorage.removeItem("exitprep_user");
        router.push("/login");
    };

    return (
        <header className="sticky top-0 z-20 bg-white border-b border-slate-200">
            <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
                {/* Brand */}
                <Link href="/dashboard" className="flex shrink-0 items-center">
                    <span className="rounded-md bg-neutral-950 px-2 py-1 shadow-sm">
                        <img
                            src="/logo.png"
                            alt="ExitPrep Logo"
                            className="h-auto w-[72px] object-contain sm:w-[78px]"
                        />
                    </span>
                </Link>

                {/* Navigation Links */}
                <nav className="hidden md:flex flex-1 items-center justify-center gap-0 lg:gap-1">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const active = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`inline-flex items-center gap-1.5 px-2.5 lg:px-3.5 py-2 rounded-lg text-xs lg:text-sm font-medium whitespace-nowrap transition-colors ${active
                                        ? "bg-blue-50 text-blue-700"
                                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                                    }`}
                            >
                                <Icon className="w-4 h-4" />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                {/* User & Logout */}
                <div className="flex items-center gap-3">
                    {user && (
                        <div className="hidden lg:block max-w-36 text-right">
                            <p className="truncate text-sm font-semibold text-slate-900 leading-none">
                                {user.fullName}
                            </p>
                            <p className="truncate text-xs text-slate-500 mt-1">{user.university}</p>
                        </div>
                    )}
                    <button
                        onClick={handleLogout}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                        title="Logout"
                        aria-label="Logout"
                    >
                        <LogOut className="w-4 h-4" />
                        <span className="hidden lg:inline">Logout</span>
                    </button>
                </div>
            </div>

            {/* Mobile Navigation */}
            <nav aria-label="Student navigation" className="touch-scroll-x md:hidden border-t border-slate-100 px-2 py-1.5 flex items-center justify-start gap-1 bg-slate-50/70">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const active = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex min-w-[72px] min-h-11 flex-col items-center justify-center gap-1 px-2 py-1 rounded-md text-xs font-medium whitespace-nowrap ${active ? "text-blue-600" : "text-slate-600"
                                }`}
                        >
                            <Icon className="w-4 h-4" />
                            <span>{item.label}</span>
                        </Link>
                    );
                })}
            </nav>
        </header>
    );
}