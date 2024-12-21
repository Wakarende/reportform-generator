"use client";
import Link from "next/link";

export default function Home({ pageProps }) {
  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <h1 className="text-2xl font-bold">Welcome to the Report Generator</h1>
      <Link href={"/login"}>
        <button className="bg-blue-500 p-2 rounded-md text-white font-bold">
          Get Started
        </button>
      </Link>
    </div>
  );
}
