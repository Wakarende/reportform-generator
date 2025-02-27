"use client";

import ReportForm from "../components/report/ReportForm";
import TutorNameProvider from "../components/profile/TutorNameProvider";

export default function ReportPage() {
  return (
    <div className="w-screen">
      <TutorNameProvider>
        <ReportForm />
      </TutorNameProvider>
    </div>
  );
}
