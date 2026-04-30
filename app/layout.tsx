// Root layout: loads Inter, sets metadata, and renders the top nav for every page.
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import WorkshopLogo from "@/components/WorkshopLogo";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Break the Paywall",
  description:
    "Hackathon scaffold for building free, open alternatives to paid tools with Claude.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased">
        <nav className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-3">
            <WorkshopLogo variant="light" priority className="h-9 w-auto" />
            <span className="text-sm text-slate-500">Hackathon</span>
          </div>
        </nav>
        {children}
      </body>
    </html>
  );
}
