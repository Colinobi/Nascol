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
  title: "Flight Search MVP",
  description:
    "Search real flight offers with a Kiwi.com-style interface",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen font-sans text-slate-900 antialiased">
        <nav className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-6xl items-center gap-6 px-6 py-3">
            <WorkshopLogo variant="light" priority className="h-8 w-auto" />
            <div className="hidden md:flex items-center gap-5 text-sm">
              <a href="/" className="text-emerald-600 font-semibold border-b-2 border-emerald-600 pb-3 -mb-3">Flights</a>
              <span className="text-slate-700">Cars</span>
              <span className="text-slate-700">Hotels</span>
              <span className="text-slate-700">Magazine</span>
              <span className="text-slate-700">Extras</span>
              <span className="text-slate-700">Last minute</span>
            </div>
            <div className="ml-auto text-sm text-slate-500">Demo</div>
          </div>
        </nav>
        {children}
      </body>
    </html>
  );
}
