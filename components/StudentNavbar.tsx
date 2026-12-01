"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    LayoutDashboard,
    BookOpen,
    FileCheck2,
    BarChart3,
    LogOut,
    Menu,
    X,
} from "lucide-react";
import { User } from "@/types";

interface StudentNavbarProps {
    user: User | null;
}

export default function StudentNavbar({ user }: StudentNavbarProps) {
    const pathname = usePathname();
    const router = useRouter();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    useEffect(() => {
        if (!isMobileMenuOpen) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") setIsMobileMenuOpen(false);
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isMobileMenuOpen]);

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
        <header className="brand-band sticky top-0 z-20 bg-black border-b border-white/10">
            <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
                {/* Brand */}
                <Link href="/dashboard" className="flex shrink-0 items-center">
                    <img
                        src="/logo.png"
                        alt="ExitPrep Logo"
                        className="h-8 w-auto object-contain sm:h-10"
                    />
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
                                        ? "bg-navy-accent text-white"
                                        : "text-white/75 hover:bg-white/10 hover:text-white"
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
                    <button
                        type="button"
                        onClick={() => setIsMobileMenuOpen((open) => !open)}
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-white/85 hover:bg-white/10 hover:text-white transition-colors md:hidden"
                        aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                        aria-expanded={isMobileMenuOpen}
                        aria-controls="student-mobile-navigation"
                    >
                        {isMobileMenuOpen ? (
                            <X className="w-5 h-5" />
                        ) : (
                            <Menu className="w-5 h-5" />
                        )}
                    </button>
                    {user && (
                        <div className="hidden lg:block max-w-36 text-right">
                            <p className="truncate text-sm font-semibold text-white leading-none">
                                {user.fullName}
                            </p>
                            <p className="truncate text-xs text-white/65 mt-1">{user.university}</p>
                        </div>
                    )}
                    <button
                        onClick={handleLogout}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-white/75 hover:text-red-200 hover:bg-red-500/15 transition-colors cursor-pointer"
                        title="Logout"
                        aria-label="Logout"
                    >
                        <LogOut className="w-4 h-4" />
                        <span className="hidden lg:inline">Logout</span>
                    </button>
                </div>
            </div>

            <nav
                id="student-mobile-navigation"
                aria-label="Student navigation"
                hidden={!isMobileMenuOpen}
                className="md:hidden border-t border-white/15 bg-black p-2"
            >
                <div className="mx-auto flex max-w-6xl flex-col gap-1">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const active = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setIsMobileMenuOpen(false)}
                                className={`flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
                                    active
                                        ? "bg-navy-accent text-white"
                                        : "text-white/75 hover:bg-white/10 hover:text-white"
                                }`}
                            >
                                <Icon className="w-4 h-4" />
                                {item.label}
                            </Link>
                        );
                    })}
                </div>
            </nav>
        </header>
    );
}