import axios, { AxiosError } from "axios";

const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const isPublicRoute = (pathname: string) =>
    pathname === "/" ||
    pathname === "/login" ||
    pathname.startsWith("/login/") ||
    pathname === "/register" ||
    pathname.startsWith("/register/") ||
    pathname === "/forgot-password" ||
    pathname.startsWith("/forgot-password/") ||
    pathname === "/reset-password" ||
    pathname.startsWith("/reset-password/");

export const api = axios.create({
    baseURL: API_BASE_URL,
});

// Attach JWT token to every request except /auth/*
api.interceptors.request.use((config) => {
    if (typeof window !== "undefined") {
        const isAuthRoute = config.url?.startsWith("/auth");
        const token = localStorage.getItem("exitprep_token");

        if (!isAuthRoute && token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
});

// Handle unauthorized / forbidden responses cleanly
api.interceptors.response.use(
    (response) => response,
    (error: AxiosError<{ message?: string }>) => {
        if (typeof window !== "undefined" && error.response?.status === 401) {
            const isAuthRoute = error.config?.url?.startsWith("/auth");
            if (!isAuthRoute) {
                localStorage.removeItem("exitprep_token");
                localStorage.removeItem("exitprep_user");
                if (!isPublicRoute(window.location.pathname)) {
                    window.location.href = "/login";
                }
            }
        }
        return Promise.reject(error);
    }
);

export function getErrorMessage(error: unknown, fallback = "Something went wrong."): string {
    if (axios.isAxiosError<{ message?: string }>(error)) {
        return error.response?.data?.message || error.message || fallback;
    }
    if (error instanceof Error) {
        return error.message;
    }
    return fallback;
}