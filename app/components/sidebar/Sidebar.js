"use client";
import React, { useState } from "react";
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
  const [isOpen, setIsOpen] = useState(true);
  const toggleSidebar = () => setIsOpen((prev) => !prev);
  const router = useRouter();
  const menuItems = [
    { name: "Dashboard", href: "/dashboard", icon: SquaresFour },
    { name: "Report", href: "/report", icon: Files },
  ];

  const handleSignOut = async () => {
    await signOut(auth);
    router.push("/login");
  };
  return (
    <aside
      className={`bg-grey-900 min-h-screen p-4 flex flex-col justify-between transition-all duration-300 ${
        isOpen ? "w-[300px]" : "w-[100px]"
      }`}
    >
      <nav>
        <div>
          {/* {isOpen && (
            <h1 className="font-boldest text-white mx-8 my-10 mb-10">
              Muzikiportal
            </h1>
          )} */}
        </div>
        <ul className="my-6">
          {menuItems.map((item) => (
            <li
              key={item.href}
              className={`rounded-lg ${
                pathname === item.href
                  ? "bg-white text-grey-900"
                  : "text-grey-300"
              } `}
            >
              <Link href={item.href}>
                <div
                  className={`flex items-center gap-4 px-8 py-4 ${
                    pathname === item.href ? "bg-white rounded-lg" : ""
                  }`}
                >
                  <item.icon
                    className={` min-w-[24px] min-h-[24px]  ${
                      pathname === item.href ? "text-green" : "text-grey-300"
                    }`}
                  />
                  {isOpen && (
                    <span
                      className={
                        pathname === item.href
                          ? "text-grey-900 font-bold text-base"
                          : "text-grey-300 font-bold text-base"
                      }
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
          className="py-4 px-8 w-full flex items-center gap-4 font-bold  rounded-lg hover:bg-white text-grey-300 hover:text-grey-900"
          onClick={handleSignOut}
        >
          {/* <SignOut size={24} /> */}
          {/* {isOpen && <span>Sign Out</span>} */}
          {isOpen ? (
            <>
              <SignOut size={24} />
              <span>Sign Out</span>
            </>
          ) : (
            <>
              <SignOut
                size={24}
                className="text-grey-300 min-w-[24px] min-h-[24px]"
              />
            </>
          )}
        </button>
        <button
          onClick={toggleSidebar}
          className="text-white mb-4 focus:outline-none flex items-center gap-4 px-8 py-4 font-bold"
        >
          {isOpen ? (
            <>
              <ArrowFatLinesLeft size={24} className="text-grey-300" />
              <span className="text-grey-300 text-nowrap">Minimize Menu</span>
            </>
          ) : (
            <>
              <ArrowFatLinesRight size={24} className="text-grey-300" />
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
