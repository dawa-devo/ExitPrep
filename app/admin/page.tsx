"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    Layers,
    BookOpen,
    FileText,
    FileCheck2,
    Users,
    Plus,
    Trash2,
    Edit3,
    LogOut,
    CheckCircle2,
    XCircle,
    Loader2,
    ExternalLink,
    Upload,
    Menu,
    X,
} from "lucide-react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { api, getErrorMessage } from "@/services/api";
import { Course, Department, Material, Question, User } from "@/types";

type AdminTab = "departments" | "courses" | "materials" | "exams" | "users";

const normalizeDepartmentIdentifier = (value: unknown) =>
    typeof value === "string" ? value.trim().toLowerCase() : "";

function getDepartmentIdentifiers(department: Department): Set<string> {
    return new Set(
        [department.id, department._id, department.name]
            .map(normalizeDepartmentIdentifier)
            .filter(Boolean)
    );
}

function getCourseDepartmentIdentifiers(course: Course): Set<string> {
    const values: unknown[] = [course.departmentId, course.departmentName];
    if (typeof course.department === "string") {
        values.push(course.department);
    } else if (course.department && typeof course.department === "object") {
        values.push(
            course.department._id,
            course.department.id,
            course.department.name
        );
    }

    return new Set(values.map(normalizeDepartmentIdentifier).filter(Boolean));
}

const INITIAL_DEPARTMENTS: Department[] = [
    { id: "cs", name: "Computer Science", code: "CS", description: "Computing & Systems" },
    { id: "se", name: "Software Engineering", code: "SE", description: "Software Systems & QA" },
    { id: "it", name: "Information Technology", code: "IT", description: "Networks & Cloud" },
];

const INITIAL_COURSES: Course[] = [
    { id: "c1", departmentId: "cs", code: "COSC3021", title: "Database Management Systems" },
    { id: "c2", departmentId: "se", code: "SENG3012", title: "Software Architecture & Design" },
];

const INITIAL_MATERIALS: Material[] = [
    {
        id: "m1",
        courseId: "c1",
        title: "Relational Model & SQL Notes",
        fileUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
        uploadedAt: "2026-10-12",
    },
];

const INITIAL_QUESTIONS: Question[] = [
    {
        id: "q1",
        courseId: "c1",
        examYear: 2025,
        sourceType: "previous_exam",
        prompt: "Which normal form removes transitive dependencies?",
        options: {
            A: "1NF",
            B: "2NF",
            C: "3NF",
            D: "Unnormalized",
        },
        correctOption: "C",
        explanation: "3NF eliminates transitive dependencies on non-key attributes.",
    },
];

const INITIAL_USERS: User[] = [
    {
        id: "u1",
        fullName: "Dawud Temam",
        email: "dawud@example.com",
        university: "Jimma University",
        departmentId: "cs",
        role: "student",
        isActive: true,
    },
    {
        id: "u2",
        fullName: "Hanna Bekele",
        email: "hanna@example.com",
        university: "Addis Ababa University",
        departmentId: "se",
        role: "student",
        isActive: false,
    },
];

export default function AdminDashboardPage() {
    const router = useRouter();

    const [adminUser, setAdminUser] = useState<User | null>(null);
    const [activeTab, setActiveTab] = useState<AdminTab>("departments");
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [statusMsg, setStatusMsg] = useState<string>("");

    useEffect(() => {
        if (!isMobileMenuOpen) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") setIsMobileMenuOpen(false);
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isMobileMenuOpen]);

    const [departments, setDepartments] = useState<Department[]>(INITIAL_DEPARTMENTS);
    const [courses, setCourses] = useState<Course[]>(INITIAL_COURSES);
    const [materials, setMaterials] = useState<Material[]>(INITIAL_MATERIALS);
    const [questions, setQuestions] = useState<Question[]>(INITIAL_QUESTIONS);
    const [users, setUsers] = useState<User[]>(INITIAL_USERS);

    // Department form state
    const [editingDeptId, setEditingDeptId] = useState<string | null>(null);
    const [deptName, setDeptName] = useState("");
    const [deptCode, setDeptCode] = useState("");
    const [deptDesc, setDeptDesc] = useState("");

    // Course form state
    const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
    const [courseDeptId, setCourseDeptId] = useState("cs");
    const [courseCode, setCourseCode] = useState("");
    const [courseTitle, setCourseTitle] = useState("");

    // Material form state (upload / replace)
    const [editingMatId, setEditingMatId] = useState<string | null>(null);
    const [matDepartmentId, setMatDepartmentId] = useState("");
    const [matCourseId, setMatCourseId] = useState("");
    const [matTitle, setMatTitle] = useState("");
    const [matFileUrl, setMatFileUrl] = useState("");
    const [materialSource, setMaterialSource] = useState<"file" | "url">("file");
    const [matFile, setMatFile] = useState<File | null>(null);
    const [filePickerKey, setFilePickerKey] = useState(0);
    const [savingMaterial, setSavingMaterial] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [materialError, setMaterialError] = useState("");

    // Question form state
    const [qCourseId, setQCourseId] = useState("c1");
    const [qYear, setQYear] = useState("2025");
    const [qPrompt, setQPrompt] = useState("");
    const [optA, setOptA] = useState("");
    const [optB, setOptB] = useState("");
    const [optC, setOptC] = useState("");
    const [optD, setOptD] = useState("");
    const [correctOpt, setCorrectOpt] = useState<"A" | "B" | "C" | "D">("A");
    const [explanation, setExplanation] = useState("");

    useEffect(() => {
        const rawUser = localStorage.getItem("exitprep_user");
        if (rawUser) {
            try {
                setAdminUser(JSON.parse(rawUser));
            } catch {
                // ignore
            }
        }

        const loadAdminData = async () => {
            try {
                const [deptRes, courseRes, matRes, qRes, userRes] = await Promise.all([
                    api.get<Department[]>("/departments"),
                    api.get<Course[]>("/courses"),
                    api.get<Material[]>("/materials"),
                    api.get<Question[]>("/exams/questions"),
                    api.get<User[]>("/admin/users"),
                ]);
                if (Array.isArray(deptRes.data) && deptRes.data.length > 0) {
                    setDepartments(deptRes.data);
                    setCourseDeptId((current) =>
                        deptRes.data.some(
                            (department) =>
                                (department.id || department._id || "") === current
                        )
                            ? current
                            : deptRes.data[0].id || deptRes.data[0]._id || ""
                    );
                }
                if (Array.isArray(courseRes.data)) setCourses(courseRes.data);
                if (Array.isArray(matRes.data)) setMaterials(matRes.data);
                if (Array.isArray(qRes.data) && qRes.data.length > 0) setQuestions(qRes.data);
                if (Array.isArray(userRes.data) && userRes.data.length > 0) setUsers(userRes.data);
            } catch {
                // Initial state remains usable when backend is offline
            }
        };

        loadAdminData();
    }, []);

    const normalizedSelectedDepartmentId =
        normalizeDepartmentIdentifier(matDepartmentId);
    const selectedMaterialDepartment = departments.find((department) =>
        getDepartmentIdentifiers(department).has(normalizedSelectedDepartmentId)
    );
    const selectedMaterialDepartmentIdentifiers = selectedMaterialDepartment
        ? getDepartmentIdentifiers(selectedMaterialDepartment)
        : new Set<string>();
    const matchingMaterialCourses = normalizedSelectedDepartmentId && selectedMaterialDepartment
        ? courses.filter((course) => {
            const courseDepartmentIdentifiers = getCourseDepartmentIdentifiers(course);
            return Array.from(selectedMaterialDepartmentIdentifiers).some((identifier) =>
                courseDepartmentIdentifiers.has(identifier)
            );
        })
        : [];
    const availableMaterialCourses = matchingMaterialCourses;

    const notify = (msg: string) => {
        setStatusMsg(msg);
        setTimeout(() => setStatusMsg(""), 3500);
    };

    const handleLogout = () => {
        localStorage.removeItem("exitprep_token");
        localStorage.removeItem("exitprep_user");
        router.push("/login");
    };

    // --- DEPARTMENTS CRUD ---
    const handleSaveDepartment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!deptName.trim()) return;

        try {
            if (editingDeptId) {
                const updatedItem: Department = {
                    id: editingDeptId,
                    name: deptName.trim(),
                    code: deptCode.trim() || editingDeptId.toUpperCase(),
                    description: deptDesc.trim(),
                };
                setDepartments((prev) =>
                    prev.map((d) => (d.id === editingDeptId ? updatedItem : d))
                );
                await api.put(`/departments/${editingDeptId}`, updatedItem).catch(() => { });
                notify("Department updated.");
            } else {
                const newItem: Department = {
                    id: `dept-${Date.now()}`,
                    name: deptName.trim(),
                    code: deptCode.trim() || "DEPT",
                    description: deptDesc.trim(),
                };
                setDepartments((prev) => [...prev, newItem]);
                await api.post("/departments", newItem).catch(() => { });
                notify("Department created.");
            }
            setEditingDeptId(null);
            setDeptName("");
            setDeptCode("");
            setDeptDesc("");
        } catch (err) {
            notify(getErrorMessage(err, "Failed to save department."));
        }
    };

    const handleDeleteDepartment = async (id: string) => {
        setDepartments((prev) => prev.filter((d) => d.id !== id));
        await api.delete(`/departments/${id}`).catch(() => { });
        notify("Department deleted.");
    };

    // --- COURSES CRUD ---
    const handleSaveCourse = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!courseTitle.trim() || !courseCode.trim()) return;

        if (editingCourseId) {
            const updated: Course = {
                id: editingCourseId,
                departmentId: courseDeptId,
                code: courseCode.trim(),
                title: courseTitle.trim(),
            };
            setCourses((prev) => prev.map((c) => (c.id === editingCourseId ? updated : c)));
            await api.put(`/courses/${editingCourseId}`, updated).catch(() => { });
            notify("Course updated.");
        } else {
            const selectedDepartment = departments.find(
                (department) =>
                    (department.id || department._id || "") === courseDeptId
            );
            if (!selectedDepartment) {
                notify("Select a valid department for this course.");
                return;
            }

            try {
                const response = await api.post<Course>("/courses", {
                    departmentId: courseDeptId,
                    code: courseCode.trim(),
                    title: courseTitle.trim(),
                });
                if (!response.data?.id) {
                    throw new Error("The server returned an invalid course.");
                }

                const created: Course = {
                    ...response.data,
                    departmentId: response.data.departmentId || courseDeptId,
                    departmentName:
                        response.data.departmentName || selectedDepartment.name,
                };
                setCourses((prev) => [
                    ...prev.filter((course) => course.id !== created.id),
                    created,
                ]);
                notify("Course created.");
            } catch (error) {
                notify(getErrorMessage(error, "Failed to create course."));
                return;
            }
        }

        setEditingCourseId(null);
        setCourseCode("");
        setCourseTitle("");
    };

    const handleDeleteCourse = async (id: string) => {
        setCourses((prev) => prev.filter((c) => c.id !== id));
        await api.delete(`/courses/${id}`).catch(() => { });
        notify("Course deleted.");
    };

    // --- MATERIALS CRUD (Upload / Replace / Delete) ---
    const chooseMaterialFile = (file?: File) => {
        if (!file) return;
        if (file.type !== "application/pdf" || !file.name.toLowerCase().endsWith(".pdf")) {
            setMatFile(null);
            setMaterialError("Choose a PDF file.");
            setFilePickerKey((key) => key + 1);
            return;
        }
        if (file.size > 20 * 1024 * 1024) {
            setMatFile(null);
            setMaterialError("PDF files must be 20 MB or smaller.");
            setFilePickerKey((key) => key + 1);
            return;
        }
        setMatFile(file);
        setMaterialError("");
    };

    const handleSaveMaterial = async (e: React.FormEvent) => {
        e.preventDefault();
        setMaterialError("");
        if (!matDepartmentId) {
            setMaterialError("Select a department.");
            return;
        }
        if (matchingMaterialCourses.length === 0) {
            setMaterialError("No courses are registered under this department.");
            return;
        }
        if (!matCourseId || !matchingMaterialCourses.some((course) => course.id === matCourseId)) {
            setMaterialError("Select a course registered under the selected department.");
            return;
        }
        if (!matTitle.trim()) {
            setMaterialError("Enter a material title.");
            return;
        }
        if (materialSource === "file" && !matFile) {
            setMaterialError("Choose a PDF file to upload.");
            return;
        }
        if (materialSource === "url" && !matFileUrl.trim()) {
            setMaterialError("Enter a PDF URL.");
            return;
        }

        setSavingMaterial(true);
        setUploadProgress(0);
        try {
            let payload: FormData | {
                courseId: string;
                departmentId: string;
                title: string;
                fileUrl: string;
            };
            if (materialSource === "file" && matFile) {
                payload = new FormData();
                payload.append("departmentId", matDepartmentId);
                payload.append("courseId", matCourseId);
                payload.append("title", matTitle.trim());
                payload.append("file", matFile);
            } else {
                payload = {
                    departmentId: matDepartmentId,
                    courseId: matCourseId,
                    title: matTitle.trim(),
                    fileUrl: matFileUrl.trim(),
                };
            }

            const config = {
                onUploadProgress: (event: { loaded: number; total?: number }) => {
                    if (event.total) {
                        setUploadProgress(Math.round((event.loaded / event.total) * 100));
                    }
                },
            };
            const response = editingMatId
                ? await api.put<Material>(`/materials/${editingMatId}`, payload, config)
                : await api.post<Material>("/materials", payload, config);
            const savedMaterial = response.data;
            if (editingMatId) {
                setMaterials((prev) =>
                    prev.map((material) =>
                        material.id === editingMatId ? savedMaterial : material
                    )
                );
                notify("PDF material updated.");
            } else {
                setMaterials((prev) => [savedMaterial, ...prev]);
                notify("PDF material uploaded.");
            }
            resetMaterialForm();
        } catch (error) {
            setMaterialError(getErrorMessage(error, "Failed to save PDF material."));
        } finally {
            setSavingMaterial(false);
        }
    };

    const resetMaterialForm = () => {
        setEditingMatId(null);
        setMatDepartmentId("");
        setMatCourseId("");
        setMatTitle("");
        setMatFileUrl("");
        setMatFile(null);
        setMaterialSource("file");
        setFilePickerKey((key) => key + 1);
        setMaterialError("");
        setUploadProgress(0);
    };

    const handleDeleteMaterial = async (id: string) => {
        setMaterialError("");
        try {
            await api.delete(`/materials/${id}`);
            setMaterials((prev) => prev.filter((material) => material.id !== id));
            if (editingMatId === id) resetMaterialForm();
            notify("Material deleted.");
        } catch (error) {
            setMaterialError(getErrorMessage(error, "Failed to delete PDF material."));
        }
    };

    // --- EXAM QUESTIONS AUTHORING ---
    const handleAddQuestion = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!qPrompt.trim() || !optA.trim() || !optB.trim() || !optC.trim() || !optD.trim()) {
            return;
        }

        const newQ: Question = {
            id: `q-${Date.now()}`,
            courseId: qCourseId,
            examYear: Number(qYear) || 2025,
            sourceType: "previous_exam",
            prompt: qPrompt.trim(),
            options: {
                A: optA.trim(),
                B: optB.trim(),
                C: optC.trim(),
                D: optD.trim(),
            },
            correctOption: correctOpt,
            explanation: explanation.trim() || "Review core course concepts for this item.",
        };

        setQuestions((prev) => [newQ, ...prev]);
        await api.post("/exams/questions", newQ).catch(() => { });
        setQPrompt("");
        setOptA("");
        setOptB("");
        setOptC("");
        setOptD("");
        setExplanation("");
        notify("Exam question authored.");
    };

    const handleDeleteQuestion = async (id: string) => {
        setQuestions((prev) => prev.filter((q) => q.id !== id));
        await api.delete(`/exams/questions/${id}`).catch(() => { });
        notify("Question removed.");
    };

    // --- USERS ACTIVATION / DEACTIVATION ---
    const handleToggleUserActive = async (targetUser: User) => {
        const nextActive = !targetUser.isActive;
        setUsers((prev) =>
            prev.map((u) => (u.id === targetUser.id ? { ...u, isActive: nextActive } : u))
        );
        await api
            .patch(`/admin/users/${targetUser.id}`, { isActive: nextActive })
            .catch(() => { });
        notify(
            `${targetUser.fullName} ${nextActive ? "activated" : "deactivated"}.`
        );
    };

    const tabs: { id: AdminTab; label: string; icon: React.ElementType; count: number }[] = [
        { id: "departments", label: "Departments", icon: Layers, count: departments.length },
        { id: "courses", label: "Courses", icon: BookOpen, count: courses.length },
        { id: "materials", label: "PDF Materials", icon: FileText, count: materials.length },
        { id: "exams", label: "Exam Questions", icon: FileCheck2, count: questions.length },
        { id: "users", label: "Users", icon: Users, count: users.length },
    ];

    return (
        <ProtectedRoute allowedRoles={["admin"]}>
            <div className="flex-1 bg-page text-slate-100">
                {/* Admin Header */}
                <header className="brand-band sticky top-0 z-20 bg-black text-white border-b border-slate-800">
                    <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
                        <div className="flex items-center gap-2.5">
                            <img
                                src="/logo.png"
                                alt="ExitPrep Logo"
                                className="h-10 w-auto object-contain"
                            />
                            <div>
                                <span className="font-bold tracking-tight text-base">Admin</span>
                                <p className="text-[11px] text-slate-400 leading-none">
                                    {adminUser?.fullName || "Administrator"}
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => setIsMobileMenuOpen((open) => !open)}
                            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-slate-200 hover:bg-navy-accent md:hidden"
                            aria-label={isMobileMenuOpen ? "Close admin menu" : "Open admin menu"}
                            aria-expanded={isMobileMenuOpen}
                            aria-controls="admin-mobile-navigation"
                        >
                            {isMobileMenuOpen ? (
                                <X className="w-5 h-5" />
                            ) : (
                                <Menu className="w-5 h-5" />
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={handleLogout}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-navy-accent hover:bg-red-600 text-white transition-colors cursor-pointer"
                        >
                            <LogOut className="w-4 h-4" />
                            Logout
                        </button>
                    </div>
                    <nav
                        id="admin-mobile-navigation"
                        aria-label="Admin sections"
                        hidden={!isMobileMenuOpen}
                        className="md:hidden border-t border-slate-700 bg-navy-accent px-3 py-3"
                    >
                        <div className="mx-auto flex max-w-6xl flex-col gap-2">
                            {tabs.map((tab) => {
                                const Icon = tab.icon;
                                const isActive = activeTab === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => {
                                            setActiveTab(tab.id);
                                            setIsMobileMenuOpen(false);
                                        }}
                                        aria-pressed={isActive}
                                        className={`inline-flex min-h-11 w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-semibold ${
                                            isActive
                                                ? "bg-navy-accent text-white"
                                                : "text-slate-200 hover:bg-slate-700"
                                        }`}
                                    >
                                        <Icon className="w-4 h-4 shrink-0" />
                                        <span className="min-w-0 flex-1">{tab.label}</span>
                                        <span className="rounded-full bg-slate-700 px-2 py-0.5 text-xs">
                                            {tab.count}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </nav>
                </header>

                <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-8 sm:pt-8 space-y-5 sm:space-y-6">
                    {/* Status Banner */}
                    {statusMsg && (
                        <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-sm font-medium flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                            <span>{statusMsg}</span>
                        </div>
                    )}

                    {/* Navigation Tabs */}
                    <nav aria-label="Admin sections" className="hidden md:flex flex-wrap gap-2">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            const isActive = activeTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`inline-flex items-center gap-2 px-3 sm:px-4 py-2.5 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${isActive
                                            ? "bg-navy-accent border-navy-accent text-white shadow-xs"
                                            : "bg-white border-slate-200 text-slate-700 hover:border-blue-300"
                                        }`}
                                >
                                    <Icon className="w-4 h-4" />
                                    {tab.label}
                                    <span
                                        className={`px-2 py-0.5 rounded-full text-xs ${isActive ? "bg-blue-500 text-white" : "bg-slate-100 text-slate-600"
                                            }`}
                                    >
                                        {tab.count}
                                    </span>
                                </button>
                            );
                        })}
                    </nav>

                    {/* 1. DEPARTMENTS TAB */}
                    {activeTab === "departments" && (
                        <div className="grid lg:grid-cols-12 gap-6">
                            <form
                                onSubmit={handleSaveDepartment}
                                className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-4 h-fit"
                            >
                                <h2 className="text-lg font-bold text-slate-900">
                                    {editingDeptId ? "Edit Department" : "Add Department"}
                                </h2>
                                <input
                                    type="text"
                                    required
                                    placeholder="Department Name (e.g. Computer Science)"
                                    value={deptName}
                                    onChange={(e) => setDeptName(e.target.value)}
                                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                                />
                                <input
                                    type="text"
                                    placeholder="Code (e.g. CS)"
                                    value={deptCode}
                                    onChange={(e) => setDeptCode(e.target.value)}
                                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                                />
                                <textarea
                                    rows={2}
                                    placeholder="Short description (optional)"
                                    value={deptDesc}
                                    onChange={(e) => setDeptDesc(e.target.value)}
                                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                                />
                                <div className="flex gap-2">
                                    <button
                                        type="submit"
                                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
                                    >
                                        <Plus className="w-4 h-4" />
                                        {editingDeptId ? "Update" : "Create"}
                                    </button>
                                    {editingDeptId && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEditingDeptId(null);
                                                setDeptName("");
                                                setDeptCode("");
                                                setDeptDesc("");
                                            }}
                                            className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 cursor-pointer"
                                        >
                                            Cancel
                                        </button>
                                    )}
                                </div>
                            </form>

                            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-3">
                                <h2 className="text-lg font-bold text-slate-900 mb-2">
                                    Departments
                                </h2>
                                {departments.map((dept) => (
                                    <div
                                        key={dept.id}
                                        className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4"
                                    >
                                        <div>
                                            <p className="font-bold text-slate-900">
                                                {dept.name}{" "}
                                                <span className="text-xs font-semibold text-blue-600 ml-1">
                                                    ({dept.code || dept.id.toUpperCase()})
                                                </span>
                                            </p>
                                            {dept.description && (
                                                <p className="text-xs text-slate-500 mt-0.5">{dept.description}</p>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setEditingDeptId(dept.id);
                                                    setDeptName(dept.name);
                                                    setDeptCode(dept.code || "");
                                                    setDeptDesc(dept.description || "");
                                                }}
                                                className="p-2 rounded-lg text-slate-600 hover:bg-slate-200 cursor-pointer"
                                                title="Edit"
                                            >
                                                <Edit3 className="w-4 h-4" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteDepartment(dept.id)}
                                                className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                                                title="Delete"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* 2. COURSES TAB */}
                    {activeTab === "courses" && (
                        <div className="grid lg:grid-cols-12 gap-6">
                            <form
                                onSubmit={handleSaveCourse}
                                className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-4 h-fit"
                            >
                                <h2 className="text-lg font-bold text-slate-900">
                                    {editingCourseId ? "Edit Course" : "Add Course"}
                                </h2>
                                <select
                                    required
                                    value={courseDeptId}
                                    onChange={(e) => setCourseDeptId(e.target.value)}
                                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white"
                                >
                                    <option value="" disabled>Select Department</option>
                                    {departments.map((d) => (
                                        <option key={d.id} value={d.id || d._id}>
                                            {d.name}
                                        </option>
                                    ))}
                                </select>
                                <input
                                    type="text"
                                    required
                                    placeholder="Course Code (e.g. COSC3021)"
                                    value={courseCode}
                                    onChange={(e) => setCourseCode(e.target.value)}
                                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                                />
                                <input
                                    type="text"
                                    required
                                    placeholder="Course Title (e.g. Database Systems)"
                                    value={courseTitle}
                                    onChange={(e) => setCourseTitle(e.target.value)}
                                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                                />
                                <button
                                    type="submit"
                                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
                                >
                                    <Plus className="w-4 h-4" />
                                    {editingCourseId ? "Update Course" : "Add Course"}
                                </button>
                            </form>

                            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-3">
                                <h2 className="text-lg font-bold text-slate-900 mb-2">Courses</h2>
                                {courses.map((course) => {
                                    const dept = departments.find((d) => d.id === course.departmentId);
                                    return (
                                        <div
                                            key={course.id}
                                            className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4"
                                        >
                                            <div>
                                                <span className="text-xs font-bold text-blue-600">
                                                    {course.code} • {dept?.name || course.departmentId}
                                                </span>
                                                <p className="font-bold text-slate-900">{course.title}</p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setEditingCourseId(course.id);
                                                        setCourseDeptId(course.departmentId);
                                                        setCourseCode(course.code);
                                                        setCourseTitle(course.title);
                                                    }}
                                                    className="p-2 rounded-lg text-slate-600 hover:bg-slate-200 cursor-pointer"
                                                >
                                                    <Edit3 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDeleteCourse(course.id)}
                                                    className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* 3. MATERIALS TAB */}
                    {activeTab === "materials" && (
                        <div className="grid lg:grid-cols-12 gap-6">
                            <form
                                onSubmit={handleSaveMaterial}
                                className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-4 h-fit"
                            >
                                <h2 className="text-lg font-bold text-slate-900">
                                    {editingMatId ? "Replace PDF Material" : "Upload PDF Material"}
                                </h2>
                                <label
                                    htmlFor="materialDepartment"
                                    className="block text-sm font-medium text-slate-700"
                                >
                                    Department
                                </label>
                                <select
                                    id="materialDepartment"
                                    required
                                    value={matDepartmentId}
                                    onChange={(event) => {
                                        setMatDepartmentId(event.target.value);
                                        setMatCourseId("");
                                    }}
                                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white"
                                >
                                    <option value="" disabled>Select Department</option>
                                    {departments.map((department) => (
                                        <option key={department.id} value={department.id}>
                                            {department.name}
                                        </option>
                                    ))}
                                </select>
                                <label
                                    htmlFor="materialCourse"
                                    className="block text-sm font-medium text-slate-700"
                                >
                                    Course
                                </label>
                                <select
                                    id="materialCourse"
                                    required
                                    value={matCourseId}
                                    onChange={(e) => setMatCourseId(e.target.value)}
                                    disabled={!matDepartmentId || availableMaterialCourses.length === 0}
                                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white"
                                >
                                    <option value="" disabled>
                                        {!matDepartmentId
                                            ? "Select a department first"
                                            : availableMaterialCourses.length === 0
                                                ? "No courses registered under this department"
                                                : "Select Course"}
                                    </option>
                                    {availableMaterialCourses.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.code} — {c.title}
                                        </option>
                                    ))}
                                </select>
                                <input
                                    type="text"
                                    required
                                    placeholder="Material Title"
                                    value={matTitle}
                                    onChange={(e) => setMatTitle(e.target.value)}
                                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                                />
                                <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
                                    <button
                                        type="button"
                                        aria-pressed={materialSource === "file"}
                                        onClick={() => setMaterialSource("file")}
                                        className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${materialSource === "file" ? "bg-white text-blue-700 shadow-sm" : "text-slate-600"}`}
                                    >
                                        Upload PDF
                                    </button>
                                    <button
                                        type="button"
                                        aria-pressed={materialSource === "url"}
                                        onClick={() => setMaterialSource("url")}
                                        className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${materialSource === "url" ? "bg-white text-blue-700 shadow-sm" : "text-slate-600"}`}
                                    >
                                        Use PDF URL
                                    </button>
                                </div>
                                {materialSource === "file" ? (
                                    <div
                                        onDragOver={(event) => event.preventDefault()}
                                        onDrop={(event) => {
                                            event.preventDefault();
                                            chooseMaterialFile(event.dataTransfer.files[0]);
                                        }}
                                        className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 p-4 sm:p-5 text-center hover:border-blue-400"
                                    >
                                        <label
                                            htmlFor="materialPdf"
                                            className="flex cursor-pointer flex-col items-center gap-2 text-sm text-slate-600"
                                        >
                                            <Upload className="h-6 w-6 text-blue-600" />
                                            <span className="font-semibold text-slate-800">
                                                {matFile ? matFile.name : "Drop a PDF here or browse"}
                                            </span>
                                            <span className="text-xs">PDF only · maximum 20 MB</span>
                                            <input
                                                key={filePickerKey}
                                                id="materialPdf"
                                                type="file"
                                                accept="application/pdf,.pdf"
                                                className="sr-only"
                                                onChange={(event) =>
                                                    chooseMaterialFile(event.target.files?.[0])
                                                }
                                            />
                                        </label>
                                        {matFile && (
                                            <div className="mt-3 flex items-center justify-center gap-2 text-xs text-slate-500">
                                                <span>{(matFile.size / (1024 * 1024)).toFixed(2)} MB</span>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setMatFile(null);
                                                        setFilePickerKey((key) => key + 1);
                                                    }}
                                                    className="font-semibold text-red-600 hover:text-red-700"
                                                >
                                                    Remove
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <input
                                        type="url"
                                        required
                                        placeholder="Cloud PDF URL (https://.../notes.pdf)"
                                        value={matFileUrl}
                                        onChange={(event) => setMatFileUrl(event.target.value)}
                                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl"
                                    />
                                )}
                                {materialError && (
                                    <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                                        {materialError}
                                    </p>
                                )}
                                {savingMaterial && materialSource === "file" && (
                                    <div className="space-y-1">
                                        <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                                            <div
                                                className="h-full bg-blue-600 transition-all"
                                                style={{ width: `${uploadProgress}%` }}
                                            />
                                        </div>
                                        <p className="text-right text-xs text-slate-500">{uploadProgress}%</p>
                                    </div>
                                )}
                                <button
                                    type="submit"
                                    disabled={savingMaterial || !matDepartmentId || availableMaterialCourses.length === 0}
                                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400 text-white text-sm font-semibold cursor-pointer"
                                >
                                    {savingMaterial ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            {materialSource === "file" ? `Uploading ${uploadProgress}%` : "Saving..."}
                                        </>
                                    ) : (
                                        <>
                                            <Plus className="w-4 h-4" />
                                            {editingMatId ? "Replace Material" : "Save Material"}
                                        </>
                                    )}
                                </button>
                                {editingMatId && (
                                    <button
                                        type="button"
                                        onClick={resetMaterialForm}
                                        disabled={savingMaterial}
                                        className="ml-3 text-sm font-semibold text-slate-600 hover:text-slate-900"
                                    >
                                        Cancel
                                    </button>
                                )}
                            </form>

                            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-3">
                                <h2 className="text-lg font-bold text-slate-900 mb-2">
                                    Uploaded PDF Materials
                                </h2>
                                {materials.map((mat) => (
                                    <div
                                        key={mat.id}
                                        className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                                    >
                                        <div className="min-w-0">
                                            <p className="font-bold text-slate-900 truncate">{mat.title}</p>
                                            <p className="text-xs text-slate-500 truncate mt-0.5">
                                                {mat.fileUrl} • {mat.uploadedAt}
                                            </p>
                                            <a
                                                href={mat.fileUrl}
                                                download
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
                                            >
                                                Preview / Download PDF
                                                <ExternalLink className="h-3.5 w-3.5" />
                                            </a>
                                            <a
                                                href={mat.fileName ? `${mat.fileUrl}${mat.fileUrl.includes("?") ? "&" : "?"}download=1` : mat.fileUrl}
                                                download
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="ml-4 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
                                            >
                                                Download
                                            </a>
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const materialCourse = courses.find(
                                                        (course) => course.id === mat.courseId
                                                    );
                                                    const courseDepartmentIdentifiers =
                                                        materialCourse
                                                            ? getCourseDepartmentIdentifiers(materialCourse)
                                                            : new Set<string>();
                                                    const materialDepartment = departments.find(
                                                        (department) =>
                                                            Array.from(
                                                                getDepartmentIdentifiers(department)
                                                            ).some((identifier) =>
                                                                courseDepartmentIdentifiers.has(identifier)
                                                            )
                                                    );
                                                    setEditingMatId(mat.id);
                                                    setMatDepartmentId(
                                                        materialDepartment?.id ||
                                                            materialDepartment?._id ||
                                                            ""
                                                    );
                                                    setMatCourseId(mat.courseId);
                                                    setMatTitle(mat.title);
                                                    setMatFileUrl(mat.fileUrl);
                                                    setMatFile(null);
                                                    setMaterialSource("url");
                                                    setMaterialError("");
                                                }}
                                                className="p-2 rounded-lg text-slate-600 hover:bg-slate-200 cursor-pointer"
                                                title="Replace"
                                            >
                                                <Edit3 className="w-4 h-4" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteMaterial(mat.id)}
                                                className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                                                title="Delete"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                                {materials.length === 0 && (
                                    <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                                        No PDF materials uploaded yet.
                                    </p>
                                )}
                            </div>
                        </div>
                    )}

                    {/* 4. EXAM QUESTIONS TAB */}
                    {activeTab === "exams" && (
                        <div className="grid lg:grid-cols-12 gap-6">
                            <form
                                onSubmit={handleAddQuestion}
                                className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-3 h-fit"
                            >
                                <h2 className="text-lg font-bold text-slate-900">
                                    Author Previous Exit Exam Question
                                </h2>
                                <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-3">
                                    <select
                                        value={qCourseId}
                                        onChange={(e) => setQCourseId(e.target.value)}
                                        className="px-3 py-2 text-sm border border-slate-300 rounded-xl bg-white"
                                    >
                                        {courses.map((c) => (
                                            <option key={c.id} value={c.id}>
                                                {c.code}
                                            </option>
                                        ))}
                                    </select>
                                    <input
                                        type="number"
                                        placeholder="Year (e.g. 2025)"
                                        value={qYear}
                                        onChange={(e) => setQYear(e.target.value)}
                                        className="px-3 py-2 text-sm border border-slate-300 rounded-xl"
                                    />
                                </div>
                                <textarea
                                    rows={2}
                                    required
                                    placeholder="Question prompt..."
                                    value={qPrompt}
                                    onChange={(e) => setQPrompt(e.target.value)}
                                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
                                />
                                <input
                                    type="text"
                                    required
                                    placeholder="Option A"
                                    value={optA}
                                    onChange={(e) => setOptA(e.target.value)}
                                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                                />
                                <input
                                    type="text"
                                    required
                                    placeholder="Option B"
                                    value={optB}
                                    onChange={(e) => setOptB(e.target.value)}
                                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                                />
                                <input
                                    type="text"
                                    required
                                    placeholder="Option C"
                                    value={optC}
                                    onChange={(e) => setOptC(e.target.value)}
                                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                                />
                                <input
                                    type="text"
                                    required
                                    placeholder="Option D"
                                    value={optD}
                                    onChange={(e) => setOptD(e.target.value)}
                                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl"
                                />
                                <select
                                    value={correctOpt}
                                    onChange={(e) =>
                                        setCorrectOpt(e.target.value as "A" | "B" | "C" | "D")
                                    }
                                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl bg-white"
                                >
                                    <option value="A">Correct Answer: Option A</option>
                                    <option value="B">Correct Answer: Option B</option>
                                    <option value="C">Correct Answer: Option C</option>
                                    <option value="D">Correct Answer: Option D</option>
                                </select>
                                <input
                                    type="text"
                                    placeholder="Explanation for students..."
                                    value={explanation}
                                    onChange={(e) => setExplanation(e.target.value)}
                                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-xl"
                                />
                                <button
                                    type="submit"
                                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
                                >
                                    <Plus className="w-4 h-4" />
                                    Save Question
                                </button>
                            </form>

                            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-3">
                                <h2 className="text-lg font-bold text-slate-900 mb-2">
                                    Authored Questions ({questions.length})
                                </h2>
                                {questions.map((item) => (
                                    <div
                                        key={item.id}
                                        className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-4"
                                    >
                                        <div>
                                            <span className="text-xs font-bold text-blue-600">
                                                Year {item.examYear || "N/A"} • Answer: {item.correctOption}
                                            </span>
                                            <p className="font-semibold text-slate-900 mt-0.5">
                                                {item.prompt}
                                            </p>
                                            <p className="text-xs text-slate-500 mt-1">
                                                {item.explanation}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => handleDeleteQuestion(item.id)}
                                            className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer shrink-0"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* 5. USERS TAB */}
                    {activeTab === "users" && (
                        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-4">
                            <h2 className="text-lg font-bold text-slate-900">
                                User Accounts & Status
                            </h2>

                            <div className="divide-y divide-slate-100">
                                {users.map((u) => (
                                    <div
                                        key={u.id}
                                        className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                                    >
                                        <div>
                                            <p className="font-bold text-slate-900">
                                                {u.fullName}{" "}
                                                <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-700 ml-1">
                                                    {u.role}
                                                </span>
                                            </p>
                                            <p className="text-xs text-slate-500 mt-0.5">
                                                {u.email} • {u.university}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            {u.isActive ? (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700">
                                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                                    Active
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700">
                                                    <XCircle className="w-3.5 h-3.5" />
                                                    Deactivated
                                                </span>
                                            )}

                                            <button
                                                type="button"
                                                onClick={() => handleToggleUserActive(u)}
                                                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${u.isActive
                                                        ? "border-rose-200 text-rose-700 hover:bg-rose-50"
                                                        : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                                                    }`}
                                            >
                                                {u.isActive ? "Deactivate" : "Activate"}
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </ProtectedRoute>
    );
}