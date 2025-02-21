"use client";
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex justify-center  items-center text-center w-screen h-screen">
      <div className="text-center">
        <h1 className="text-2xl font-bold">Welcome to the Report Generator</h1>
        <Link href={"/login"}>
          <button className="bg-grey-900 hover:bg-grey-500 p-2 rounded-md text-white font-bold">
            Get Started
          </button>
        </Link>
      </div>
    </div>
  );
}
