"use client";
import React, { useEffect, useState } from "react";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { useAuth } from "../context/AuthContext";
import { getFirestore } from "firebase/firestore";
import { getApp } from "firebase/app";
import { pdf } from "@react-pdf/renderer";
import { saveAs } from "file-saver";
import MyPdfDocument from "../components/report/PdfDocument";
import { generateDocxBlob } from "../components/report/WordDocument";
import {
  DownloadSimple,
  CaretLeft,
  CaretRight,
  MagnifyingGlass,
} from "@phosphor-icons/react";

export default function ProfilePage() {
  const { user } = useAuth();
  const db = getFirestore(getApp());
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOption, setSortOption] = useState("Latest");

  useEffect(() => {
    if (!user) return;
    const fetchReports = async () => {
      setLoading(true);
      try {
        const ref = collection(db, "users", user.uid, "reports");
        const q = query(ref, orderBy("createdAt", "desc"));
        const snapshot = await getDocs(q);
        const fetched = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setReports(fetched);
      } catch (err) {
        console.error("Error fetching reports:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, [user, db]);

  const downloadPDF = async (report) => {
    const blob = await pdf(<MyPdfDocument data={report} />).toBlob();
    saveAs(blob, `${report.studentName}_report.pdf`);
  };

  const searchLower = searchTerm.toLowerCase().trim();

  const filteredReports = reports.filter((report) => {
    const nameMatch =
      report.studentName?.toLowerCase().includes(searchLower) || false;
    const instrumentMatch =
      report.instrument?.toLowerCase().includes(searchLower) || false;
    const schoolMatch =
      report.schoolName?.toLowerCase().includes(searchLower) || false;
    const gradeMatch =
      report.tutorGroup?.toLowerCase().includes(searchLower) || false;

    return nameMatch || instrumentMatch || schoolMatch || gradeMatch;
  });

  const sortedReports = [...filteredReports].sort((a, b) => {
    if (sortOption === "Latest") {
      return new Date(b.createdAt?.toDate()) - new Date(a.createdAt?.toDate());
    } else if (sortOption === "Oldest") {
      return new Date(a.createdAt?.toDate()) - new Date(b.createdAt?.toDate());
    }
    return 0;
  });

  if (!user) {
    return <div>Please log in to see your reports.</div>;
  }

  return (
    <div className="p-4 max-w-[1200px] md:w-[1060px] sm:w-full mx-auto pb-24 md:ml-[calc(6%-10px)] lg:ml-[calc(4%-10px)">
      <h2 className="text-xl font-bold mb-6">Saved Reports</h2>

      <div className="hidden md:flex flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        {/* Search Bar */}
        <div className="flex items-center bg-white shadow-sm rounded-lg border border-gray-300 px-3 py-2 max-w-md w-full sm:w-auto sm:justify-center">
          <input
            type="text"
            placeholder="Search by student name..."
            className="flex-1 outline-none bg-transparent text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <MagnifyingGlass size={20} className="text-gray-900" />
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="sortBy" className="text-gray-500 font-medium text-sm">
            Sort by
          </label>
          <select
            id="sortBy"
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-gray-900 text-sm"
          >
            <option value="Latest">Latest</option>
            <option value="Oldest">Oldest</option>
          </select>
        </div>
      </div>

      {/* === TABLE VIEW FOR TABLET & DESKTOP === */}
      <div className="hidden md:block overflow-x-auto bg-white shadow-sm rounded-lg border border-gray-200">
        <table className="w-full text-left">
          <thead className="border-b-2 border-gray-100 bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-gray-500 text-xs font-semibold">
                Name
              </th>
              <th className="px-4 py-3 text-gray-500 text-xs font-semibold">
                School
              </th>
              <th className="px-4 py-3 text-gray-500 text-xs font-semibold">
                Date
              </th>
              <th className="px-4 py-3 text-gray-500 text-xs font-semibold">
                Year/Grade
              </th>
              <th className="px-4 py-3 text-gray-500 text-xs font-semibold">
                Instrument
              </th>
              <th className="px-4 py-3 text-gray-500 text-xs font-semibold">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center">
                  Loading...
                </td>
              </tr>
            ) : sortedReports.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-500">
                  No reports found.
                </td>
              </tr>
            ) : (
              sortedReports.map((report) => (
                <tr key={report.id} className="border-b">
                  <td className="px-4 py-3 text-xs font-bold text-gray-900">
                    {report.studentName || "N/A"}
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">
                    {report.schoolName || "N/A"}
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">
                    {report.createdAt
                      ? report.createdAt.toDate().toLocaleDateString()
                      : ""}
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">
                    {report.tutorGroup || "N/A"}
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">
                    {report.instrument || "N/A"}
                  </td>
                  <td className="px-4 py-3 flex items-center gap-3">
                    <button
                      onClick={() => downloadPDF(report)}
                      className="text-green-600 hover:text-green-800"
                    >
                      <DownloadSimple size={20} />
                      <p className="text-[8px] text-gray-500">PDF</p>
                    </button>
                    <button
                      onClick={async () => {
                        const docxBlob = await generateDocxBlob(report);
                        saveAs(docxBlob, `${report.studentName}_report.docx`);
                      }}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      <DownloadSimple size={20} />
                      <p className="text-[8px] text-gray-500">DOCX</p>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* === MOBILE CARD VIEW === */}
      <div className="lg:hidden md:hidden space-y-4 w-full ml-[calc(30%-10px)]">
        <div className="flex flex-col gap-4 mb-6">
          {/* Search Bar */}
          <div className="flex items-center bg-white shadow-sm rounded-lg border border-gray-300 px-3 py-2 max-w-md w-full sm:w-auto sm:justify-center">
            <input
              type="text"
              placeholder="Search by student name..."
              className="flex-1 outline-none bg-transparent text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <MagnifyingGlass size={20} className="text-gray-900" />
          </div>
          <div className="flex items-center gap-2">
            <label
              htmlFor="sortBy"
              className="text-gray-500 font-medium text-sm"
            >
              Sort by
            </label>
            <select
              id="sortBy"
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-gray-900 text-sm"
            >
              <option value="Latest">Latest</option>
              <option value="Oldest">Oldest</option>
            </select>
          </div>
        </div>
        {sortedReports.map((report) => (
          <div
            key={report.id}
            className="bg-white shadow-md rounded-lg p-4 border border-gray-200"
          >
            <div className="flex justify-between items-center mb-2">
              <div>
                <p className="font-bold text-gray-900">
                  {report.studentName || "N/A"}
                </p>
                <p className="text-sm text-gray-500">
                  {report.instrument || "N/A"}
                </p>
              </div>
              <p className="text-sm text-gray-400">
                {report.createdAt
                  ? report.createdAt.toDate().toLocaleDateString()
                  : ""}
              </p>
            </div>

            <p className="text-sm text-gray-600">
              <span className="font-semibold">School: </span>{" "}
              {report.schoolName || "N/A"}
            </p>
            <p className="text-sm text-gray-600">
              <span className="font-semibold">Year/Grade: </span>{" "}
              {report.tutorGroup || "N/A"}
            </p>

            <div className="flex justify-between mt-4">
              <button
                onClick={() => downloadPDF(report)}
                className="flex items-center gap-1 px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-100 transition"
              >
                <DownloadSimple size={18} className="text-gray-700" /> PDF
              </button>
              <button
                onClick={async () => {
                  const docxBlob = await generateDocxBlob(report);
                  saveAs(docxBlob, `${report.studentName}_report.docx`);
                }}
                className="flex items-center gap-1 px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-100 transition"
              >
                <DownloadSimple size={18} className="text-gray-700" /> DOCX
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
