"use client";

import { useAuth } from "../context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

import LoginButton from "../components/LoginButton";
export default function LoginPage() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.push("/dashboard");
    }
  }, [user, router]);

  return (
    <div className=" h-screen mx-4 my-4">
      <h1 className="text-2xl font-bold">
        Sign In to use the Report Generator
      </h1>
      <LoginButton />
    </div>
  );
}
