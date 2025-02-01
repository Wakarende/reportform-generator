"use client";
import { useState } from "react";
import Link from "next/link";
import { signOut } from "firebase/auth";
import { auth } from "../../../firebase";
import { useRouter } from "next/navigation";
import { HiOutlineDocumentReport } from "react-icons/hi";
import { RxDashboard } from "react-icons/rx";
import { GoSignOut } from "react-icons/go";
import { BsArrowRightShort, BsArrowLeftShort } from "react-icons/bs";

export default function Sidebar() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(true);

  const handleSignOut = async () => {
    await signOut(auth);
    router.push("/login");
  };

  const toggleSidebar = () => {
    setIsOpen((prev) => !prev);
  };

  return (
    <aside
      className={`bg-[#2E6E59] min-h-screen p-4 flex flex-col justify-between
        transition-all duration-300
        ${isOpen ? "w-[250px]" : "w-[70px]"}`}
    >
      <div>
        <button
          onClick={toggleSidebar}
          className="text-white mb-4 focus:outline-none"
        >
          {isOpen ? (
            <BsArrowLeftShort size={24} />
          ) : (
            <BsArrowRightShort size={24} />
          )}
        </button>
        <nav>
          <ul className="text-white font-bold mt-4">
            <li className="hover:underline mt-4">
              <Link href="/dashboard">
                <div className="flex items-center gap-2">
                  <RxDashboard className="h-6 w-6 font-bold" />
                  {isOpen && <span>Dashboard</span>}
                </div>
              </Link>
            </li>
            <li className="hover:underline mt-4 ">
              <Link href="/report">
                <div className="flex items-center gap-2">
                  <HiOutlineDocumentReport className="h-6 w-6 font-bold" />
                  {isOpen && <span>Reports</span>}
                </div>
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <div className="mt-4">
        <button
          onClick={handleSignOut}
          className="w-full text-white font-bold border border-white py-2 rounded  hover:bg-white hover:text-[#2E6E59]"
        >
          <div className="flex items-center justify-center gap-2">
            <GoSignOut className="font-bold h-6 w-6 " />
            {isOpen && <span>Sign out</span>}
          </div>
        </button>
      </div>
    </aside>
  );
}
