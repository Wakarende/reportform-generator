"use client";

import { useAuth } from "../context/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { signOut } from "firebase/auth";
import { auth } from "../../firebase";
import { motion } from "framer-motion";
import { Files, CaretRight, PlusCircle } from "@phosphor-icons/react";
import { FileText, Users, Music, Upload } from "lucide-react";
import {
  getFirestore,
  collection,
  getDocs,
  query,
  orderBy,
} from "firebase/firestore";
import { getApp } from "firebase/app";

export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [totalReports, setTotalReports] = useState(0);
  const [totalStudents, setTotalStudents] = useState(0);
  const [students, setRecentStudents] = useState([]);

  const stats = [
    {
      id: 1,
      title: "Reports Generated",
      value: totalReports,
      icon: FileText,
      // change: "+12.3%",
      // period: "from last month",
    },
    {
      id: 2,
      title: "Total Students",
      value: totalStudents,
      icon: Users,
      // change: "+4.6%",
      // period: "from last month",
    },
  ];

  const recentStudents = [
    {
      id: 1,
      name: "Janea",
      school: "Nairobi International School",
      instrument: "Violin",
      date: "Feb 27",
    },
    {
      id: 2,
      name: "Janice",
      school: "Nairobi International School",
      instrument: "Flute",
      date: "Feb 27",
    },
    {
      id: 3,
      name: "Jane",
      school: "Viraj",
      instrument: "Flute",
      date: "Feb 27",
    },
    {
      id: 4,
      name: "Janice",
      school: "Nairobi International School",
      instrument: "Flute",
      date: "Feb 27",
    },
  ];

  useEffect(() => {
    if (!user) return;

    const fetchData = async () => {
      const db = getFirestore(getApp());
      const reportsRef = collection(db, "users", user.uid, "reports");

      try {
        //fetch all reports
        const snapshot = await getDocs(reportsRef);
        const reports = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setTotalReports(reports.length);

        const uniqueStudents = new Set(
          reports.map((report) => report.studentName)
        );
        setTotalStudents(uniqueStudents.size);

        const sortedReports = reports
          .sort((a, b) => b.createdAt.toDate() - a.createdAt.toDate()) // Sort by latest date
          .slice(0, 5) // Get last 5 reports
          .map((report) => ({
            id: report.id,
            name: report.studentName || "N/A",
            school: report.schoolName || "N/A",
            instrument: report.instrument || "N/A",
            date: report.createdAt
              ? report.createdAt.toDate().toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })
              : "N/A",
          }));

        setRecentStudents(sortedReports);
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      }
    };
    fetchData();
  }),
    [user];

  useEffect(() => {
    if (!user) router.push("/login");
  }, [user, router]);

  if (!user) return <p>Loading...</p>;

  const clickNewReport = () => {
    router.push("/report");
  };

  const clickViewAll = () => {
    router.push("/profile");
  };

  const clickUploadData = () => {
    router.push("/students");
  };

  return (
    <div className="min-h-screen px-3 py-6 w-full mx-auto pb-24">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col md:flex-row md:items-center justify-between mb-8"
      >
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 mb-4 mt-2">
            Welcome back, manage your students and reports
          </p>
        </div>
        <div className="flex gap-4">
          <button
            onClick={() => {
              router.push("/report");
            }}
            className="bg-black text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-grey-500 transition-all"
          >
            <PlusCircle size={18} /> New Report
          </button>
          <button
            onClick={() => {
              router.push("/students");
            }}
            className="border border-beige-500 px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-grey-100 transition-all"
          >
            <Upload size={18} /> Upload Data
          </button>
        </div>
      </motion.div>
      {/* Stats Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6"
      >
        {stats.map((stat) => (
          <div
            key={stat.id}
            className="bg-white p-6 rounded-lg shadow-sm border border-beige-500 flex items-center gap-4"
          >
            <div className="flex flex-col w-full">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm tracking-tight text-grey-500">
                  {stat.title}
                </p>
                <div className=""></div>
                <stat.icon className="w-8 h-8 text-grey-900 bg-grey-100 p-1.5 rounded-full" />
              </div>
              <h2 className="text-3xl font-bold text-grey-900 mb-2">
                {stat.value}
              </h2>
              <p className="text-sm text-green fo">
                <span className="font-bold">{stat.change} </span>
                <span className="text-grey-500">{stat.period}</span>
              </p>
            </div>
          </div>
        ))}
      </motion.div>
      {/* Report & Upload Sections */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6"
      >
        <div className="bg-white p-6 rounded-lg shadow-sm border border-beige-500">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-grey-900">
              Generate Reports
            </h3>
            <Files className="w-8 h-8 text-grey-900 bg-grey-100 p-1.5 rounded-full" />
          </div>
          <p className="text-grey-500 text-sm">
            Quickly generate comprehensive reports based on student performance
            data, instrument progress, and attendance.
          </p>
          <button
            onClick={() => {
              router.push("/report");
            }}
            className="mt-4 w-full bg-grey-900 text-white py-2 rounded-lg hover:bg-grey-500 transition-all"
          >
            Create New Report
          </button>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-beige-500">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-grey-900">Upload Data</h3>
            <Upload className="w-8 h-8 text-grey-900 bg-grey-100 p-1.5 rounded-full" />
          </div>

          <p className="text-grey-500 text-sm">
            Import student data to streamline report creation.
          </p>
          <button
            onClick={() => {
              router.push("/students");
            }}
            className="mt-4 w-full border border-beige-500 py-2 rounded-lg hover:bg-grey-100 transition-all hover:border-grey-900"
          >
            Upload Data Files
          </button>
        </div>
      </motion.div>
      {/* Recent Students */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="bg-white p-6 rounded-lg shadow-sm border border-beige-500"
      >
        <div className="text-grey-900 flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-grey-900 mb-4">
            Recent Students
          </h3>
          <div className="flex items-center gap-1 font-semibold hover:underline">
            <button
              onClick={() => {
                router.push("/profile");
              }}
            >
              View All
            </button>
            <CaretRight className="" />
          </div>
        </div>
        <div className="max-h-60 overflow-y-auto">
          <ul>
            {students.map((student) => (
              <li
                key={student.id}
                className="flex justify-between py-3 bg-[#f9fafb] rounded-lg px-4 mb-4"
              >
                <div>
                  <p className="font-semibold">{student.name}</p>
                  <p className="text-sm text-gray-500">{student.school}</p>
                </div>
                <div className="flex flex-col items-end">
                  <p className="text-sm text-grey-500 border rounded-xl border-beige-500 px-1.5">
                    {student.instrument}
                  </p>
                  <p className="text-sm text-grey-500">{student.date}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </motion.div>
    </div>
  );
}
