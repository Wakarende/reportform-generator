"use client";

import ReportForm from "../components/report/ReportForm";
import TutorNameProvider from "../components/profile/TutorNameProvider";

export default function ReportPage() {
  return (
    <div className="min-h-screen px-10 py-6 w-full mx-auto pb-24">
      <TutorNameProvider>
        <ReportForm />
      </TutorNameProvider>
    </div>
  );
}
