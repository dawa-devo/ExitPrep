"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
    FileCheck2,
    Timer,
    BookOpenCheck,
    CheckCircle2,
    XCircle,
    HelpCircle,
    ArrowRight,
    RotateCcw,
    Calendar,
} from "lucide-react";
import ProtectedRoute from "@/components/ProtectedRoute";
import StudentNavbar from "@/components/StudentNavbar";
import { api } from "@/services/api";
import { Course, Question, User } from "@/types";

interface ExamArchiveItem {
    id: string;
    title: string;
    departmentId: string;
    courseId: string;
    year: number;
    durationMinutes: number;
    questions: Question[];
}

const FALLBACK_COURSES: Course[] = [
    { id: "c1", departmentId: "cs", code: "COSC3021", title: "Database Management Systems" },
    { id: "c2", departmentId: "cs", code: "COSC3041", title: "Operating Systems" },
    { id: "c3", departmentId: "cs", code: "COSC3061", title: "Computer Networks & Security" },
    { id: "c4", departmentId: "cs", code: "COSC4011", title: "Design & Analysis of Algorithms" },
    { id: "c5", departmentId: "se", code: "SENG3012", title: "Software Architecture & Design" },
    { id: "c7", departmentId: "it", code: "ITEC3031", title: "System & Network Administration" },
];

const FALLBACK_EXAMS: ExamArchiveItem[] = [
    {
        id: "ex-2025-cs",
        title: "Exit Exam — Core Computing & Systems (2025)",
        departmentId: "cs",
        courseId: "c1",
        year: 2025,
        durationMinutes: 15,
        questions: [
            {
                id: "q-2025-1",
                courseId: "c1",
                examYear: 2025,
                sourceType: "previous_exam",
                prompt:
                    "Which normal form eliminates transitive functional dependencies from a relational table?",
                options: {
                    A: "First Normal Form (1NF)",
                    B: "Second Normal Form (2NF)",
                    C: "Third Normal Form (3NF)",
                    D: "Boyce-Codd Normal Form (BCNF) only for multivalued attributes",
                },
                correctOption: "C",
                explanation:
                    "3NF requires the table to be in 2NF and every non-key attribute to be non-transitively dependent on the primary key.",
            },
            {
                id: "q-2025-2",
                courseId: "c2",
                examYear: 2025,
                sourceType: "previous_exam",
                prompt:
                    "Which of the following conditions is NOT one of Coffman's four necessary conditions for deadlock?",
                options: {
                    A: "Mutual exclusion",
                    B: "Hold and wait",
                    C: "Preemption allowed",
                    D: "Circular wait",
                },
                correctOption: "C",
                explanation:
                    "Deadlock requires 'no preemption' (resources cannot be forcibly taken away), not preemption allowed.",
            },
            {
                id: "q-2025-3",
                courseId: "c3",
                examYear: 2025,
                sourceType: "previous_exam",
                prompt:
                    "Which protocol translates IP addresses into link-layer (MAC) addresses on a local network?",
                options: {
                    A: "DNS",
                    B: "ARP",
                    C: "SMTP",
                    D: "FTP",
                },
                correctOption: "B",
                explanation:
                    "Address Resolution Protocol (ARP) maps an IPv4 address to a physical MAC address within a local subnet.",
            },
        ],
    },
    {
        id: "ex-2024-cs",
        title: "Exit Exam — Core Computing & Systems (2024)",
        departmentId: "cs",
        courseId: "c4",
        year: 2024,
        durationMinutes: 15,
        questions: [
            {
                id: "q-2024-1",
                courseId: "c4",
                examYear: 2024,
                sourceType: "previous_exam",
                prompt:
                    "What is the worst-case time complexity of binary search on a sorted array of n elements?",
                options: {
                    A: "O(1)",
                    B: "O(log n)",
                    C: "O(n)",
                    D: "O(n log n)",
                },
                correctOption: "B",
                explanation:
                    "Binary search halves the search space at each step, yielding O(log n) worst-case time complexity.",
            },
            {
                id: "q-2024-2",
                courseId: "c1",
                examYear: 2024,
                sourceType: "previous_exam",
                prompt:
                    "Which ACID property guarantees that committed transactions remain durable even after a power failure?",
                options: {
                    A: "Atomicity",
                    B: "Consistency",
                    C: "Isolation",
                    D: "Durability",
                },
                correctOption: "D",
                explanation:
                    "Durability ensures once a transaction commits, its changes persist in non-volatile storage despite crashes.",
            },
        ],
    },
    {
        id: "ex-2025-se",
        title: "Exit Exam — Software Engineering (2025)",
        departmentId: "se",
        courseId: "c5",
        year: 2025,
        durationMinutes: 15,
        questions: [
            {
                id: "q-se-1",
                courseId: "c5",
                examYear: 2025,
                sourceType: "previous_exam",
                prompt:
                    "Which architectural style organizes a system into loosely coupled, independently deployable services?",
                options: {
                    A: "Monolithic Big Ball of Mud",
                    B: "Microservices Architecture",
                    C: "Batch Sequential",
                    D: "Single-File Script",
                },
                correctOption: "B",
                explanation:
                    "Microservices structure applications around business capabilities with independent deployment and clear boundaries.",
            },
        ],
    },
];

function formatTime(totalSeconds: number): string {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function ExamsPage() {
    const router = useRouter();

    const [user, setUser] = useState<User | null>(null);
    const [selectedDeptId, setSelectedDeptId] = useState<string>("");
    const [courses, setCourses] = useState<Course[]>(FALLBACK_COURSES);
    const [exams, setExams] = useState<ExamArchiveItem[]>(FALLBACK_EXAMS);

    const [selectedYear, setSelectedYear] = useState<string>("all");
    const [mode, setMode] = useState<"practice" | "exam">("practice");
    const [activeExam, setActiveExam] = useState<ExamArchiveItem | null>(null);

    const [answers, setAnswers] = useState<Record<string, "A" | "B" | "C" | "D">>({});
    const [submitted, setSubmitted] = useState(false);
    const [secondsLeft, setSecondsLeft] = useState<number>(0);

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

        const fetchExams = async () => {
            try {
                const [courseRes, examRes] = await Promise.all([
                    api.get<Course[]>("/courses"),
                    api.get<ExamArchiveItem[]>("/exams"),
                ]);
                if (Array.isArray(courseRes.data)) {
                    setCourses(courseRes.data);
                }
                if (Array.isArray(examRes.data)) {
                    setExams(examRes.data);
                }
            } catch {
                // Fallback exams stay active when backend is offline
            }
        };

        fetchExams();
    }, []);

    const departmentExams = useMemo(() => {
        if (!selectedDeptId) return [];
        const departmentCourseIds = new Set(
            courses
                .filter((course) => course.departmentId === selectedDeptId)
                .map((course) => course.id)
        );
        return exams
            .filter((exam) => exam.departmentId === selectedDeptId)
            .map((exam) => ({
                ...exam,
                questions: exam.questions.filter((question) =>
                    departmentCourseIds.has(question.courseId)
                ),
            }))
            .filter((exam) => exam.questions.length > 0);
    }, [courses, exams, selectedDeptId]);

    const availableYears = useMemo(() => {
        const years = Array.from(new Set(departmentExams.map((e) => e.year)));
        return years.sort((a, b) => b - a);
    }, [departmentExams]);

    const filteredExams = useMemo(() => {
        if (selectedYear === "all") return departmentExams;
        return departmentExams.filter((e) => String(e.year) === selectedYear);
    }, [departmentExams, selectedYear]);

    // Countdown timer in Exam Mode
    useEffect(() => {
        if (!activeExam || mode !== "exam" || submitted) return;
        if (secondsLeft <= 0) {
            handleFinishExam();
            return;
        }

        const timer = setInterval(() => {
            setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);

        return () => clearInterval(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeExam, mode, submitted, secondsLeft]);

    const recordRecentItem = (exam: ExamArchiveItem) => {
        try {
            const raw = localStorage.getItem("exitprep_recent_items");
            const existing = raw ? JSON.parse(raw) : [];
            const updated = [
                {
                    id: `exam-${exam.id}`,
                    title: exam.title,
                    type: "Exit Exam",
                    href: "/exams",
                    accessedAt: "Just now",
                },
                ...existing.filter((item: { id: string }) => item.id !== `exam-${exam.id}`),
            ].slice(0, 6);
            localStorage.setItem("exitprep_recent_items", JSON.stringify(updated));
        } catch {
            // ignore storage errors
        }
    };

    const startExam = (exam: ExamArchiveItem) => {
        setActiveExam(exam);
        setAnswers({});
        setSubmitted(false);
        setSecondsLeft(exam.durationMinutes * 60);
        recordRecentItem(exam);
    };

    const handleSelectOption = (questionId: string, option: "A" | "B" | "C" | "D") => {
        if (submitted) return;
        if (mode === "exam" && answers[questionId]) {
            // Allow changing answer before submitting in exam mode
        }
        setAnswers((prev) => ({ ...prev, [questionId]: option }));
    };

    const score = useMemo(() => {
        if (!activeExam) return 0;
        return activeExam.questions.reduce(
            (sum, q) => (answers[q.id] === q.correctOption ? sum + 1 : sum),
            0
        );
    }, [activeExam, answers]);

    const handleFinishExam = async () => {
        if (!activeExam || submitted) return;
        setSubmitted(true);

        const total = activeExam.questions.length;
        const resultPayload = {
            id: `attempt-${Date.now()}`,
            userId: user?.id || "u1",
            mode,
            courseId: activeExam.courseId,
            examYear: activeExam.year,
            title: `${activeExam.title} (${mode === "exam" ? "Exam Mode" : "Practice Mode"})`,
            score,
            totalQuestions: total,
            completedAt: new Date().toISOString(),
        };

        try {
            const rawHistory = localStorage.getItem("exitprep_results_history");
            const history = rawHistory ? JSON.parse(rawHistory) : [];
            localStorage.setItem(
                "exitprep_results_history",
                JSON.stringify([resultPayload, ...history])
            );
            localStorage.setItem("exitprep_last_result", JSON.stringify(resultPayload));
            await api.post("/attempts", resultPayload);
        } catch {
            // Local result storage ensures Results page always displays attempt
        }
    };

    const getCourseLabel = (courseId: string) => {
        const found = courses.find((c) => c.id === courseId);
        return found ? `${found.code} — ${found.title}` : courseId;
    };

    return (
        <ProtectedRoute allowedRoles={["student"]}>
            <div className="flex-1 bg-page text-slate-100">
                <StudentNavbar user={user} />

                <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-8 sm:pt-8 space-y-5 sm:space-y-6">
                    {/* Header & Mode / Year Controls */}
                    <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        <div>
                            <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 uppercase tracking-wider">
                                <FileCheck2 className="w-4 h-4" />
                                Previous Exit Exams & Quiz Engine
                            </div>
                            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
                                Archived Exit Exams by Year
                            </h1>
                            <p className="text-sm text-slate-600 mt-0.5">
                                Choose Practice Mode for instant explanations or Exam Mode for a
                                timed simulation.
                            </p>
                        </div>

                        <div className="flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
                            {/* Mode Toggle */}
                            <div className="inline-flex w-full rounded-xl bg-slate-100 p-1 border border-slate-200 sm:w-auto">
                                <button
                                    type="button"
                                    onClick={() => setMode("practice")}
                                    className={`inline-flex flex-1 items-center justify-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer sm:flex-none ${mode === "practice"
                                            ? "bg-white text-blue-700 shadow-xs"
                                            : "text-slate-600 hover:text-slate-900"
                                        }`}
                                >
                                    <BookOpenCheck className="w-3.5 h-3.5" />
                                    Practice Mode
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setMode("exam")}
                                    className={`inline-flex flex-1 items-center justify-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer sm:flex-none ${mode === "exam"
                                            ? "bg-white text-emerald-700 shadow-xs"
                                            : "text-slate-600 hover:text-slate-900"
                                        }`}
                                >
                                    <Timer className="w-3.5 h-3.5" />
                                    Exam Mode
                                </button>
                            </div>

                            {/* Year Filter */}
                            <div className="flex min-h-11 items-center gap-2">
                                <Calendar className="w-4 h-4 text-slate-400" />
                                <select
                                    aria-label="Filter exams by year"
                                    value={selectedYear}
                                    onChange={(e) => setSelectedYear(e.target.value)}
                                    className="px-3 py-2 text-xs font-semibold bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="all">All Years</option>
                                    {availableYears.map((yr) => (
                                        <option key={yr} value={String(yr)}>
                                            {yr}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </section>

                    {/* Active Interactive Exam Engine */}
                    {activeExam ? (
                        <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 lg:p-8 shadow-sm space-y-5 sm:space-y-6">
                            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
                                <div>
                                    <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                                        {activeExam.year} Archive •{" "}
                                        {mode === "exam" ? "Timed Exam Mode" : "Practice Mode"}
                                    </span>
                                    <h2 className="text-xl font-bold text-slate-900 mt-1">
                                        {activeExam.title}
                                    </h2>
                                </div>

                                <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:gap-3">
                                    {mode === "exam" && !submitted && (
                                        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 font-mono text-sm font-bold">
                                            <Timer className="w-4 h-4 text-amber-700" />
                                            {formatTime(secondsLeft)}
                                        </div>
                                    )}

                                    {submitted && (
                                        <div className="px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-bold">
                                            Score: {score} / {activeExam.questions.length} (
                                            {Math.round((score / activeExam.questions.length) * 100)}%)
                                        </div>
                                    )}

                                    <button
                                        type="button"
                                        onClick={() => setActiveExam(null)}
                                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
                                    >
                                        <RotateCcw className="w-3.5 h-3.5" />
                                        Back to Exams
                                    </button>
                                </div>
                            </div>

                            {/* Questions */}
                            <div className="space-y-6">
                                {activeExam.questions.map((q, idx) => {
                                    const chosen = answers[q.id];
                                    const showFeedbackNow =
                                        submitted || (mode === "practice" && Boolean(chosen));

                                    return (
                                        <div
                                            key={q.id}
                                            className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4"
                                        >
                                            <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                                                <span className="font-semibold text-blue-600">
                                                    Question {idx + 1} • {getCourseLabel(q.courseId)}
                                                </span>
                                            </div>

                                            <p className="font-semibold text-slate-900">{q.prompt}</p>

                                            <div className="grid sm:grid-cols-2 gap-3">
                                                {(["A", "B", "C", "D"] as const).map((optKey) => {
                                                    const isSelected = chosen === optKey;
                                                    const isCorrect = q.correctOption === optKey;

                                                    let style =
                                                        "bg-white border-slate-200 hover:border-blue-400 text-slate-800";
                                                    if (showFeedbackNow) {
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
                                                            onClick={() => handleSelectOption(q.id, optKey)}
                                                            className={`text-left p-3.5 rounded-xl border text-sm transition-all flex items-start gap-2.5 cursor-pointer ${style}`}
                                                        >
                                                            <span className="font-bold shrink-0">
                                                                {optKey}.
                                                            </span>
                                                            <span className="flex-1">
                                                                {q.options[optKey]}
                                                            </span>
                                                            {showFeedbackNow && isCorrect && (
                                                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                                                            )}
                                                            {showFeedbackNow &&
                                                                isSelected &&
                                                                !isCorrect && (
                                                                    <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                                                                )}
                                                        </button>
                                                    );
                                                })}
                                            </div>

                                            {showFeedbackNow && (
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

                            {/* Submit / Go to Results */}
                            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                                {!submitted ? (
                                    <button
                                        type="button"
                                        onClick={handleFinishExam}
                                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors cursor-pointer"
                                    >
                                        Submit & View Score
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => router.push("/results")}
                                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition-colors cursor-pointer"
                                    >
                                        Go to Results Summary
                                        <ArrowRight className="w-4 h-4" />
                                    </button>
                                )}
                            </div>
                        </section>
                    ) : (
                        /* Exam Archive Grid */
                        <section className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                            {filteredExams.map((exam) => (
                                <div
                                    key={exam.id}
                                    className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 flex flex-col justify-between gap-5 shadow-xs hover:border-blue-300 transition-all"
                                >
                                    <div className="space-y-2.5">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-blue-50 text-blue-700">
                                                Year {exam.year}
                                            </span>
                                            <span className="text-xs text-slate-500 font-medium">
                                                {exam.questions.length} Questions •{" "}
                                                {exam.durationMinutes} min
                                            </span>
                                        </div>

                                        <h2 className="text-base font-bold text-slate-900">
                                            {exam.title}
                                        </h2>
                                        <p className="text-xs text-slate-500">
                                            Primary Course: {getCourseLabel(exam.courseId)}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => startExam(exam)}
                                        className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-navy-accent hover:bg-navy-accent/90 text-white text-sm font-semibold transition-colors cursor-pointer"
                                    >
                                        Start ({mode === "exam" ? "Exam Mode" : "Practice Mode"})
                                        <ArrowRight className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </section>
                    )}
                </main>
            </div>
        </ProtectedRoute>
    );
}