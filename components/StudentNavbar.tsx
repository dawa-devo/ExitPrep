"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    GraduationCap,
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
            <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
                {/* Brand */}
                <Link href="/dashboard" className="flex items-center gap-2.5 shrink-0">
                    <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-sm">
                        <GraduationCap className="w-5 h-5" />
                    </div>
                    <span className="text-xl font-bold tracking-tight text-slate-900">
                        Exit<span className="text-blue-600">Prep</span>
                    </span>
                </Link>

                {/* Navigation Links */}
                <nav className="hidden md:flex items-center gap-1">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const active = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${active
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
                        <div className="hidden sm:block text-right">
                            <p className="text-sm font-semibold text-slate-900 leading-none">
                                {user.fullName}
                            </p>
                            <p className="text-xs text-slate-500 mt-1">{user.university}</p>
                        </div>
                    )}
                    <button
                        onClick={handleLogout}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                        title="Logout"
                    >
                        <LogOut className="w-4 h-4" />
                        <span className="hidden sm:inline">Logout</span>
                    </button>
                </div>
            </div>

            {/* Mobile Navigation */}
            <div className="md:hidden border-t border-slate-100 px-3 py-2 flex items-center justify-around bg-slate-50/70">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const active = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex flex-col items-center gap-1 px-2 py-1 rounded-md text-xs font-medium ${active ? "text-blue-600" : "text-slate-600"
                                }`}
                        >
                            <Icon className="w-4 h-4" />
                            <span>{item.label}</span>
                        </Link>
                    );
                })}
            </div>
        </header>
    );
}