"use client";

import ReportForm from "../components/report/ReportForm";
import TutorNameProvider from "../components/profile/TutorNameProvider";

export default function ReportPage() {
  return (
    <div className="min-h-screen px-3 py-6 w-[1000px] mx-auto pb-24">
      <TutorNameProvider>
        <ReportForm />
      </TutorNameProvider>
    </div>
  );
}
