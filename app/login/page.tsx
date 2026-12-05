"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import {
  Mail,
  Lock,
  AlertCircle,
  ShieldAlert,
  Loader2,
  ArrowRight,
} from "lucide-react";
import { api, getErrorMessage } from "@/services/api";
import { AuthResponse } from "@/types";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isDeactivated, setIsDeactivated] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsDeactivated(false);
    setLoading(true);

    try {
      const res = await api.post<AuthResponse>("/auth/login", {
        email: email.trim().toLowerCase(),
        password,
      });

      const { token, user } = res.data;

      if (!user.isActive) {
        setIsDeactivated(true);
        setError(
          "Your account has been deactivated. Please contact an administrator."
        );
        return;
      }

      localStorage.setItem("exitprep_token", token);
      localStorage.setItem("exitprep_user", JSON.stringify(user));

      if (user.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 403) {
        setIsDeactivated(true);
        setError(
          getErrorMessage(
            err,
            "Your account is deactivated (403 Forbidden). Contact an administrator."
          )
        );
      } else {
        setError(
          getErrorMessage(err, "Invalid email or password. Please try again.")
        );
      }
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
          Welcome back
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Sign in to continue your exit exam preparation.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white p-5 sm:py-8 sm:px-8 shadow-sm border border-slate-200 rounded-2xl">
          {error && (
            <div
              className={`mb-5 p-3.5 rounded-xl border text-sm flex items-start gap-2.5 ${
                isDeactivated
                  ? "bg-amber-50 border-amber-300 text-amber-900"
                  : "bg-red-50 border-red-200 text-red-700"
              }`}
            >
              {isDeactivated ? (
                <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-amber-600" />
              ) : (
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              )}
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Email Address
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
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="mt-1 text-right">
                <Link
                  href="/forgot-password"
                  className="inline-flex min-h-11 items-center font-medium text-blue-600 hover:text-blue-700 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold text-sm shadow-sm transition-colors cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              onClick={(event) => {
                event.preventDefault();
                window.location.assign("/register");
              }}
              className="inline-flex min-h-11 cursor-pointer items-center px-2 -mx-2 font-semibold text-blue-600 hover:text-blue-700 hover:underline"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
      </main>
    </div>
  );
}