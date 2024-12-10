"use client";

import { useAuth } from "../context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { signOut } from "firebase/auth";
import { auth } from "../../firebase";
import Link from "next/link";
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
    <div className="flex flex-col items-center justify-center h-screen">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p className="mb-4">Welcome: {user.email}</p>

      <Link href={"/report"} className="mb-4">
        <p className="text-blue-500 font-bold hover:underline">Create Report</p>
      </Link>

      <button
        onClick={handleSignOut}
        className="bg-blue-500 text-white font-bold p-2 rounded-md"
      >
        Sign Out
      </button>
    </div>
  );
}
