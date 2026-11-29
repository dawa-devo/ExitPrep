"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    BarChart3,
    Award,
    BookOpen,
    FileCheck2,
    CheckCircle2,
    TrendingUp,
    Clock,
    ArrowRight,
    Trash2,
} from "lucide-react";
import ProtectedRoute from "@/components/ProtectedRoute";
import StudentNavbar from "@/components/StudentNavbar";
import { api } from "@/services/api";
import { Course, ExamAttempt, User } from "@/types";

interface StoredAttempt extends ExamAttempt {
    title?: string;
}

function getReadinessBadge(avgPercent: number) {
    if (avgPercent >= 75) {
        return {
            label: "Strong Readiness",
            classes: "bg-emerald-50 text-emerald-700 border-emerald-200",
        };
    }
    if (avgPercent >= 50) {
        return {
            label: "Building Momentum",
            classes: "bg-amber-50 text-amber-800 border-amber-200",
        };
    }
    return {
        label: "Needs More Practice",
        classes: "bg-rose-50 text-rose-700 border-rose-200",
    };
}

export default function ResultsPage() {
    const [user, setUser] = useState<User | null>(null);
    const [attempts, setAttempts] = useState<StoredAttempt[]>([]);
    const [latestAttempt, setLatestAttempt] = useState<StoredAttempt | null>(null);

    useEffect(() => {
        const rawUser = localStorage.getItem("exitprep_user");
        let currentUser: User | null = null;
        if (rawUser) {
            try {
                currentUser = JSON.parse(rawUser);
                setUser(currentUser);
            } catch {
                currentUser = null;
            }
        }

        let localHistory: StoredAttempt[] = [];
        const rawHistory = localStorage.getItem("exitprep_results_history");
        if (rawHistory) {
            try {
                localHistory = JSON.parse(rawHistory);
            } catch {
                localHistory = [];
            }
        }

        const fetchDepartmentAttempts = async () => {
            try {
                const [courseRes, attemptRes] = await Promise.all([
                    api.get<Course[]>("/courses"),
                    api.get<StoredAttempt[]>("/attempts/me"),
                ]);
                const courseIds = new Set(
                    (courseRes.data || [])
                        .filter((course) => course.departmentId === currentUser?.departmentId)
                        .map((course) => course.id)
                );
                const belongsToDepartment = (attempt: StoredAttempt) =>
                    courseIds.has(attempt.courseId);
                const localAttempts = localHistory.filter(belongsToDepartment);
                const backendAttempts = (attemptRes.data || []).filter(belongsToDepartment);
                const visibleAttempts =
                    backendAttempts.length > 0 ? backendAttempts : localAttempts;

                setAttempts(visibleAttempts);

                let localLatest: StoredAttempt | null = null;
                const rawLast = localStorage.getItem("exitprep_last_result");
                if (rawLast) {
                    try {
                        const parsedLatest: StoredAttempt = JSON.parse(rawLast);
                        if (belongsToDepartment(parsedLatest)) {
                            localLatest = parsedLatest;
                        }
                    } catch {
                        localLatest = localAttempts[0] || null;
                    }
                }
                setLatestAttempt(
                    backendAttempts[0] || localLatest || visibleAttempts[0] || null
                );
            } catch {
                setAttempts([]);
                setLatestAttempt(null);
            }
        };

        fetchDepartmentAttempts();
    }, []);

    const summary = useMemo(() => {
        if (attempts.length === 0) {
            return {
                totalAttempts: 0,
                avgPercent: 0,
                totalQuestionsAnswered: 0,
                totalCorrect: 0,
            };
        }

        const totalCorrect = attempts.reduce((acc, item) => acc + item.score, 0);
        const totalQuestionsAnswered = attempts.reduce(
            (acc, item) => acc + item.totalQuestions,
            0
        );
        const avgPercent =
            totalQuestionsAnswered > 0
                ? Math.round((totalCorrect / totalQuestionsAnswered) * 100)
                : 0;

        return {
            totalAttempts: attempts.length,
            avgPercent,
            totalQuestionsAnswered,
            totalCorrect,
        };
    }, [attempts]);

    const readiness = getReadinessBadge(summary.avgPercent);

    const handleClearLocalHistory = () => {
        localStorage.removeItem("exitprep_results_history");
        localStorage.removeItem("exitprep_last_result");
        setAttempts([]);
        setLatestAttempt(null);
    };

    return (
        <ProtectedRoute allowedRoles={["student"]}>
            <div className="min-h-screen bg-slate-50 text-slate-900">
                <StudentNavbar user={user} />

                <main className="max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-6 sm:space-y-8">
                    {/* Header */}
                    <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div className="min-w-0">
                            <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-600 uppercase tracking-wider">
                                <BarChart3 className="w-4 h-4" />
                                Results & Performance Summary
                            </div>
                            <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
                                Your Exit Exam Readiness
                            </h1>
                            <p className="text-sm text-slate-600 mt-0.5">
                                Both AI practice sessions and previous exit exams converge here
                                so you can track your progress.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <Link
                                href="/materials"
                                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
                            >
                                <BookOpen className="w-4 h-4" />
                                Study Materials
                            </Link>
                            <Link
                                href="/exams"
                                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
                            >
                                <FileCheck2 className="w-4 h-4" />
                                Attempt Exit Exam
                            </Link>
                        </div>
                    </section>

                    {/* Latest Result Banner */}
                    {latestAttempt && (
                        <section className="bg-white rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50/70 to-white p-4 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div className="min-w-0 space-y-1">
                                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 uppercase tracking-wider">
                                    <Award className="w-4 h-4" />
                                    Most Recent Attempt
                                </span>
                                <h2 className="text-lg font-bold text-slate-900">
                                    {latestAttempt.title ||
                                        (latestAttempt.mode === "exam"
                                            ? `Exit Exam (${latestAttempt.examYear || "Archive"})`
                                            : "AI Practice Session")}
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Completed on{" "}
                                    {new Date(latestAttempt.completedAt).toLocaleString()}
                                </p>
                            </div>

                            <div className="flex items-center gap-3 sm:gap-4">
                                <div className="text-right">
                                    <p className="text-2xl font-extrabold text-slate-900">
                                        {latestAttempt.score} / {latestAttempt.totalQuestions}
                                    </p>
                                    <p className="text-xs font-semibold text-blue-700">
                                        {latestAttempt.totalQuestions > 0
                                            ? Math.round(
                                                (latestAttempt.score / latestAttempt.totalQuestions) *
                                                100
                                            )
                                            : 0}
                                        % Accuracy
                                    </p>
                                </div>
                                <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0" />
                            </div>
                        </section>
                    )}

                    {/* Summary KPI Cards */}
                    <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-2">
                            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
                                <span>Average Score</span>
                                <TrendingUp className="w-4 h-4 text-blue-600" />
                            </div>
                            <p className="text-3xl font-extrabold text-slate-900">
                                {summary.avgPercent}%
                            </p>
                            <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${readiness.classes}`}
                            >
                                {readiness.label}
                            </span>
                        </div>

                        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-2">
                            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
                                <span>Completed Sessions</span>
                                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            </div>
                            <p className="text-3xl font-extrabold text-slate-900">
                                {summary.totalAttempts}
                            </p>
                            <p className="text-xs text-slate-500">
                                AI mock quizzes & previous exit exams
                            </p>
                        </div>

                        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-2">
                            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
                                <span>Correct Answers</span>
                                <Award className="w-4 h-4 text-amber-600" />
                            </div>
                            <p className="text-3xl font-extrabold text-slate-900">
                                {summary.totalCorrect}
                                <span className="text-base font-medium text-slate-400">
                                    {" "}
                                    / {summary.totalQuestionsAnswered}
                                </span>
                            </p>
                            <p className="text-xs text-slate-500">
                                Total questions answered accurately
                            </p>
                        </div>
                    </section>

                    {/* Attempts History Table / List */}
                    <section className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                                <Clock className="w-5 h-5 text-slate-500" />
                                Attempt History
                            </h2>

                            {attempts.length > 0 && (
                                <button
                                    type="button"
                                    onClick={handleClearLocalHistory}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    Clear Local History
                                </button>
                            )}
                        </div>

                        {attempts.length === 0 ? (
                            <div className="py-12 px-4 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 space-y-3">
                                <p className="text-sm font-semibold text-slate-800">
                                    No quiz or exam attempts recorded yet
                                </p>
                                <p className="text-xs text-slate-500 max-w-md mx-auto">
                                    Generate AI practice questions from a PDF material or start a
                                    previous exit exam to see your score and readiness summary.
                                </p>
                                <div className="pt-1 flex flex-col min-[400px]:flex-row items-stretch min-[400px]:items-center justify-center gap-3">
                                    <Link
                                        href="/materials"
                                        className="inline-flex w-full min-[400px]:w-auto items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white"
                                    >
                                        Go to Materials
                                        <ArrowRight className="w-3.5 h-3.5" />
                                    </Link>
                                    <Link
                                        href="/exams"
                                        className="inline-flex w-full min-[400px]:w-auto items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs font-semibold"
                                    >
                                        Go to Exit Exams
                                    </Link>
                                </div>
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-100">
                                {attempts.map((attempt) => {
                                    const pct =
                                        attempt.totalQuestions > 0
                                            ? Math.round((attempt.score / attempt.totalQuestions) * 100)
                                            : 0;

                                    return (
                                        <div
                                            key={attempt.id}
                                            className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                                        >
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <span
                                                        className={`px-2 py-0.5 rounded text-[11px] font-bold uppercase ${attempt.mode === "exam"
                                                                ? "bg-emerald-50 text-emerald-700"
                                                                : "bg-blue-50 text-blue-700"
                                                            }`}
                                                    >
                                                        {attempt.mode === "exam" ? "Exam Mode" : "Practice"}
                                                    </span>
                                                    <span className="text-xs text-slate-400">
                                                        {new Date(attempt.completedAt).toLocaleDateString()}
                                                    </span>
                                                </div>
                                                <p className="break-words text-sm font-bold text-slate-900 mt-1">
                                                    {attempt.title || "Assessment Attempt"}
                                                </p>
                                            </div>

                                            <div className="flex items-center gap-4">
                                                <span className="text-sm font-bold text-slate-900">
                                                    {attempt.score} / {attempt.totalQuestions}
                                                </span>
                                                <span
                                                    className={`px-3 py-1 rounded-lg text-xs font-bold ${pct >= 75
                                                            ? "bg-emerald-50 text-emerald-700"
                                                            : pct >= 50
                                                                ? "bg-amber-50 text-amber-800"
                                                                : "bg-rose-50 text-rose-700"
                                                        }`}
                                                >
                                                    {pct}%
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </section>
                </main>
            </div>
        </ProtectedRoute>
    );
}