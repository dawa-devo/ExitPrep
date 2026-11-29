"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
    BookOpen,
    FileText,
    Sparkles,
    ExternalLink,
    CheckCircle2,
    XCircle,
    Loader2,
    ArrowRight,
    Layers,
    HelpCircle,
} from "lucide-react";
import ProtectedRoute from "@/components/ProtectedRoute";
import StudentNavbar from "@/components/StudentNavbar";
import { api, getErrorMessage } from "@/services/api";
import { Course, Material, Question, User } from "@/types";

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

const FALLBACK_MATERIALS: Material[] = [
    {
        id: "m1",
        courseId: "c1",
        title: "Relational Model, SQL & Normalization (Chapters 1–4)",
        fileUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
        uploadedAt: "2026-10-12",
    },
    {
        id: "m2",
        courseId: "c1",
        title: "Transactions, Concurrency Control & Recovery",
        fileUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
        uploadedAt: "2026-10-18",
    },
    {
        id: "m3",
        courseId: "c2",
        title: "Process Scheduling, Deadlocks & Memory Management",
        fileUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
        uploadedAt: "2026-10-20",
    },
    {
        id: "m4",
        courseId: "c3",
        title: "OSI/TCP-IP Layers, Routing & Network Security",
        fileUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
        uploadedAt: "2026-10-25",
    },
];

function buildFallbackAiQuestions(material: Material): Question[] {
    return [
        {
            id: `${material.id}-ai-1`,
            courseId: material.courseId,
            sourceType: "ai_generated",
            prompt: `Based on "${material.title}", which core principle best ensures system consistency and structured problem-solving in this topic?`,
            options: {
                A: "Eliminating redundant dependencies and enforcing well-defined constraints",
                B: "Storing unstructured data without validation rules",
                C: "Bypassing concurrency and state checks for faster execution",
                D: "Hardcoding environment-specific logic directly into storage",
            },
            correctOption: "A",
            explanation:
                "Enforcing well-defined constraints and removing unnecessary dependencies prevents anomalies and preserves consistency across operations.",
        },
        {
            id: `${material.id}-ai-2`,
            courseId: material.courseId,
            sourceType: "ai_generated",
            prompt: `When reviewing key concepts from "${material.title}", what is the primary trade-off engineers must evaluate?`,
            options: {
                A: "UI color palette vs. font weight",
                B: "Performance throughput vs. resource isolation and reliability",
                C: "Printer resolution vs. file naming",
                D: "Keyboard layout vs. monitor brightness",
            },
            correctOption: "B",
            explanation:
                "Core computer science and engineering systems balance throughput/latency against isolation, fault tolerance, and reliability.",
        },
        {
            id: `${material.id}-ai-3`,
            courseId: material.courseId,
            sourceType: "ai_generated",
            prompt: `In an exit exam scenario covering "${material.title}", which diagnostic step should be taken first when a failure occurs?`,
            options: {
                A: "Immediately delete all existing logs and restart",
                B: "Ignore error codes and repeat the exact same input",
                C: "Isolate the failing component and verify state invariants",
                D: "Change unrelated modules at random",
            },
            correctOption: "C",
            explanation:
                "Isolating the failing component and checking state invariants identifies the root cause systematically without introducing new faults.",
        },
    ];
}

function MaterialsContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const initialCourseId = searchParams.get("courseId") || "";

    const [user, setUser] = useState<User | null>(null);
    const [selectedDeptId, setSelectedDeptId] = useState<string>("");
    const [courses, setCourses] = useState<Course[]>(FALLBACK_COURSES);
    const [materials, setMaterials] = useState<Material[]>(FALLBACK_MATERIALS);

    const [selectedCourseId, setSelectedCourseId] = useState<string>(initialCourseId);
    const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null);

    // AI Practice state
    const [generatingAi, setGeneratingAi] = useState(false);
    const [aiError, setAiError] = useState("");
    const [aiQuestions, setAiQuestions] = useState<Question[]>([]);
    const [selectedAnswers, setSelectedAnswers] = useState<Record<string, "A" | "B" | "C" | "D">>({});
    const [submittedPractice, setSubmittedPractice] = useState(false);

    useEffect(() => {
        const rawUser = localStorage.getItem("exitprep_user");

        if (rawUser) {
            try {
                const parsed: User = JSON.parse(rawUser);
                setUser(parsed);
                setSelectedDeptId(parsed.departmentId || "");
            } catch {
                setSelectedDeptId("");
            }
        }

        const fetchData = async () => {
            try {
                const [courseRes, matRes] = await Promise.all([
                    api.get<Course[]>("/courses"),
                    api.get<Material[]>("/materials"),
                ]);
                if (Array.isArray(courseRes.data)) {
                    setCourses(courseRes.data);
                }
                if (Array.isArray(matRes.data)) {
                    setMaterials(matRes.data);
                }
            } catch {
                // Use fallback courses & materials when backend is offline
            }
        };

        fetchData();
    }, []);

    const departmentCourses = useMemo(
        () => courses.filter((c) => c.departmentId === selectedDeptId),
        [courses, selectedDeptId]
    );

    // Automatically pick the first course if none is selected
    useEffect(() => {
        if (departmentCourses.length > 0) {
            const exists = departmentCourses.some((c) => c.id === selectedCourseId);
            if (!exists) {
                setSelectedCourseId(departmentCourses[0].id);
            }
        } else {
            setSelectedCourseId("");
        }
    }, [departmentCourses, selectedCourseId]);

    const courseMaterials = useMemo(() => {
        const departmentCourseIds = new Set(departmentCourses.map((course) => course.id));
        return materials.filter(
            (material) =>
                departmentCourseIds.has(material.courseId) &&
                material.courseId === selectedCourseId
        );
    }, [departmentCourses, materials, selectedCourseId]);

    // Automatically select the first material when course changes
    useEffect(() => {
        if (courseMaterials.length > 0) {
            setSelectedMaterial((prev) =>
                prev && courseMaterials.some((m) => m.id === prev.id)
                    ? prev
                    : courseMaterials[0]
            );
        } else {
            setSelectedMaterial(null);
        }
        setAiQuestions([]);
        setSelectedAnswers({});
        setSubmittedPractice(false);
        setAiError("");
    }, [courseMaterials]);

    // Track recently accessed material
    const handleSelectMaterial = (material: Material) => {
        setSelectedMaterial(material);
        setAiQuestions([]);
        setSelectedAnswers({});
        setSubmittedPractice(false);
        setAiError("");

        try {
            const raw = localStorage.getItem("exitprep_recent_items");
            const existing = raw ? JSON.parse(raw) : [];
            const updated = [
                {
                    id: `mat-${material.id}`,
                    title: material.title,
                    type: "Material",
                    href: `/materials?courseId=${material.courseId}`,
                    accessedAt: "Just now",
                },
                ...existing.filter((item: { id: string }) => item.id !== `mat-${material.id}`),
            ].slice(0, 6);
            localStorage.setItem("exitprep_recent_items", JSON.stringify(updated));
        } catch {
            // ignore storage errors
        }
    };

    const handleGenerateAiQuestions = async () => {
        if (!selectedMaterial) return;

        setGeneratingAi(true);
        setAiError("");
        setSelectedAnswers({});
        setSubmittedPractice(false);

        try {
            const res = await api.post<{ questions: Question[] }>(
                `/materials/${selectedMaterial.id}/generate-questions`,
                { count: 5 }
            );
            if (Array.isArray(res.data?.questions) && res.data.questions.length > 0) {
                setAiQuestions(res.data.questions);
            } else {
                setAiQuestions(buildFallbackAiQuestions(selectedMaterial));
            }
        } catch (err) {
            // Fall back to sample AI questions if backend AI endpoint isn't running yet
            setAiError(
                `${getErrorMessage(err, "Backend AI service offline")} — showing preview AI questions for this material.`
            );
            setAiQuestions(buildFallbackAiQuestions(selectedMaterial));
        } finally {
            setGeneratingAi(false);
        }
    };

    const handleSelectAnswer = (questionId: string, option: "A" | "B" | "C" | "D") => {
        if (submittedPractice) return;
        setSelectedAnswers((prev) => ({ ...prev, [questionId]: option }));
    };

    const score = useMemo(() => {
        return aiQuestions.reduce(
            (acc, q) => (selectedAnswers[q.id] === q.correctOption ? acc + 1 : acc),
            0
        );
    }, [aiQuestions, selectedAnswers]);

    const handleSubmitPractice = async () => {
        if (!selectedMaterial || aiQuestions.length === 0) return;
        setSubmittedPractice(true);

        const attemptPayload = {
            id: `attempt-${Date.now()}`,
            userId: user?.id || "u1",
            mode: "practice" as const,
            courseId: selectedMaterial.courseId,
            title: `AI Practice: ${selectedMaterial.title}`,
            score,
            totalQuestions: aiQuestions.length,
            completedAt: new Date().toISOString(),
        };

        try {
            const rawHistory = localStorage.getItem("exitprep_results_history");
            const history = rawHistory ? JSON.parse(rawHistory) : [];
            localStorage.setItem(
                "exitprep_results_history",
                JSON.stringify([attemptPayload, ...history])
            );
            localStorage.setItem("exitprep_last_result", JSON.stringify(attemptPayload));
            await api.post("/attempts", attemptPayload);
        } catch {
            // Saved locally so Results page still works offline
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            <StudentNavbar user={user} />

            <main className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-5 sm:space-y-6">
                {/* Header & Course Filter */}
                <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-600 uppercase tracking-wider">
                            <BookOpen className="w-4 h-4" />
                            Study Materials & AI Practice
                        </div>
                        <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
                            PDF Reader & AI Mock Questions
                        </h1>
                        <p className="text-sm text-slate-600 mt-0.5">
                            Select a course, read its PDF material, and generate AI practice
                            questions to check your understanding.
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                        <div className="w-full min-w-0 sm:w-auto">
                            <label htmlFor="courseSelect" className="sr-only">
                                Select Course
                            </label>
                            <select
                                id="courseSelect"
                                value={selectedCourseId}
                                onChange={(e) => setSelectedCourseId(e.target.value)}
                                className="w-full sm:w-64 px-3.5 py-2.5 text-sm font-medium bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                {departmentCourses.length === 0 ? (
                                    <option value="">No courses in department</option>
                                ) : (
                                    departmentCourses.map((course) => (
                                        <option key={course.id} value={course.id}>
                                            {course.code} — {course.title}
                                        </option>
                                    ))
                                )}
                            </select>
                        </div>

                        <div className="inline-flex max-w-full items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border border-emerald-200 bg-emerald-50 text-center text-xs font-semibold text-emerald-800">
                            <Layers className="w-4 h-4" />
                            {selectedDeptId ? "Locked to your department" : "Choose a department on your dashboard"}
                        </div>
                    </div>
                </div>

                {/* Main Workspace: Material List + PDF Reader */}
                <div className="grid lg:grid-cols-12 gap-6">
                    {/* Left Column: Course Materials */}
                    <aside className="lg:col-span-4 space-y-3">
                        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 px-1">
                            Course Materials ({courseMaterials.length})
                        </h2>

                        {courseMaterials.length === 0 ? (
                            <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-4 sm:p-6 text-center space-y-2">
                                <FileText className="w-8 h-8 text-slate-400 mx-auto" />
                                <p className="text-sm font-semibold text-slate-700">
                                    No PDF materials uploaded yet
                                </p>
                                <p className="text-xs text-slate-500">
                                    Select another course above or check back once your admin
                                    uploads notes.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-2.5">
                                {courseMaterials.map((mat) => {
                                    const isActive = selectedMaterial?.id === mat.id;
                                    return (
                                        <button
                                            key={mat.id}
                                            type="button"
                                            onClick={() => handleSelectMaterial(mat)}
                                            className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${isActive
                                                    ? "bg-blue-50/80 border-blue-600 shadow-sm"
                                                    : "bg-white border-slate-200 hover:border-blue-300"
                                                }`}
                                        >
                                            <div className="flex items-start gap-3">
                                                <div
                                                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${isActive
                                                            ? "bg-blue-600 text-white"
                                                            : "bg-slate-100 text-slate-600"
                                                        }`}
                                                >
                                                    <FileText className="w-4 h-4" />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-sm font-bold text-slate-900 line-clamp-2">
                                                        {mat.title}
                                                    </p>
                                                    <p className="text-xs text-slate-500 mt-1">
                                                        Uploaded: {mat.uploadedAt}
                                                    </p>
                                                </div>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </aside>

                    {/* Right Column: PDF Viewer + Generate AI Questions CTA */}
                    <section className="lg:col-span-8 min-w-0 space-y-4">
                        {selectedMaterial ? (
                            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                                {/* PDF Toolbar */}
                                <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70">
                                    <div>
                                        <h2 className="text-base font-bold text-slate-900">
                                            {selectedMaterial.title}
                                        </h2>
                                        <p className="text-xs text-slate-500">
                                            PDF Material Reader
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2.5">
                                        <a
                                            href={selectedMaterial.fileUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700"
                                        >
                                            Open PDF
                                            <ExternalLink className="w-3.5 h-3.5" />
                                        </a>
                                        <a
                                            href={
                                                selectedMaterial.fileName
                                                    ? `${selectedMaterial.fileUrl}${selectedMaterial.fileUrl.includes("?") ? "&" : "?"}download=1`
                                                    : selectedMaterial.fileUrl
                                            }
                                            download
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700"
                                        >
                                            Download PDF
                                        </a>

                                        <button
                                            type="button"
                                            onClick={handleGenerateAiQuestions}
                                            disabled={generatingAi}
                                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-xs font-semibold shadow-sm transition-colors cursor-pointer"
                                        >
                                            {generatingAi ? (
                                                <>
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                    Generating AI Questions...
                                                </>
                                            ) : (
                                                <>
                                                    <Sparkles className="w-4 h-4" />
                                                    Generate AI Practice Questions
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>

                                {/* Embedded PDF Reader */}
                                <div className="pdf-reader-frame w-full h-[60vh] min-h-[280px] max-h-[460px] bg-slate-100">
                                    <iframe
                                        src={selectedMaterial.fileUrl}
                                        title={selectedMaterial.title}
                                        className="w-full h-full border-0"
                                    />
                                </div>
                            </div>
                        ) : (
                            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
                                Select a material on the left to open the PDF reader.
                            </div>
                        )}
                    </section>
                </div>

                {/* AI-Generated Mock Questions Section */}
                {aiQuestions.length > 0 && (
                    <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 lg:p-8 shadow-sm space-y-5 sm:space-y-6">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4">
                            <div>
                                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600">
                                    <Sparkles className="w-4 h-4" />
                                    AI-Generated Mock Practice
                                </div>
                                <h2 className="text-xl font-bold text-slate-900 mt-1">
                                    Test Your Understanding
                                </h2>
                            </div>

                            {submittedPractice && (
                                <div className="px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-bold">
                                    Score: {score} / {aiQuestions.length} (
                                    {Math.round((score / aiQuestions.length) * 100)}%)
                                </div>
                            )}
                        </div>

                        {aiError && (
                            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5">
                                {aiError}
                            </p>
                        )}

                        <div className="space-y-6">
                            {aiQuestions.map((q, index) => {
                                const chosen = selectedAnswers[q.id];
                                return (
                                    <div
                                        key={q.id}
                                        className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4"
                                    >
                                        <p className="font-semibold text-slate-900">
                                            <span className="text-blue-600 mr-2">Q{index + 1}.</span>
                                            {q.prompt}
                                        </p>

                                        <div className="grid sm:grid-cols-2 gap-3">
                                            {(["A", "B", "C", "D"] as const).map((optKey) => {
                                                const isSelected = chosen === optKey;
                                                const isCorrect = q.correctOption === optKey;

                                                let style =
                                                    "bg-white border-slate-200 hover:border-blue-400 text-slate-800";
                                                if (submittedPractice) {
                                                    if (isCorrect) {
                                                        style =
                                                            "bg-emerald-50 border-emerald-500 text-emerald-900 font-medium";
                                                    } else if (isSelected && !isCorrect) {
                                                        style =
                                                            "bg-red-50 border-red-400 text-red-900";
                                                    }
                                                } else if (isSelected) {
                                                    style =
                                                        "bg-blue-50 border-blue-600 text-blue-900 font-medium";
                                                }

                                                return (
                                                    <button
                                                        key={optKey}
                                                        type="button"
                                                        onClick={() => handleSelectAnswer(q.id, optKey)}
                                                        className={`text-left p-3.5 rounded-xl border text-sm transition-all flex items-start gap-2.5 cursor-pointer ${style}`}
                                                    >
                                                        <span className="font-bold shrink-0">{optKey}.</span>
                                                        <span className="flex-1">{q.options[optKey]}</span>
                                                        {submittedPractice && isCorrect && (
                                                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                                        )}
                                                        {submittedPractice && isSelected && !isCorrect && (
                                                            <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                                                        )}
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        {submittedPractice && (
                                            <div className="p-3.5 rounded-xl bg-white border border-blue-200 text-sm text-slate-700 flex items-start gap-2.5">
                                                <HelpCircle className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                                                <div>
                                                    <span className="font-semibold text-slate-900">
                                                        Explanation:{" "}
                                                    </span>
                                                    {q.explanation}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                            {!submittedPractice ? (
                                <button
                                    type="button"
                                    onClick={handleSubmitPractice}
                                    disabled={Object.keys(selectedAnswers).length < aiQuestions.length}
                                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-semibold text-sm transition-colors cursor-pointer"
                                >
                                    Check Answers & See Explanations
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => router.push("/results")}
                                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors cursor-pointer"
                                >
                                    View Full Results Summary
                                    <ArrowRight className="w-4 h-4" />
                                </button>
                            )}
                        </div>
                    </section>
                )}
            </main>
        </div>
    );
}

export default function MaterialsPage() {
    return (
        <ProtectedRoute allowedRoles={["student"]}>
            <Suspense
                fallback={
                    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
                        <Loader2 className="w-7 h-7 animate-spin text-blue-600" />
                    </div>
                }
            >
                <MaterialsContent />
            </Suspense>
        </ProtectedRoute>
    );
}