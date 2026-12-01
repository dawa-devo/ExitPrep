"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    User,
    Mail,
    Lock,
    Building2,
    Layers,
    AlertCircle,
    Loader2,
    ArrowRight,
} from "lucide-react";
import { api, getErrorMessage } from "@/services/api";
import { AuthResponse, Department } from "@/types";

export default function RegisterPage() {
    const router = useRouter();

    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [university, setUniversity] = useState("");
    const [departmentId, setDepartmentId] = useState("");

    const [departments, setDepartments] = useState<Department[]>([]);
    const [departmentsLoading, setDepartmentsLoading] = useState(true);
    const [departmentsError, setDepartmentsError] = useState("");
    const [departmentFetchAttempt, setDepartmentFetchAttempt] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;
        const fetchDepartments = async () => {
            setDepartmentsLoading(true);
            setDepartmentsError("");
            try {
                const res = await api.get<Department[]>("/departments");
                if (!Array.isArray(res.data)) {
                    throw new Error("The department list response is invalid.");
                }
                if (isMounted) {
                    setDepartments(res.data);
                    if (res.data.length === 0) {
                        setDepartmentsError("No departments are currently available.");
                    }
                }
            } catch (err) {
                if (isMounted) {
                    setDepartments([]);
                    setDepartmentsError(
                        getErrorMessage(
                            err,
                            "Unable to load departments. Please try again."
                        )
                    );
                }
            } finally {
                if (isMounted) setDepartmentsLoading(false);
            }
        };
        fetchDepartments();
        return () => {
            isMounted = false;
        };
    }, [departmentFetchAttempt]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (!departmentId || !departments.some((department) => department.id === departmentId)) {
            setError("Please select a valid department.");
            return;
        }

        if (password.length < 6) {
            setError("Password must be at least 6 characters long.");
            return;
        }

        setLoading(true);
        try {
            const payload = {
                fullName: fullName.trim(),
                email: email.trim().toLowerCase(),
                password,
                university: university.trim(),
                departmentId,
            };

            const res = await api.post<AuthResponse>("/auth/register", payload);
            const { token, user } = res.data;

            localStorage.setItem("exitprep_token", token);
            localStorage.setItem("exitprep_user", JSON.stringify(user));

            if (user.role === "admin") {
                router.push("/admin");
            } else {
                router.push("/dashboard");
            }
        } catch (err) {
            setError(
                getErrorMessage(err, "Registration failed. Please check your details.")
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex-1 bg-page flex flex-col">
            <header className="brand-band w-full bg-black border-b border-white/10">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center">
                    <Link href="/" className="inline-flex items-center">
                        <img
                            src="/logo.png"
                            alt="ExitPrep Logo"
                            className="h-8 w-auto object-contain sm:h-10"
                        />
                    </Link>
                </div>
            </header>
            <main className="w-full flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
                <h1 className="mt-6 text-2xl sm:text-3xl font-extrabold text-slate-900">
                    Create your student account
                </h1>
                <p className="mt-2 text-sm text-slate-600">
                    Start organizing your exit exam materials, mock quizzes, and past
                    exams.
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white p-5 sm:py-8 sm:px-8 shadow-sm border border-slate-200 rounded-2xl">
                    {error && (
                        <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2.5">
                            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Full Name */}
                        <div>
                            <label
                                htmlFor="fullName"
                                className="block text-sm font-medium text-slate-700 mb-1"
                            >
                                Full Name <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <input
                                    id="fullName"
                                    type="text"
                                    required
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    placeholder="e.g. Dawud Temam"
                                    className="w-full pl-10 pr-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>
                        </div>

                        {/* Email */}
                        <div>
                            <label
                                htmlFor="email"
                                className="block text-sm font-medium text-slate-700 mb-1"
                            >
                                Email Address <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <input
                                    id="email"
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="you@university.edu.et"
                                    className="w-full pl-10 pr-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label
                                htmlFor="password"
                                className="block text-sm font-medium text-slate-700 mb-1"
                            >
                                Password <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <input
                                    id="password"
                                    type="password"
                                    required
                                    minLength={6}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="At least 6 characters"
                                    className="w-full pl-10 pr-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>
                        </div>

                        {/* University */}
                        <div>
                            <label
                                htmlFor="university"
                                className="block text-sm font-medium text-slate-700 mb-1"
                            >
                                University <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <input
                                    id="university"
                                    type="text"
                                    required
                                    value={university}
                                    onChange={(e) => setUniversity(e.target.value)}
                                    placeholder="e.g. Jimma University"
                                    className="w-full pl-10 pr-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>
                        </div>

                        {/* Department */}
                        <div>
                            <label
                                htmlFor="department"
                                className="block text-sm font-medium text-slate-700 mb-1"
                            >
                                Department <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <Layers className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <select
                                    id="department"
                                    required
                                    value={departmentId}
                                    onChange={(e) => setDepartmentId(e.target.value)}
                                    disabled={departmentsLoading || departments.length === 0}
                                    className="w-full pl-10 pr-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="" disabled>
                                        {departmentsLoading
                                            ? "Loading departments..."
                                            : "Select your department"}
                                    </option>
                                    {departments.map((dept) => (
                                        <option key={dept.id} value={dept.id}>
                                            {dept.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            {departmentsError && (
                                <div
                                    id="department-load-error"
                                    role="alert"
                                    className="mt-2 flex flex-wrap items-center gap-2 text-sm text-amber-700"
                                >
                                    <span>{departmentsError}</span>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setDepartmentFetchAttempt((attempt) => attempt + 1)
                                        }
                                        disabled={departmentsLoading}
                                        className="inline-flex min-h-11 items-center rounded-lg px-2 font-semibold text-blue-600 hover:text-blue-700 hover:underline disabled:opacity-60"
                                    >
                                        Try again
                                    </button>
                                </div>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={loading || departmentsLoading || departments.length === 0}
                            className="w-full mt-2 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold text-sm shadow-sm transition-colors cursor-pointer"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Creating account...
                                </>
                            ) : (
                                <>
                                    Create Account
                                    <ArrowRight className="w-4 h-4" />
                                </>
                            )}
                        </button>
                    </form>

                    <p className="mt-6 text-center text-sm text-slate-600">
                        Already have an account?{" "}
                        <Link
                            href="/login"
                            className="inline-flex min-h-11 cursor-pointer items-center px-2 -mx-2 font-semibold text-blue-600 hover:text-blue-700 hover:underline"
                        >
                            Login here
                        </Link>
                    </p>
                </div>
            </div>
            </main>
        </div>
    );
}