"use client";

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Navbar from "@/components/layout/navbar";
import Sidebar from "@/components/layout/sidebar";
import { AuthProvider } from "@/context/AuthContext";
import { useAuth } from "@/hooks/useAuth";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

function LayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { isAuthenticated, loading } = useAuth();

  // Routes that don't need navbar/sidebar (login pages, etc.)
  const noLayoutRoutes = ["/", "/login", "/logout"];
  const shouldShowLayout =
    isAuthenticated() && !noLayoutRoutes.includes(pathname);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading...</p>
        </div>
      </div>
    );
  }

  if (shouldShowLayout) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Navbar - Fixed at top */}
        <Navbar />

        {/* Sidebar - Fixed at left, below navbar */}
        <Sidebar />

        {/* Main Content - Properly spaced to account for navbar and sidebar */}
        <main className="pt-2 pl-16">
          <div className="p-6">{children}</div>
        </main>
      </div>
    );
  }

  // No layout for login pages
  return <div className="min-h-screen">{children}</div>;
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AuthProvider>
          <LayoutContent>{children}</LayoutContent>
        </AuthProvider>
      </body>
    </html>
  );
}
