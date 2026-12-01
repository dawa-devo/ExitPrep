import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import RouteFooter from "@/components/RouteFooter";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ExitPrep",
  description: "Prepare for university exit exams with ExitPrep.",
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full bg-page text-slate-100 antialiased`}
    >
      <body className="min-h-screen flex flex-col bg-page text-slate-100">
        {children}
        <RouteFooter />
      </body>
    </html>
  );
}
