import Link from "next/link";
import {
  BookOpen,
  Sparkles,
  FileCheck2,
  BarChart3,
  GraduationCap,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

export default function LandingPage() {
  const features = [
    {
      icon: BookOpen,
      title: "Organized Materials & PDF Reader",
      description:
        "Browse courses by department and read uploaded PDF notes cleanly in one place instead of searching scattered channels.",
    },
    {
      icon: Sparkles,
      title: "AI-Generated Mock Questions",
      description:
        "Turn the material you just studied into targeted practice questions so you can test your understanding immediately.",
    },
    {
      icon: FileCheck2,
      title: "Previous Exit Exams by Year",
      description:
        "Practice with archived past exit exams organized by year in both practice and timed exam modes.",
    },
    {
      icon: BarChart3,
      title: "Instant Explanations & Readiness",
      description:
        "Get immediate answer checks, clear explanations per question, and a performance summary before exam day.",
    },
  ];

  const highlights = [
    "Department-filtered courses (CS, SE, IT, Engineering & more)",
    "Practice mode & exam mode converging into clear results",
    "Focused v1 experience built for university exit exam prep",
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          <Link href="/" className="flex shrink-0 items-center">
            <span className="rounded-md bg-neutral-950 px-2 py-1 shadow-sm">
              <img
                src="/logo.png"
                alt="ExitPrep Logo"
                className="h-auto w-[72px] object-contain sm:w-[78px]"
              />
            </span>
          </Link>

          <nav className="flex shrink-0 items-center gap-1 sm:gap-3">
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center justify-center px-2.5 sm:px-4 py-2 text-sm font-medium text-slate-700 hover:text-blue-600 transition-colors"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="inline-flex min-h-11 items-center justify-center px-2.5 sm:px-4 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm transition-colors"
            >
              Register
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-14 pb-16 lg:pt-20 lg:pb-24">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold">
                <GraduationCap className="w-4 h-4" />
                University Exit Exam Preparation Platform
              </div>

              <h1 className="text-3xl min-[375px]:text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
                Prepare smarter for your{" "}
                <span className="text-blue-600">exit exam</span> in one focused
                workspace.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
                ExitPrep brings together department-aligned PDF materials,
                previous exit exams organized by year, and AI-generated mock
                questions—complete with instant answer checks and explanations.
              </p>

              <div className="flex flex-col min-[420px]:flex-row flex-wrap items-stretch min-[420px]:items-center gap-3 sm:gap-4 pt-2">
                <Link
                  href="/register"
                  className="inline-flex justify-center items-center gap-2 px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-sm transition-colors"
                >
                  Get Started Free
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex justify-center items-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-slate-100 text-slate-800 font-semibold border border-slate-300 transition-colors"
                >
                  Login to Account
                </Link>
              </div>

              <ul className="pt-3 space-y-2 text-sm text-slate-600">
                {highlights.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Visual Loop Preview Card */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                      Core Study Loop
                    </p>
                    <h2 className="text-lg font-bold text-slate-900">
                      How ExitPrep Helps You
                    </h2>
                  </div>
                  <span className="px-2.5 py-1 text-xs font-medium rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                    v1 Ready
                  </span>
                </div>

                <div className="space-y-3.5">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                    <p className="text-xs font-semibold text-slate-500">
                      STEP 1 • MATERIALS
                    </p>
                    <p className="text-sm font-semibold text-slate-900 mt-0.5">
                      Pick department & course, then read PDF notes
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200/80">
                    <p className="text-xs font-semibold text-blue-600">
                      STEP 2 • AI PRACTICE & PAST EXAMS
                    </p>
                    <p className="text-sm font-semibold text-slate-900 mt-0.5">
                      Generate AI mock questions or attempt yearly exit exams
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80">
                    <p className="text-xs font-semibold text-emerald-700">
                      STEP 3 • EXPLANATIONS & RESULTS
                    </p>
                    <p className="text-sm font-semibold text-slate-900 mt-0.5">
                      Review explanations and track your exam readiness
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="bg-white border-t border-slate-200 py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mb-12">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                Everything you need to prepare with confidence
              </h2>
              <p className="text-slate-600 mt-2">
                No scattered links or unorganized files—just structured study
                materials, practice exams, and clear feedback.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <div
                    key={feature.title}
                    className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-blue-300 hover:shadow-sm transition-all"
                  >
                    <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-bold text-slate-900 mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-6 text-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="font-medium text-slate-300">
            ExitPrep — University Exit Exam Preparation Platform
          </p>
          <p>Built for focused exam readiness.</p>
        </div>
      </footer>
    </div>
  );
}