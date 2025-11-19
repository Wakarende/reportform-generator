"use client";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import localFont from "next/font/local";
import "./globals.css";
import { AuthProvider } from "./context/AuthContext";
import Sidebar from "./components/sidebar/Sidebar";
import { usePathname } from "next/navigation";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export default function RootLayout({ children }) {
  const pathname = usePathname();
  // const showSidebar = pathname !== "/";
  const showSidebar = !["/", "/login", "/signup"].includes(pathname);
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <div className="flex w-full min-h-screen">
          {showSidebar && <Sidebar />}
          <AuthProvider>
            <main
              className={`flex-1 mt-10 ${showSidebar ? "with-sidebar" : ""}`}
            >
              {children}
              <Analytics />
              <SpeedInsights />
            </main>
          </AuthProvider>
        </div>
      </body>
    </html>
  );
}
