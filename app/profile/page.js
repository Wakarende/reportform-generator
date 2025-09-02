// "use client";
// import React, { useEffect, useState } from "react";
// import {
//   collection,
//   getDocs,
//   query,
//   orderBy,
//   doc,
//   deleteDoc,
// } from "firebase/firestore";
// import { useAuth } from "../context/AuthContext";
// import { getFirestore } from "firebase/firestore";
// import { getApp } from "firebase/app";
// import { pdf } from "@react-pdf/renderer";
// import { saveAs } from "file-saver";

// import MyPdfDocument from "../components/report/PdfDocument";
// import { generateDocxBlob } from "../components/report/WordDocument";
// import {
//   DownloadSimple,
//   MagnifyingGlass,
//   Plus,
//   Trash,
// } from "@phosphor-icons/react";
// import { useRouter } from "next/navigation";
// import Link from "next/link";

// export default function ProfilePage() {
//   const { user } = useAuth();
//   const db = getFirestore(getApp());
//   const [reports, setReports] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [searchTerm, setSearchTerm] = useState("");
//   const [sortOption, setSortOption] = useState("Latest");

//   //Pagination
//   const [currentPage, setCurrentPage] = useState(1);
//   const reportsPerPage = 8;

//   const router = useRouter;
//   useEffect(() => {
//     if (!user) return;
//     const fetchReports = async () => {
//       setLoading(true);
//       // try {
//       //   const ref = collection(db, "users", user.uid, "reports");
//       //   const q = query(ref, orderBy("createdAt", "desc"));
//       //   const snapshot = await getDocs(q);
//       //   const fetched = snapshot.docs.map((doc) => ({
//       //     id: doc.id,
//       //     ...doc.data(),
//       //   }));
//       //   setReports(fetched);
//       // } catch (err) {
//       //   console.error("Error fetching reports:", err);
//       // } finally {
//       //   setLoading(false);
//       // }
//       try {
//         const isGuest = user.isAnonymous; // 🔹 Check if user is a guest
//         let reportsRef;

//         if (isGuest) {
//           reportsRef = collection(db, "guest_reports"); // 🔹 Guest reports collection
//         } else {
//           reportsRef = collection(db, "users", user.uid, "reports"); // 🔹 Regular users
//         }

//         const q = query(reportsRef, orderBy("createdAt", "desc"));
//         const snapshot = await getDocs(q);
//         const fetchedReports = snapshot.docs.map((doc) => ({
//           id: doc.id,
//           ...doc.data(),
//         }));

//         setReports(fetchedReports);
//       } catch (err) {
//         console.error("Error fetching reports:", err);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchReports();
//   }, [user, db]);

//   const downloadPDF = async (report) => {
//     const blob = await pdf(<MyPdfDocument data={report} />).toBlob();
//     saveAs(blob, `${report.studentName}_report.pdf`);
//   };

//   const searchLower = searchTerm.toLowerCase().trim();

//   const filteredReports = reports.filter((report) => {
//     const nameMatch =
//       report.studentName?.toLowerCase().includes(searchLower) || false;
//     const instrumentMatch =
//       report.instrument?.toLowerCase().includes(searchLower) || false;
//     const schoolMatch =
//       report.schoolName?.toLowerCase().includes(searchLower) || false;
//     const gradeMatch =
//       report.tutorGroup?.toLowerCase().includes(searchLower) || false;

//     return nameMatch || instrumentMatch || schoolMatch || gradeMatch;
//   });

//   const sortedReports = [...filteredReports].sort((a, b) => {
//     if (sortOption === "Latest") {
//       return new Date(b.createdAt?.toDate()) - new Date(a.createdAt?.toDate());
//     } else if (sortOption === "Oldest") {
//       return new Date(a.createdAt?.toDate()) - new Date(b.createdAt?.toDate());
//     }
//     return 0;
//   });

//   if (!user) {
//     return <div>Please log in to see your reports.</div>;
//   }

//   const deleteReport = async (reportId) => {
//     if (!user) return;

//     // try {
//     //   const reportRef = doc(db, "users", user.uid, "reports", reportId);
//     //   await deleteDoc(reportRef);

//     //   setReports((prevReports) =>
//     //     prevReports.filter((report) => report.id !== reportId)
//     //   );
//     // } catch (error) {
//     //   console.error("Error deleting report:", error);
//     // }
//     try {
//       const isGuest = user.isAnonymous; // 🔹 Check if user is a guest
//       let reportRef;

//       if (isGuest) {
//         reportRef = doc(db, "guest_reports", reportId); // 🔹 Delete from guest_reports
//       } else {
//         reportRef = doc(db, "users", user.uid, "reports", reportId); // 🔹 Delete from user reports
//       }

//       await deleteDoc(reportRef);

//       setReports((prevReports) =>
//         prevReports.filter((report) => report.id !== reportId)
//       );
//     } catch (error) {
//       console.error("Error deleting report:", error);
//     }
//   };

//   //Pagination
//   const indexOfLastReport = currentPage * reportsPerPage;
//   const indexOfFirstReport = indexOfLastReport - reportsPerPage;

//   // Get the reports for the current page (apply pagination AFTER filtering & sorting)
//   const paginatedReports = sortedReports.slice(
//     indexOfFirstReport,
//     indexOfLastReport
//   );

//   // Total number of pages
//   const totalPages = Math.ceil(sortedReports.length / reportsPerPage);

//   // Handle page change
//   const handlePageChange = (newPage) => {
//     if (newPage >= 1 && newPage <= totalPages) {
//       setCurrentPage(newPage);
//     }
//   };

//   return (
//     <div className="mx-auto min-h-screen px-10 py-6">
//       <h1 className="text-3xl font-bold mb-6 mx-3">Saved Reports</h1>
//       <div className="p-4 bg-white md:w-[1000px] md:mx-3">
//         <div className="hidden md:flex flex items-center justify-between mb-3 w-full ">
//           {/* <h2 className="text-xl font-bold mb-6">Saved Reports</h2> */}
//           <Link href={"/report"}>
//             <button className="flex gap-1 items center justify-center bg-grey-900 hover:bg-grey-500 px-3 py-2 rounded-lg text-white font-bold text-sm">
//               <Plus
//                 size={20}
//                 className=" text-white
//         "
//               />
//               <p>New Report</p>
//             </button>
//           </Link>
//         </div>

//         <div className=" hidden md:flex flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
//           {/* Search Bar */}
//           <div className="flex items-center bg-white  rounded-lg border border-beige-500 px-3 py-2 w-full sm:w-auto sm:justify-center">
//             <input
//               type="text"
//               placeholder="Search by student name..."
//               className="flex-1 outline-none bg-transparent text-sm"
//               value={searchTerm}
//               onChange={(e) => setSearchTerm(e.target.value)}
//             />
//             <MagnifyingGlass size={20} className="text-gray-900" />
//           </div>
//           <div className="flex items-center gap-2">
//             <label
//               htmlFor="sortBy"
//               className="text-gray-500 font-medium text-sm"
//             >
//               Sort by
//             </label>
//             <select
//               id="sortBy"
//               value={sortOption}
//               onChange={(e) => setSortOption(e.target.value)}
//               className="border border-gray-300 rounded-lg px-3 py-2 text-gray-900 text-sm"
//             >
//               <option value="Latest">Latest</option>
//               <option value="Oldest">Oldest</option>
//             </select>
//           </div>
//         </div>

//         {/* === TABLE VIEW FOR TABLET & DESKTOP === */}
//         <div className="hidden md:block overflow-x-auto bg-white rounded-lg border border-grey-100">
//           <table className="w-full text-left">
//             <thead className="border-b-2 border-gray-100 bg-gray-50">
//               <tr>
//                 <th className="px-4 py-3 text-gray-500 text-xs font-semibold">
//                   Name
//                 </th>
//                 <th className="px-4 py-3 text-gray-500 text-xs font-semibold">
//                   School
//                 </th>
//                 <th className="px-4 py-3 text-gray-500 text-xs font-semibold">
//                   Date
//                 </th>
//                 <th className="px-4 py-3 text-gray-500 text-xs font-semibold">
//                   Year/Grade
//                 </th>
//                 <th className="px-4 py-3 text-gray-500 text-xs font-semibold">
//                   Instrument
//                 </th>
//                 <th className="px-4 py-3 text-gray-500 text-xs font-semibold">
//                   Actions
//                 </th>
//               </tr>
//             </thead>
//             <tbody>
//               {loading ? (
//                 <tr>
//                   <td colSpan={6} className="px-4 py-6 text-center">
//                     Loading...
//                   </td>
//                 </tr>
//               ) : sortedReports.length === 0 ? (
//                 <tr>
//                   <td
//                     colSpan={6}
//                     className="px-4 py-6 text-center text-gray-500"
//                   >
//                     No reports found.
//                   </td>
//                 </tr>
//               ) : (
//                 paginatedReports.map((report) => (
//                   <tr key={report.id} className="border-b">
//                     <td className="px-4 py-3 text-xs font-bold text-gray-900">
//                       {report.studentName || "N/A"}
//                     </td>
//                     <td className="px-4 py-3 text-gray-500 text-xs">
//                       {report.schoolName || "N/A"}
//                     </td>
//                     <td className="px-4 py-3 text-gray-500 text-xs">
//                       {report.createdAt
//                         ? report.createdAt.toDate().toLocaleDateString()
//                         : ""}
//                     </td>
//                     <td className="px-4 py-3 text-gray-500 text-xs">
//                       {report.tutorGroup || "N/A"}
//                     </td>
//                     <td className="px-4 py-3 text-gray-500 text-xs">
//                       {report.instrument || "N/A"}
//                     </td>
//                     <td className="px-4 py-3 flex items-center gap-3">
//                       <button
//                         onClick={() => downloadPDF(report)}
//                         className="text-green-600 hover:text-green-800"
//                       >
//                         <DownloadSimple size={20} />
//                         <p className="text-[8px] text-gray-500">PDF</p>
//                       </button>
//                       <button
//                         onClick={async () => {
//                           const docxBlob = await generateDocxBlob(report);
//                           saveAs(docxBlob, `${report.studentName}_report.docx`);
//                         }}
//                         className="text-blue-600 hover:text-blue-800"
//                       >
//                         <DownloadSimple size={20} />
//                         <p className="text-[8px] text-gray-500">DOCX</p>
//                       </button>
//                       <button
//                         className="text-redder"
//                         onClick={() => deleteReport(report.id)}
//                       >
//                         <Trash size={20} />
//                         <p className="uppercase text-[8px] text-grey-500">
//                           Delete
//                         </p>
//                       </button>
//                     </td>
//                   </tr>
//                 ))
//               )}
//             </tbody>
//           </table>
//         </div>

//         {/* === MOBILE CARD VIEW === */}
//         <div className="md:hidden bg-white  rounded-lg shadow-sm p-4 w-screen max-w-lg mx-auto ">
//           {/* Header with Button */}
//           <div className="flex flex-row items-center justify-between mb-4">
//             <h2 className="text-lg font-bold">Saved Reports</h2>
//             <button className="flex gap-1 items-center justify-center bg-grey-900 hover:bg-grey-500 px-3 py-2 rounded-lg text-white font-bold text-sm mt-2 sm:mt-0 ">
//               <Plus size={20} className="text-white" />
//               <p>New Report</p>
//             </button>
//           </div>
//           {/* Search & Sorting */}
//           <div className="flex flex-col gap-4 mb-4">
//             {/* Search Bar */}
//             <div className="flex items-center  shadow-sm rounded-lg border border-beige-500 px-4 py-3 w-full">
//               <input
//                 type="text"
//                 placeholder="Search by student name..."
//                 className="flex-1 outline-none bg-transparent text-sm"
//                 value={searchTerm}
//                 onChange={(e) => setSearchTerm(e.target.value)}
//               />
//               <MagnifyingGlass size={20} className="text-gray-900" />
//             </div>

//             {/* Sorting */}
//             <div className="flex items-center gap-2 ">
//               <label
//                 htmlFor="sortBy"
//                 className="text-gray-500 font-medium text-sm"
//               >
//                 Sort by:
//               </label>
//               <select
//                 id="sortBy"
//                 value={sortOption}
//                 onChange={(e) => setSortOption(e.target.value)}
//                 className="border border-gray-300 rounded-md px-4 py-2 text-gray-900 text-sm bg-white"
//               >
//                 <option value="Latest">Latest</option>
//                 <option value="Oldest">Oldest</option>
//               </select>
//             </div>
//           </div>

//           {/* Reports List */}
//           <div className="space-y-4 pb-24">
//             {loading ? (
//               <p className="text-center text-gray-500">Loading...</p>
//             ) : sortedReports.length === 0 ? (
//               <p className="text-center text-gray-500">No reports found.</p>
//             ) : (
//               paginatedReports.map((report) => (
//                 <div
//                   key={report.id}
//                   className="bg-white rounded-lg p-5 border border-grey-300"
//                 >
//                   {/* Report Header */}
//                   <div className="flex justify-between items-center">
//                     <div>
//                       <p className="font-bold text-gray-900">
//                         {report.studentName || "N/A"}
//                       </p>
//                     </div>
//                     <p className="text-sm text-gray-500 font-semibold text-right">
//                       {report.createdAt
//                         ? report.createdAt.toDate().toLocaleDateString()
//                         : ""}
//                     </p>
//                   </div>

//                   {/* Report Details */}
//                   <div className="text-sm">
//                     <p className="text-sm text-grey-500 mb-4">
//                       {report.schoolName || "N/A"}
//                     </p>
//                     <div className="flex items-center justify-between">
//                       <div className="flex flex-col">
//                         <p className="text-grey-500">Year/Grade</p>
//                         <p className="text-grey-900">
//                           {report.tutorGroup || "N/A"}
//                         </p>
//                       </div>
//                       <div className="flex flex-col">
//                         <p className="text-grey-500">Instrument</p>
//                         <p className="text-grey-900">
//                           {" "}
//                           {report.instrument || "N/A"}
//                         </p>
//                       </div>
//                     </div>
//                   </div>

//                   {/* Action Buttons */}
//                   <div className="flex mt-4 justify-between">
//                     <button
//                       className="bg-redder text-white px-3 py-2 rounded-md flex items-center gap-1 font-bold text-sm"
//                       onClick={() => deleteReport(report.id)}
//                     >
//                       <Trash size={18} />
//                       <p>Delete</p>
//                     </button>
//                     <div className="flex gap-2">
//                       <button
//                         onClick={() => downloadPDF(report)}
//                         className="flex items-center gap-1 px-3 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-200 transition shadow-sm"
//                       >
//                         <DownloadSimple size={18} className="text-gray-700" />{" "}
//                         PDF
//                       </button>
//                       <button
//                         onClick={async () => {
//                           const docxBlob = await generateDocxBlob(report);
//                           saveAs(docxBlob, `${report.studentName}_report.docx`);
//                         }}
//                         className="flex items-center gap-1 px-3 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-200 transition shadow-sm"
//                       >
//                         <DownloadSimple size={18} className="text-gray-700" />{" "}
//                         DOCX
//                       </button>
//                     </div>
//                   </div>
//                 </div>
//               ))
//             )}
//             {/* Mobile Pagination  */}
//             <div className="flex justify-center items-center mt-6 space-x-4">
//               <button
//                 onClick={() => handlePageChange(currentPage - 1)}
//                 disabled={currentPage === 1}
//                 className={`px-4 py-2 rounded ${
//                   currentPage === 1
//                     ? "bg-grey-500 text-white cursor-not-allowed"
//                     : "bg-grey-900 text-white hover:bg-grey-500"
//                 }`}
//               >
//                 Previous
//               </button>
//               <span className="px-4 py-2 border border-gray-300 rounded">
//                 {currentPage}
//               </span>

//               <button
//                 onClick={() => handlePageChange(currentPage + 1)}
//                 disabled={currentPage === totalPages}
//                 className={`px-4 py-2 rounded ${
//                   currentPage === totalPages
//                     ? "bg-grey-500 text-white cursor-not-allowed"
//                     : "bg-grey-900 text-white hover:bg-grey-500"
//                 }`}
//               >
//                 Next
//               </button>
//             </div>
//           </div>
//         </div>
//         {/* Pagination Controls */}
//         <div className="flex justify-center items-center mt-6 space-x-4">
//           <button
//             onClick={() => handlePageChange(currentPage - 1)}
//             disabled={currentPage === 1}
//             className={`px-4 py-2 rounded ${
//               currentPage === 1
//                 ? "bg-grey-500 text-white cursor-not-allowed"
//                 : "bg-grey-900 text-white hover:bg-grey-500"
//             }`}
//           >
//             Previous
//           </button>

//           <span className="px-4 py-2 border border-gray-300 rounded">
//             {currentPage}
//           </span>

//           <button
//             onClick={() => handlePageChange(currentPage + 1)}
//             disabled={currentPage === totalPages}
//             className={`px-4 py-2 rounded ${
//               currentPage === totalPages
//                 ? "bg-grey-500 text-white cursor-not-allowed"
//                 : "bg-grey-900 text-white hover:bg-grey-500"
//             }`}
//           >
//             Next
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }
"use client";
import React, { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  query,
  orderBy,
  doc,
  deleteDoc,
} from "firebase/firestore";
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
  Plus,
  Trash,
} from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function ProfilePage() {
  const { user } = useAuth();
  const db = getFirestore(getApp());
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOption, setSortOption] = useState("Latest");

  //Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const reportsPerPage = 8;

  const router = useRouter;
  useEffect(() => {
    if (!user) return;
    const fetchReports = async () => {
      setLoading(true);
      try {
        const isGuest = user.isAnonymous;
        let reportsRef;

        if (isGuest) {
          reportsRef = collection(db, "guest_reports");
        } else {
          reportsRef = collection(db, "users", user.uid, "reports");
        }

        const q = query(reportsRef, orderBy("createdAt", "desc"));
        const snapshot = await getDocs(q);
        const fetchedReports = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setReports(fetchedReports);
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

  const deleteReport = async (reportId) => {
    if (!user) return;

    try {
      const isGuest = user.isAnonymous;
      let reportRef;

      if (isGuest) {
        reportRef = doc(db, "guest_reports", reportId);
      } else {
        reportRef = doc(db, "users", user.uid, "reports", reportId);
      }

      await deleteDoc(reportRef);

      setReports((prevReports) =>
        prevReports.filter((report) => report.id !== reportId)
      );
    } catch (error) {
      console.error("Error deleting report:", error);
    }
  };

  //Pagination
  const indexOfLastReport = currentPage * reportsPerPage;
  const indexOfFirstReport = indexOfLastReport - reportsPerPage;

  const paginatedReports = sortedReports.slice(
    indexOfFirstReport,
    indexOfLastReport
  );

  const totalPages = Math.ceil(sortedReports.length / reportsPerPage);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  return (
    <div className="w-full min-h-screen px-10 py-6">
      <h1 className="text-3xl font-bold mb-6">Saved Reports</h1>
      
      <div className="bg-white p-6 w-full rounded-lg shadow-sm border border-beige-500">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <Link href={"/report"}>
            <button className="flex gap-2 items-center justify-center bg-grey-900 hover:bg-grey-500 px-4 py-2 rounded-lg text-white font-bold text-sm">
              <Plus size={20} />
              <span>New Report</span>
            </button>
          </Link>

          {/* Search and Sort Section */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full md:w-auto">
            {/* Search Bar */}
            <div className="flex items-center bg-white rounded-lg border border-beige-500 px-3 py-2 w-full sm:w-64">
              <input
                type="text"
                placeholder="Search by student name..."
                className="flex-1 outline-none bg-transparent text-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <MagnifyingGlass size={20} className="text-gray-900" />
            </div>
            
            {/* Sort Dropdown */}
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <label
                htmlFor="sortBy"
                className="text-gray-500 font-medium text-sm whitespace-nowrap"
              >
                Sort by
              </label>
              <select
                id="sortBy"
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-gray-900 text-sm w-full sm:w-auto"
              >
                <option value="Latest">Latest</option>
                <option value="Oldest">Oldest</option>
              </select>
            </div>
          </div>
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block">
          <div className="overflow-x-auto bg-white rounded-lg border border-grey-100">
            <table className="w-full text-left table-fixed">
              <thead className="border-b-2 border-gray-100 bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-gray-500 text-xs font-semibold w-1/5">
                    Name
                  </th>
                  <th className="px-4 py-3 text-gray-500 text-xs font-semibold w-1/5">
                    School
                  </th>
                  <th className="px-4 py-3 text-gray-500 text-xs font-semibold w-1/6">
                    Date
                  </th>
                  <th className="px-4 py-3 text-gray-500 text-xs font-semibold w-1/6">
                    Year/Grade
                  </th>
                  <th className="px-4 py-3 text-gray-500 text-xs font-semibold w-1/6">
                    Instrument
                  </th>
                  <th className="px-4 py-3 text-gray-500 text-xs font-semibold w-1/4">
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
                    <td
                      colSpan={6}
                      className="px-4 py-6 text-center text-gray-500"
                    >
                      No reports found.
                    </td>
                  </tr>
                ) : (
                  paginatedReports.map((report) => (
                    <tr key={report.id} className="border-b hover:bg-gray-50">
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
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => downloadPDF(report)}
                            className="flex flex-col items-center text-green-600 hover:text-green-800 p-1"
                            title="Download PDF"
                          >
                            <DownloadSimple size={18} />
                            <span className="text-[8px] text-gray-500">PDF</span>
                          </button>
                          <button
                            onClick={async () => {
                              const docxBlob = await generateDocxBlob(report);
                              saveAs(docxBlob, `${report.studentName}_report.docx`);
                            }}
                            className="flex flex-col items-center text-blue-600 hover:text-blue-800 p-1"
                            title="Download DOCX"
                          >
                            <DownloadSimple size={18} />
                            <span className="text-[8px] text-gray-500">DOCX</span>
                          </button>
                          <button
                            className="flex flex-col items-center text-red-600 hover:text-red-800 p-1"
                            onClick={() => deleteReport(report.id)}
                            title="Delete Report"
                          >
                            <Trash size={18} />
                            <span className="text-[8px] text-grey-500 uppercase">
                              Delete
                            </span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden space-y-4">
          {/* Mobile Header */}
          <div className="flex flex-row items-center justify-between mb-4">
            <h2 className="text-lg font-bold">Reports ({reports.length})</h2>
            <Link href={"/report"}>
              <button className="flex gap-1 items-center justify-center bg-grey-900 hover:bg-grey-500 px-3 py-2 rounded-lg text-white font-bold text-sm">
                <Plus size={20} />
                <span>New</span>
              </button>
            </Link>
          </div>

          {/* Mobile Search & Sort */}
          <div className="flex flex-col gap-3 mb-4">
            <div className="flex items-center shadow-sm rounded-lg border border-beige-500 px-4 py-3 w-full">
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
                htmlFor="sortBy-mobile"
                className="text-gray-500 font-medium text-sm"
              >
                Sort by:
              </label>
              <select
                id="sortBy-mobile"
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value)}
                className="border border-gray-300 rounded-md px-4 py-2 text-gray-900 text-sm bg-white flex-1"
              >
                <option value="Latest">Latest</option>
                <option value="Oldest">Oldest</option>
              </select>
            </div>
          </div>

          {/* Mobile Reports List */}
          <div className="space-y-4 pb-24">
            {loading ? (
              <p className="text-center text-gray-500 py-8">Loading...</p>
            ) : sortedReports.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No reports found.</p>
            ) : (
              paginatedReports.map((report) => (
                <div
                  key={report.id}
                  className="bg-white rounded-lg p-4 border border-grey-300 shadow-sm"
                >
                  {/* Report Header */}
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <p className="font-bold text-gray-900 text-lg">
                        {report.studentName || "N/A"}
                      </p>
                      <p className="text-sm text-grey-500">
                        {report.schoolName || "N/A"}
                      </p>
                    </div>
                    <p className="text-sm text-gray-500 font-semibold text-right">
                      {report.createdAt
                        ? report.createdAt.toDate().toLocaleDateString()
                        : ""}
                    </p>
                  </div>

                  {/* Report Details */}
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div>
                      <p className="text-xs text-grey-500 font-semibold">Year/Grade</p>
                      <p className="text-sm text-grey-900">
                        {report.tutorGroup || "N/A"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-grey-500 font-semibold">Instrument</p>
                      <p className="text-sm text-grey-900">
                        {report.instrument || "N/A"}
                      </p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex justify-between items-center gap-2">
                    <button
                      className="bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-md flex items-center gap-1 font-bold text-sm"
                      onClick={() => deleteReport(report.id)}
                    >
                      <Trash size={16} />
                      <span>Delete</span>
                    </button>
                    <div className="flex gap-2">
                      <button
                        onClick={() => downloadPDF(report)}
                        className="flex items-center gap-1 px-3 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-200 transition"
                      >
                        <DownloadSimple size={16} className="text-gray-700" />
                        <span>PDF</span>
                      </button>
                      <button
                        onClick={async () => {
                          const docxBlob = await generateDocxBlob(report);
                          saveAs(docxBlob, `${report.studentName}_report.docx`);
                        }}
                        className="flex items-center gap-1 px-3 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-200 transition"
                      >
                        <DownloadSimple size={16} className="text-gray-700" />
                        <span>DOCX</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex justify-center items-center mt-6 space-x-4">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className={`px-4 py-2 rounded-lg ${
                currentPage === 1
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-grey-900 text-white hover:bg-grey-500"
              }`}
            >
              Previous
            </button>

            <span className="px-4 py-2 border border-gray-300 rounded">
              {currentPage} of {totalPages}
            </span>

            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className={`px-4 py-2 rounded-lg ${
                currentPage === totalPages
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-grey-900 text-white hover:bg-grey-500"
              }`}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}