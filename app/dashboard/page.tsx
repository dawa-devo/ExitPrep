"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    BookOpen,
    FileCheck2,
    Layers,
    CheckCircle2,
    ArrowRight,
    Clock,
    GraduationCap,
    Sparkles,
    BarChart3,
} from "lucide-react";
import ProtectedRoute from "@/components/ProtectedRoute";
import StudentNavbar from "@/components/StudentNavbar";
import { api, getErrorMessage } from "@/services/api";
import { Course, Department, User } from "@/types";

const DEFAULT_DEPARTMENTS: Department[] = [
    {
        id: "cs",
        name: "Computer Science",
        code: "CS",
        description: "Algorithms, Operating Systems, Databases, AI, Networks & Software Engineering",
    },
    {
        id: "se",
        name: "Software Engineering",
        code: "SE",
        description: "Requirements, Architecture, Testing, Web/Mobile Systems & Project Management",
    },
    {
        id: "it",
        name: "Information Technology",
        code: "IT",
        description: "System Administration, Networking, Cybersecurity, Cloud & Enterprise Systems",
    },
    {
        id: "ee",
        name: "Electrical Engineering",
        code: "EE",
        description: "Circuits, Signals, Power Systems, Control & Electronics",
    },
    {
        id: "me",
        name: "Mechanical Engineering",
        code: "ME",
        description: "Thermodynamics, Fluid Mechanics, Machine Design & Manufacturing",
    },
    {
        id: "ce",
        name: "Civil Engineering",
        code: "CE",
        description: "Structural Analysis, Geotechnical, Hydraulics & Construction Management",
    },
];

const FALLBACK_COURSES: Course[] = [
    { id: "c1", departmentId: "cs", code: "COSC3021", title: "Database Management Systems" },
    { id: "c2", departmentId: "cs", code: "COSC3041", title: "Operating Systems" },
    { id: "c3", departmentId: "cs", code: "COSC3061", title: "Computer Networks & Security" },
    { id: "c4", departmentId: "cs", code: "COSC4011", title: "Design & Analysis of Algorithms" },
    { id: "c5", departmentId: "se", code: "SENG3012", title: "Software Architecture & Design" },
    { id: "c6", departmentId: "se", code: "SENG3052", title: "Software Quality Assurance & Testing" },
    { id: "c7", departmentId: "it", code: "ITEC3031", title: "System & Network Administration" },
    { id: "c8", departmentId: "ee", code: "ECEG3101", title: "Signals and Systems" },
    { id: "c9", departmentId: "me", code: "MENG3121", title: "Applied Thermodynamics" },
    { id: "c10", departmentId: "ce", code: "CENG3141", title: "Structural Analysis I" },
];

interface RecentItem {
    id: string;
    title: string;
    type: "Material" | "Exit Exam";
    href: string;
    accessedAt: string;
}

export default function StudentDashboardPage() {
    const [user, setUser] = useState<User | null>(null);
    const [departments, setDepartments] = useState<Department[]>(DEFAULT_DEPARTMENTS);
    const [courses, setCourses] = useState<Course[]>(FALLBACK_COURSES);
    const [selectedDeptId, setSelectedDeptId] = useState<string>("");
    const [savingDept, setSavingDept] = useState(false);
    const [departmentError, setDepartmentError] = useState("");
    const [recentItems, setRecentItems] = useState<RecentItem[]>([]);

    useEffect(() => {
        const rawUser = localStorage.getItem("exitprep_user");
        const rawRecent = localStorage.getItem("exitprep_recent_items");

        if (rawUser) {
            try {
                const parsedUser: User = JSON.parse(rawUser);
                setUser(parsedUser);
                setSelectedDeptId(parsedUser.departmentId || "");
            } catch {
                // ignore invalid json
            }
        }

        if (rawRecent) {
            try {
                setRecentItems(JSON.parse(rawRecent));
            } catch {
                setRecentItems([]);
            }
        }

        // Load departments and courses from backend when available
        const loadAcademicData = async () => {
            try {
                const [deptRes, courseRes] = await Promise.all([
                    api.get<Department[]>("/departments"),
                    api.get<Course[]>("/courses"),
                ]);
                if (Array.isArray(deptRes.data) && deptRes.data.length > 0) {
                    setDepartments(deptRes.data);
                }
                if (Array.isArray(courseRes.data)) {
                    setCourses(courseRes.data);
                }
            } catch {
                // Fallback data remains active when backend is offline
            }
        };

        loadAcademicData();
    }, []);

    const handleSelectDepartment = async (deptId: string) => {
        if (!user || user.departmentId || savingDept) return;

        setSavingDept(true);
        setDepartmentError("");
        try {
            const response = await api.patch<{ token: string; user: User }>(
                "/users/me/department",
                { departmentId: deptId }
            );
            setUser(response.data.user);
            setSelectedDeptId(response.data.user.departmentId);
            localStorage.setItem("exitprep_token", response.data.token);
            localStorage.setItem("exitprep_user", JSON.stringify(response.data.user));
            localStorage.removeItem("exitprep_selected_dept");
        } catch (error) {
            setDepartmentError(
                getErrorMessage(error, "Unable to save your department. Please try again.")
            );
        } finally {
            setSavingDept(false);
        }
    };

    const selectedDepartment = useMemo(
        () => departments.find((d) => d.id === selectedDeptId),
        [departments, selectedDeptId]
    );

    const filteredCourses = useMemo(
        () => courses.filter((c) => c.departmentId === selectedDeptId),
        [courses, selectedDeptId]
    );

    return (
        <ProtectedRoute allowedRoles={["student"]}>
            <div className="flex-1 bg-page text-slate-100">
                <StudentNavbar user={user} />

                <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-8 sm:pt-8 space-y-6 sm:space-y-8">
                    {/* Welcome Banner */}
                    <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 lg:p-8 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4 sm:gap-6">
                        <div className="space-y-2">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold">
                                <GraduationCap className="w-4 h-4" />
                                Student Workspace
                            </div>
                            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                                Welcome back{user?.fullName ? `, ${user.fullName}` : ""}!
                            </h1>
                            <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
                                {user?.departmentId
                                    ? `You are currently preparing under ${selectedDepartment?.name || "your assigned department"}. Study materials with AI practice or attempt previous exit exams.`
                                    : "Start by selecting your department below to filter your exit exam courses and materials."}
                            </p>
                        </div>

                        {selectedDeptId && (
                            <div className="max-w-full px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 shrink">
                                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                                    Active Department
                                </p>
                                <p className="text-base font-bold mt-0.5 flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                    {selectedDepartment?.name || "Your Department"}
                                </p>
                            </div>
                        )}
                    </section>

                    {user?.departmentId && (
                        <section className="grid sm:grid-cols-2 gap-4">
                            <div className="rounded-2xl border border-slate-200 bg-white p-5">
                                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                    Courses in your department
                                </p>
                                <p className="mt-1 text-2xl font-extrabold text-slate-900">
                                    {filteredCourses.length}
                                </p>
                            </div>
                            <div className="rounded-2xl border border-slate-200 bg-white p-5">
                                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                    Recently accessed
                                </p>
                                <p className="mt-1 text-2xl font-extrabold text-slate-900">
                                    {recentItems.length}
                                </p>
                            </div>
                        </section>
                    )}

                    {user && !user.departmentId && (
                    <section className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                                    <Layers className="w-5 h-5 text-blue-600" />
                                    Select Your Department
                                </h2>
                                <p className="text-sm text-slate-600">
                                    Choosing your department filters all courses, PDF materials,
                                    and exit exams you see.
                                </p>
                            </div>
                            {savingDept && (
                                <span className="text-xs font-medium text-blue-600">
                                    Saving...
                                </span>
                            )}
                        </div>

                        {departmentError && (
                            <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                                {departmentError}
                            </p>
                        )}

                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {departments.map((dept) => {
                                const isSelected = dept.id === selectedDeptId;
                                return (
                                    <button
                                        key={dept.id}
                                        type="button"
                                        onClick={() => handleSelectDepartment(dept.id)}
                                        disabled={savingDept}
                                        className={`text-left p-5 rounded-2xl border transition-all cursor-pointer ${isSelected
                                                ? "bg-blue-50/70 border-blue-600 ring-2 ring-blue-600/20 shadow-sm"
                                                : "bg-white border-slate-200 hover:border-blue-300 hover:shadow-sm"
                                            }`}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-slate-100 text-slate-700">
                                                {dept.code || dept.id.toUpperCase()}
                                            </span>
                                            {isSelected && (
                                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700">
                                                    <CheckCircle2 className="w-4 h-4" />
                                                    Selected
                                                </span>
                                            )}
                                        </div>

                                        <h3 className="font-bold text-slate-900 mt-3">
                                            {dept.name}
                                        </h3>
                                        {dept.description && (
                                            <p className="text-xs text-slate-600 mt-1.5 line-clamp-2">
                                                {dept.description}
                                            </p>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </section>
                    )}

                    {/* Step 5: Choose Learning Mode (Shortcuts to Materials & Exit Exams) */}
                    <section className="space-y-4">
                        <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                            Your Department Resources
                        </h2>

                        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
                            {/* Branch 1: Materials + AI Practice */}
                            <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 flex flex-col justify-between gap-5 sm:gap-6 hover:border-blue-300 transition-colors">
                                <div className="space-y-3">
                                    <div className="w-11 h-11 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                                        <BookOpen className="w-6 h-6" />
                                    </div>
                                    <h3 className="text-lg font-bold text-slate-900">Study Materials</h3>
                                    <p className="text-sm text-slate-600 leading-relaxed">
                                        Browse courses in your department, read uploaded PDF notes
                                        in the built-in viewer, and generate AI mock questions from
                                        what you just studied.
                                    </p>
                                </div>

                                <Link
                                    href="/materials"
                                    className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
                                >
                                    <Sparkles className="w-4 h-4" />
                                    Study Materials
                                    <ArrowRight className="w-4 h-4" />
                                </Link>
                            </div>

                            {/* Branch 2: Previous Exit Exams */}
                            <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 flex flex-col justify-between gap-5 sm:gap-6 hover:border-emerald-300 transition-colors">
                                <div className="space-y-3">
                                    <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                                        <FileCheck2 className="w-6 h-6" />
                                    </div>
                                    <h3 className="text-lg font-bold text-slate-900">
                                        Previous Exit Exams (By Year)
                                    </h3>
                                    <p className="text-sm text-slate-600 leading-relaxed">
                                        Attempt archived previous exit exams organized by year in
                                        Practice Mode or timed Exam Mode, then review instant
                                        answers and explanations.
                                    </p>
                                </div>

                                <Link
                                    href="/exams"
                                    className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-navy-accent hover:bg-navy-accent/90 text-white text-sm font-semibold transition-colors"
                                >
                                    Take Previous Exit Exam
                                    <ArrowRight className="w-4 h-4" />
                                </Link>
                            </div>

                            <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 flex flex-col justify-between gap-5 sm:gap-6 hover:border-blue-300 transition-colors">
                                <div className="space-y-3">
                                    <div className="w-11 h-11 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                                        <BarChart3 className="w-6 h-6" />
                                    </div>
                                    <h3 className="text-lg font-bold text-slate-900">View Results</h3>
                                    <p className="text-sm text-slate-600 leading-relaxed">
                                        Review your practice and exit exam scores and track your readiness.
                                    </p>
                                </div>
                                <Link
                                    href="/results"
                                    className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-sm font-semibold transition-colors"
                                >
                                    View Results
                                    <ArrowRight className="w-4 h-4" />
                                </Link>
                            </div>
                        </div>
                    </section>

                    {/* Filtered Courses Preview + Recently Accessed */}
                    <div className="grid lg:grid-cols-12 gap-6">
                        {/* Filtered Courses */}
                        <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                                    {selectedDepartment
                                        ? `${selectedDepartment.name} Courses`
                                        : "Department Courses"}
                                </h2>
                                {selectedDepartment && (
                                    <span className="text-xs font-medium text-slate-500">
                                        {filteredCourses.length} course(s)
                                    </span>
                                )}
                            </div>

                            {!selectedDeptId ? (
                                <p className="text-sm text-slate-500 py-6 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
                                    Select a department above to see its filtered courses.
                                </p>
                            ) : filteredCourses.length === 0 ? (
                                <p className="text-sm text-slate-500 py-6 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
                                    No courses added for this department yet.
                                </p>
                            ) : (
                                <div className="divide-y divide-slate-100">
                                    {filteredCourses.map((course) => (
                                        <div
                                            key={course.id}
                                            className="py-3 flex items-center justify-between gap-2 sm:gap-4"
                                        >
                                            <div className="min-w-0">
                                                <span className="text-xs font-semibold text-blue-600">
                                                    {course.code}
                                                </span>
                                                <p className="text-sm font-semibold text-slate-900 break-words">
                                                    {course.title}
                                                </p>
                                            </div>
                                            <Link
                                                href={`/materials?courseId=${course.id}`}
                                                className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 shrink-0"
                                            >
                                                Study
                                                <ArrowRight className="w-3.5 h-3.5" />
                                            </Link>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>

                        {/* Recently Accessed Items */}
                        <section className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-4">
                            <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                                <Clock className="w-4 h-4 text-slate-500" />
                                Recently Accessed
                            </h2>

                            {recentItems.length === 0 ? (
                                <div className="py-6 px-4 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 space-y-1">
                                    <p className="text-sm font-medium text-slate-700">
                                        No recent activity yet
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        Materials and exit exams you open will appear here for quick
                                        access.
                                    </p>
                                </div>
                            ) : (
                                <ul className="space-y-3">
                                    {recentItems.slice(0, 5).map((item) => (
                                        <li key={item.id}>
                                            <Link
                                                href={item.href}
                                                className="block p-3 rounded-xl bg-slate-50 hover:bg-blue-50/60 border border-slate-200/80 transition-colors"
                                            >
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <span className="text-xs font-semibold text-blue-600">
                                                        {item.type}
                                                    </span>
                                                    <span className="text-[11px] text-slate-400">
                                                        {item.accessedAt}
                                                    </span>
                                                </div>
                                                <p className="text-sm font-semibold text-slate-900 mt-1">
                                                    {item.title}
                                                </p>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    </div>
                </main>
            </div>
        </ProtectedRoute>
    );
}