"use client";

import { useAuth } from "../context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { signOut } from "firebase/auth";
import { auth } from "../../firebase";
import Link from "next/link";
import { HiOutlineDocumentReport } from "react-icons/hi";

export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.push("/login");
    }
  }, [user, router]);

  const handleSignOut = async () => {
    await signOut(auth);
    router.push("/login");
  };

  if (!user) {
    return <p>Loading...</p>;
  }

  return (
    <div className="mx-10">
      {/* <h1 className="mb-6 font-bold text-4xl ">Welcome: {user.displayName}</h1> */}
      <h2 className="font-bold text-2xl mb-2">Tools</h2>

      <Link href={"/report"} className="mb-4">
        <div className="bg-white p-4 flex items-center gap-4 ">
          <div className="bg-green w-[49px] h-[49px] flex items-center justify-center text-white">
            <HiOutlineDocumentReport className="w-10 h-10" />
          </div>
          <div>
            <p className="text-[#6b7280] font-bold text-sm">Generate Reports</p>
            <p className="font-bold text-lg">Generate Report For Students</p>
          </div>
        </div>
      </Link>
      {/* <button
        onClick={handleSignOut}
        className="bg-blue-500 text-white font-bold p-2 rounded-md"
      >
        Sign Out
      </button> */}
    </div>
  );
}
