"use client";

import ReportForm from "../components/report/ReportForm";
import TutorNameProvider from "../components/profile/TutorNameProvider";

export default function ReportPage() {
  return (
    <div className="w-full md:mx-10">
      <TutorNameProvider>
        <ReportForm />
      </TutorNameProvider>
    </div>
  );
}
