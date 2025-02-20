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
    <div className="w-screen flex flex-col justify-center items-center">
      <h1 className="text-2xl font-bold mb-6">
        Sign In To Use Report Generator
      </h1>
      <LoginButton />
    </div>
  );
}
