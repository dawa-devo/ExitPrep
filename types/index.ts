export type UserRole = "student" | "admin";
export type AnswerOption = "A" | "B" | "C" | "D";

export interface User {
    id: string;
    fullName: string;
    email: string;
    university: string;
    departmentId: string;
    role: UserRole;
    isActive: boolean;
}

export interface Department {
    id: string;
    _id?: string;
    name: string;
    code?: string;
    description?: string;
}

export interface CourseDepartmentReference {
    _id?: string;
    id?: string;
    name?: string;
}

export interface Course {
    id: string;
    departmentId: string;
    departmentName?: string;
    department?: string | CourseDepartmentReference;
    title: string;
    code: string;
    description?: string;
}

export interface Material {
    id: string;
    courseId: string;
    title: string;
    fileUrl: string;
    fileName?: string;
    uploadedAt: string;
}

export interface Question {
    id: string;
    courseId: string;
    examYear?: number;
    sourceType: "previous_exam" | "ai_generated";
    prompt: string;
    options: Record<AnswerOption, string>;
    correctOption: AnswerOption;
    explanation: string;
}

export interface ExamAttempt {
    id: string;
    userId: string;
    mode: "practice" | "exam";
    courseId: string;
    examYear?: number;
    title?: string;
    score: number;
    totalQuestions: number;
    completedAt: string;
}

export interface AuthResponse {
    token: string;
    user: User;
}
