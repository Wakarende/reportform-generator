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
  MagnifyingGlass,
  Funnel,
  CaretLeft,
  CaretRight,
} from "@phosphor-icons/react";

export default function ProfilePage() {
  const { user } = useAuth();
  const db = getFirestore(getApp());
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);

  //Search and Sort
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOption, setSortOption] = useState("Latest");
  const [categoryFilter, setCategoryFilter] = useState("All");

  useEffect(() => {
    if (!user) return;
    const fetchReports = async () => {
      setLoading(true);
      try {
        const ref = collection(db, "users", user.uid, "reports");
        // e.g. sort by createdAt descending
        const q = query(ref, orderBy("createdAt", "desc"));
        const snapshot = await getDocs(q);
        const fetched = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setReports(fetched);
      } catch (err) {
        console.error("Error fetching saved reports:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, [user, db]);

  const downloadPDF = async (report) => {
    const blob = await pdf(
      <MyPdfDocument data={report} tutorName={report.tutorName} />
    ).toBlob();
    saveAs(blob, `${report.studentName}_report.pdf`);
  };

  const searchLower = searchTerm.toLowerCase(); // convert once

  const filteredReports = reports.filter((report) => {
    // Make sure we handle missing data gracefully with optional chaining or fallback
    const nameMatch = report.studentName?.toLowerCase().includes(searchLower);
    const instrumentMatch = report.instrument
      ?.toLowerCase()
      .includes(searchLower);
    const schoolMatch = report.schoolName?.toLowerCase().includes(searchLower);
    const gradeMatch = report.tutorGroup?.toLowerCase().includes(searchLower);

    // Return true if ANY of these match
    return nameMatch || instrumentMatch || schoolMatch || gradeMatch;
  });

  if (!user) {
    return <div>Please log in to see your reports.</div>;
  }
  return (
    <div className="mx-10">
      <h2 className="text-2xl font-bold mb-8">Saved Reports</h2>
      <div className="p-6 max-w-6xl mx-auto bg-white shadow-sm rounded-lg w-screen text-sm">
        {/* === Top Bar with Search & Sorting === */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          {/* Search Bar */}
          <div className="flex items-center  bg-white shadow-sm rounded-lg border border-beige-500 hover:border-grey-900 rounded-lg px-3 py-2 max-w-md w-full sm:w-auto">
            <input
              type="text"
              placeholder="Search by student name..."
              className="flex-1 outline-none bg-transparent text-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <MagnifyingGlass size={20} className="text-grey-900 mr-2" />
          </div>
          {/* Right side: Sort By & Category */}
          <div className="flex items-center gap-4">
            {/* Sort By */}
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
                className="border border-beige-500 hover:border-grey-900 rounded-lg  px-3 py-2 text-grey-900 text-sm"
              >
                <option value="Latest">Latest</option>
                <option value="Oldest">Oldest</option>
              </select>
            </div>
            {/* Category */}
            {/* <div className="flex items-center gap-2">
              <label
                htmlFor="category"
                className="text-gray-500 font-medium text-sm"
              >
                Category
              </label>
              <select
                id="category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="border border-beige-500 hover:border-grey-900 rounded-lg px-3 py-2 text-grey-900 text-sm"
              >
                <option value="All">All Transactions</option>
                {/* You can add more categories if you want */}
            {/* <option value="General">General</option>
                <option value="Tuition">Tuition</option>
                <option value="Instrument">Instrument</option>
              </select>
            </div> */}
          </div>
        </div>
        {/* === Table === */}
        <div className="overflow-x-auto bg-white">
          <table className="w-full text-left">
            <thead className=" border-b-2 border-grey-100">
              <tr>
                <th className="px-4 py-3 text-grey-500 text-xs font-semibold">
                  Name
                </th>
                <th className="px-4 py-3 text-grey-500 text-xs font-semibold">
                  School
                </th>
                <th className="px-4 py-3 text-grey-500 text-xs font-semibold">
                  Date of Creation
                </th>
                <th className="px-4 py-3 text-grey-500 text-xs font-semibold">
                  Year/Grade
                </th>
                <th className="px-4 py-3 text-grey-500 text-xs font-semibold">
                  Instrument
                </th>
                <th className="px-4 py-3 text-grey-500 text-xs font-semibold">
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
              ) : filteredReports.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-6 text-center text-grey-500 text-sm"
                  >
                    No reports found.
                  </td>
                </tr>
              ) : (
                filteredReports.map((report) => (
                  <tr key={report.id} className="border-b">
                    <td className="px-4 py-3 text-xs">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-bold text-grey-900 ">
                          {report.studentName || "N/A"}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-grey-500 text-xs">
                      {report.schoolName || "N/A"}
                    </td>
                    <td className="px-4 py-3 text-grey-500 text-xs">
                      {report.createdAt
                        ? report.createdAt.toDate().toLocaleDateString()
                        : ""}
                    </td>
                    <td className="px-4 py-3 text-grey-500 text-xs">
                      {report.tutorGroup || "N/A"}
                    </td>
                    <td className="px-4 py-3 text-grey-500 text-xs">
                      {report.instrument || "N/A"}
                    </td>
                    {/* Actions */}
                    <td className="px-4 py-3 flex items-center gap-3 ">
                      {/* PDF Download */}
                      <button
                        onClick={() => downloadPDF(report)}
                        className="text-green-600 hover:text-green-800"
                      >
                        <div className="">
                          <DownloadSimple size={20} className="" />
                          <p className="text-[8px] text-grey-500">PDF</p>
                        </div>
                      </button>
                      {/* DOCX Download */}
                      <button
                        onClick={async () => {
                          try {
                            const docxBlob = await generateDocxBlob(report);
                            saveAs(
                              docxBlob,
                              `${report.studentName}_report.docx`
                            );
                          } catch (err) {
                            console.error("Error generating DOCX:", err);
                          }
                        }}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <div className="">
                          <DownloadSimple size={20} className="" />
                          <p className="text-[8px] text-grey-500">DOCX</p>
                        </div>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* === Pagination (Example) === */}
        <div className="flex justify-between items-center gap-2 mt-6">
          <div>
            <button
              className=" p-4 rounded-lg border border-grey-900 flex items-center gap-1 just
          "
            >
              <CaretLeft size={20} className="text-grey-500" />
              <p>Prev</p>
            </button>
          </div>
          <div className="flex gap-2">
            <button className="bg-gray-800 text-white px-3 py-1 rounded-lg w-10 h-10 ">
              1
            </button>
            <button className="border border-beige-500 px-3 py-1 rounded-lg text-grey-900 w-10 h-10">
              2
            </button>
            <button className="border border-beige-500 px-3 py-1 rounded-lg text-grey-900 w-10 h-10">
              3
            </button>
            <button className=" px-3 py-1 rounded-lg text-grey-900 w-10 h-10 border border-beige-500">
              4
            </button>
            <button className=" px-3 py-1 rounded-lg text-grey-900 w-10 h-10 border border-beige-500">
              5
            </button>
          </div>
          <div>
            <button className=" p-4 rounded-lg border border-grey-900 flex items-center gap-1 justify-center">
              <p>Next</p>
              <CaretRight size={20} className="text-grey-500" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
