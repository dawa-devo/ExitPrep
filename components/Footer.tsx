import Link from "next/link";

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/materials", label: "Study Materials" },
  { href: "/exams", label: "Exit Exams" },
  { href: "/login", label: "Sign In" },
  { href: "/register", label: "Create Account" },
];

const studentResources = [
  { href: "/materials", label: "Department Study Materials" },
  { href: "/exams", label: "Past Exit Exams" },
  { href: "/exams", label: "AI Mock Practice" },
  { href: "/results", label: "Performance Tracking" },
];

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-[#1E3A6E]/60 bg-[#000F26] text-slate-300">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:gap-10">
        <section aria-labelledby="footer-brand-title">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              aria-label="ExitPrep home"
              className="inline-flex min-h-11 items-center rounded-md bg-black px-2"
            >
              <img
                src="/logo.png"
                alt="ExitPrep Logo"
                className="h-9 w-auto object-contain"
              />
            </Link>
            <h2
              id="footer-brand-title"
              className="text-lg font-bold text-white"
            >
              ExitPrep
            </h2>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-6 text-slate-400">
            Comprehensive exit exam preparation with past papers, study
            materials, and AI-powered practice.
          </p>
        </section>

        <nav aria-labelledby="footer-links-title">
          <h2
            id="footer-links-title"
            className="text-sm font-semibold text-white"
          >
            Quick Links
          </h2>
          <ul className="mt-3">
            {quickLinks.map((link) => (
              <li key={link.href + link.label}>
                <Link
                  href={link.href}
                  className="inline-flex min-h-11 items-center py-2 text-sm text-slate-400 transition-colors hover:text-white"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-labelledby="footer-resources-title">
          <h2
            id="footer-resources-title"
            className="text-sm font-semibold text-white"
          >
            Student Resources
          </h2>
          <ul className="mt-3">
            {studentResources.map((link) => (
              <li key={link.href + link.label}>
                <Link
                  href={link.href}
                  className="inline-flex min-h-11 items-center py-2 text-sm text-slate-400 transition-colors hover:text-white"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-[#1E3A6E]/60">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-4 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© 2026 ExitPrep. All rights reserved.</p>
          <p>Built for university exit exam success.</p>
        </div>
      </div>
    </footer>
  );
}
