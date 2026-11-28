"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { User, UserRole } from "@/types";

interface ProtectedRouteProps {
    children: React.ReactNode;
    allowedRoles?: UserRole[];
}

export default function ProtectedRoute({
    children,
    allowedRoles,
}: ProtectedRouteProps) {
    const router = useRouter();
    const [authorized, setAuthorized] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem("exitprep_token");
        const rawUser = localStorage.getItem("exitprep_user");

        if (!token || !rawUser) {
            router.replace("/login");
            return;
        }

        try {
            const user: User = JSON.parse(rawUser);

            if (!user.isActive) {
                localStorage.removeItem("exitprep_token");
                localStorage.removeItem("exitprep_user");
                router.replace("/login");
                return;
            }

            if (allowedRoles && !allowedRoles.includes(user.role)) {
                router.replace(user.role === "admin" ? "/admin" : "/dashboard");
                return;
            }

            setAuthorized(true);
        } catch {
            localStorage.removeItem("exitprep_token");
            localStorage.removeItem("exitprep_user");
            router.replace("/login");
        }
    }, [router, allowedRoles]);

    if (!authorized) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-3 text-slate-600">
                <Loader2 className="w-7 h-7 animate-spin text-blue-600" />
                <p className="text-sm font-medium">Verifying access...</p>
            </div>
        );
    }

    return <>{children}</>;
}