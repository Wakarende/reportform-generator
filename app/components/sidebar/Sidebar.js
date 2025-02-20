"use client";
import React, { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { signOut } from "firebase/auth";
import { auth } from "../../../firebase";
import { useRouter } from "next/navigation";
import {
  ArrowFatLinesLeft,
  ArrowFatLinesRight,
  SquaresFour,
  Files,
  SignOut,
} from "@phosphor-icons/react";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isDesktop, setIsDesktop] = useState(true);
  const [isOpen, setIsOpen] = useState(true); // Sidebar toggle for desktop

  const toggleSidebar = () => setIsOpen((prev) => !prev);

  const menuItems = [
    { name: "Dashboard", href: "/dashboard", icon: SquaresFour },
    { name: "Report", href: "/report", icon: Files },
  ];

  const handleSignOut = async () => {
    await signOut(auth);
    router.push("/login");
  };

  // Detect screen size on mount and resize
  useEffect(() => {
    const checkScreenSize = () => setIsDesktop(window.innerWidth >= 1025);
    checkScreenSize(); // Initial check
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  return (
    <>
      {isDesktop ? (
        /** 🖥️ Desktop Sidebar (with Minimize Button) */
        <aside
          className={`bg-grey-900 min-h-screen p-4 flex flex-col flex-shrink-0 justify-between transition-all duration-300 ${
            isOpen ? "w-[300px]" : "w-[100px]"
          }`}
        >
          <nav>
            <ul className="my-6">
              {menuItems.map((item) => (
                <li
                  key={item.href}
                  className={`rounded-lg ${
                    pathname === item.href
                      ? "bg-white text-grey-900"
                      : "text-grey-300"
                  }`}
                >
                  <Link href={item.href}>
                    <div className="flex flex-shrink-0 items-center gap-4 px-8 py-4">
                      <item.icon
                        size={24}
                        className={
                          pathname === item.href
                            ? "text-green flex-shrink-0"
                            : "text-grey-300 flex-shrink-0"
                        }
                      />
                      {isOpen && (
                        <span
                          className={`font-bold text-base ${
                            pathname === item.href
                              ? "text-grey-900"
                              : "text-grey-300"
                          }`}
                        >
                          {item.name}
                        </span>
                      )}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <button
              className="py-4 px-8 w-full flex items-center gap-4 font-bold rounded-lg hover:bg-white text-grey-300 hover:text-grey-900"
              onClick={handleSignOut}
            >
              <SignOut size={24} className="flex-shrink-0" />
              {isOpen && <span>Sign Out</span>}
            </button>
            {/* ✅ Minimize Button Only for Desktop */}
            <button
              onClick={toggleSidebar}
              className="text-white mb-4 focus:outline-none flex items-center gap-4 px-8 py-4 font-bold"
            >
              {isOpen ? (
                <>
                  <ArrowFatLinesLeft size={24} className="text-grey-300" />
                  <span className="text-grey-300 text-nowrap">
                    Minimize Menu
                  </span>
                </>
              ) : (
                <ArrowFatLinesRight size={24} className="text-grey-300" />
              )}
            </button>
          </div>
        </aside>
      ) : (
        /** 📱 Mobile / Tablet Bottom Navigation (No Minimize Button) */
        <nav className="fixed bottom-0 left-0 w-full bg-grey-900 h-[80px] flex justify-around items-center shadow-lg">
          {menuItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center text-grey-300"
            >
              <item.icon
                size={28}
                className={
                  pathname === item.href ? "text-green" : "text-grey-300"
                }
              />
              <span className="text-xs font-semibold">{item.name}</span>
            </Link>
          ))}
          <button
            onClick={handleSignOut}
            className="flex flex-col items-center text-grey-300"
          >
            <SignOut size={28} />
            <span className="text-xs font-semibold">Sign Out</span>
          </button>
        </nav>
      )}
    </>
  );
}
