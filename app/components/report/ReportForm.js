"use client";
import React, { useEffect, useState } from "react";

// Firebase
import { getApp } from "firebase/app";
import {
  getFirestore,
  collection,
  getDocs,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
} from "firebase/firestore";

import { Check } from "@phosphor-icons/react";
// PDF & file utilities
import JSZip from "jszip";
import { saveAs } from "file-saver";
import {
  Document, // from react-pdf
  Page,
  Text,
  View,
  StyleSheet,
  Image,
  PDFDownloadLink,
  pdf,
} from "@react-pdf/renderer";

// Renamed docx imports to avoid conflict with react-pdf Document
import {
  Document as DocxDocument,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  ImageRun,
  AlignmentType,
  WidthType,
  BorderStyle,
} from "docx";

// Your auth context (adjust path if needed)
import { useAuth } from "../../context/AuthContext";
import MyPdfDocument from "./PdfDocument";
import { generateDocxBlob } from "./WordDocument";

// === PDF Styling (Old Table Style) ===
// const styles = StyleSheet.create({
//   page: {
//     padding: 30,
//     fontSize: 12,
//   },
//   header: {
//     marginBottom: 20,
//   },
//   title: {
//     fontSize: 18,
//     fontWeight: "bold",
//     textAlign: "center",
//     marginBottom: 10,
//   },
//   section: {
//     marginBottom: 10,
//   },
//   table: {
//     display: "flex",
//     width: "100%",
//     border: "1px solid #000",
//     marginTop: 10,
//   },
//   tableRow: {
//     flexDirection: "row",
//     borderBottom: "1px solid #000",
//   },
//   tableCell: {
//     flex: 1,
//     padding: 5,
//     borderRight: "1px solid #000",
//     textAlign: "center",
//   },
//   tableHeaderCell: {
//     fontWeight: "bold",
//   },
//   commentSection: {
//     marginTop: 20,
//   },
//   commentBox: {
//     borderWidth: 1,
//     borderColor: "black",
//     borderStyle: "solid",
//     padding: 10,
//     minHeight: 100,
//     width: "100%",
//   },
//   footer: {
//     marginTop: 30,
//     textAlign: "right",
//     fontWeight: "bold",
//   },
// });

// export function MyPdfDocument({ data, tutorName }) {
//   return (
//     <Document>
//       <Page size="A4" style={styles.page}>
//         {/* === Header === */}
//         <View style={styles.header}>
//           {data.logo && (
//             <Image
//               src={data.logo}
//               style={{ height: 50, width: 50, marginBottom: 10 }}
//               alt="School Logo"
//             />
//           )}
//           <Text style={styles.title}>MUSIC INSTRUMENT TUITION REPORT</Text>
//           <View style={styles.section}>
//             <Text>
//               <Text style={{ fontWeight: "bold" }}>Name:</Text>{" "}
//               {data.studentName}
//             </Text>
//             <Text>
//               <Text style={{ fontWeight: "bold" }}>Class:</Text>{" "}
//               {data.tutorGroup}
//             </Text>
//             <Text>
//               <Text style={{ fontWeight: "bold" }}>Year:</Text> 2023/2024
//             </Text>
//             <Text>
//               <Text style={{ fontWeight: "bold" }}>Instrument:</Text>{" "}
//               {data.instrument}
//             </Text>
//             <Text>
//               <Text style={{ fontWeight: "bold" }}>Term:</Text> 1
//             </Text>
//           </View>
//         </View>
//         {/* === Table of Ratings === */}
//         <View style={styles.table}>
//           {/* === Header Row === */}
//           <View style={[styles.tableRow, { backgroundColor: "#f0f0f0" }]}>
//             {/* Column 1: Category Label */}
//             <Text style={[styles.tableCell, styles.tableHeaderCell]}>
//               Attitudes and Approaches to Learning
//             </Text>
//             {/* Column 2: Exceeding */}
//             <Text style={[styles.tableCell, styles.tableHeaderCell]}>
//               Exceeding
//             </Text>
//             {/* Column 3: Meeting */}
//             <Text style={[styles.tableCell, styles.tableHeaderCell]}>
//               Meeting
//             </Text>
//             {/* Column 4: Approaching */}
//             <Text style={[styles.tableCell, styles.tableHeaderCell]}>
//               Approaching
//             </Text>
//             {/* Column 5: Below */}
//             <Text style={[styles.tableCell, styles.tableHeaderCell]}>
//               Below
//             </Text>
//           </View>

//           {/* === Body Rows === */}
//           {[
//             { key: "punctuality", label: "Punctuality and Attendance" },
//             {
//               key: "careOfInstrument",
//               label: "Care and Maintenance of Instrument",
//             },
//             { key: "practiceFrequency", label: "Frequency of Practice" },
//             { key: "pitchAccuracy", label: "Accuracy" },
//             { key: "rhythm", label: "Sense of Rhythm" },
//             { key: "performance", label: "Performance" },
//             { key: "creativePotential", label: "Creative Potential" },
//           ].map((cat) => {
//             const choice = data[cat.key]; // e.g. "Exceeding", "Meeting", etc.
//             return (
//               <View key={cat.key} style={styles.tableRow}>
//                 {/* Column 1: Category label */}
//                 <Text style={styles.tableCell}>{cat.label}</Text>
//                 {/* Column 2: Exceeding check if user chose "Exceeding" */}
//                 <Text style={styles.tableCell}>
//                   {choice === "Exceeding" ? "X" : ""}
//                 </Text>
//                 {/* Column 3: Meeting */}
//                 <Text style={styles.tableCell}>
//                   {choice === "Meeting" ? "X" : ""}
//                 </Text>
//                 {/* Column 4: Approaching */}
//                 <Text style={styles.tableCell}>
//                   {choice === "Approaching" ? "X" : ""}
//                 </Text>
//                 {/* Column 5: Below */}
//                 <Text style={styles.tableCell}>
//                   {choice === "Below" ? "X" : ""}
//                 </Text>
//               </View>
//             );
//           })}
//         </View>
//         {/* === Tutor's Comments === */}
//         <View style={styles.commentSection}>
//           <Text style={{ fontWeight: "bold" }}>Tutor's Comment:</Text>
//           <View style={styles.commentBox}>
//             <Text>{data.tutorComment}</Text>
//           </View>
//         </View>
//         {/* === Footer === */}
//         <View style={styles.footer}>
//           <Text>Tutor: {tutorName || "N/A"}</Text>
//         </View>
//       </Page>
//     </Document>
//   );
// }

// async function fetchImageAsBase64(url) {
//   const response = await fetch(url);
//   const arrayBuffer = await response.arrayBuffer();
//   // Convert bytes to base64
//   const base64 = btoa(
//     new Uint8Array(arrayBuffer).reduce(
//       (data, byte) => data + String.fromCharCode(byte),
//       ""
//     )
//   );
//   return base64;
// }
// // === DOCX Helper Function ===
// export async function generateDocxBlob(reportData) {
//   // 1. If there's a logo URL, fetch & convert to base64
//   let base64Logo = null;
//   if (reportData.logo) {
//     try {
//       base64Logo = await fetchImageAsBase64(reportData.logo);
//     } catch (err) {
//       console.warn("Failed to fetch logo:", err);
//       base64Logo = null;
//     }
//   }

//   // 2. Build an ImageRun paragraph if we have a base64 logo
//   let logoParagraph = new Paragraph({});
//   if (base64Logo) {
//     logoParagraph = new Paragraph({
//       children: [
//         new ImageRun({
//           data: Buffer.from(base64Logo, "base64"),
//           transformation: {
//             width: 80, // Adjust size as you like
//             height: 80,
//           },
//         }),
//       ],
//       alignment: AlignmentType.LEFT,
//     });
//   }

//   const achievementMapping = [
//     { key: "punctuality", label: "Punctuality and Attendance" },
//     { key: "careOfInstrument", label: "Care and Maintenance of Instrument" },
//     { key: "practiceFrequency", label: "Frequency of Practice" },
//     { key: "pitchAccuracy", label: "Accuracy" },
//     { key: "rhythm", label: "Sense of Rhythm" },
//     { key: "performance", label: "Performance" },
//     { key: "creativePotential", label: "Creative Potential" },
//   ];

//   // 3. Build the table rows for your rating categories

//   const ratingTableRows = [
//     // Header row with 5 columns
//     new TableRow({
//       children: [
//         new TableCell({
//           children: [
//             new Paragraph({
//               alignment: AlignmentType.CENTER,
//               children: [
//                 new TextRun({
//                   text: "Attitudes & Approaches to Learning",
//                   bold: true,
//                 }),
//               ],
//             }),
//           ],
//         }),
//         new TableCell({
//           alignment: AlignmentType.CENTER,
//           children: [new Paragraph("Exceeding")],
//         }),
//         new TableCell({
//           alignment: AlignmentType.CENTER,
//           children: [new Paragraph("Meeting")],
//         }),
//         new TableCell({
//           alignment: AlignmentType.CENTER,
//           children: [new Paragraph("Approaching")],
//         }),
//         new TableCell({
//           alignment: AlignmentType.CENTER,
//           children: [new Paragraph("Below")],
//         }),
//       ],
//     }),
//   ];

//   // Loop over the categories and check which rating user selected
//   achievementMapping.forEach((cat) => {
//     const userChoice = reportData[cat.key]; // e.g. "Exceeding", "Meeting", etc.

//     ratingTableRows.push(
//       new TableRow({
//         children: [
//           // Column 1: Category label
//           new TableCell({
//             children: [new Paragraph(cat.label)],
//           }),
//           // Column 2: Exceeding
//           new TableCell({
//             children: [new Paragraph(userChoice === "Exceeding" ? "✓" : "")],
//           }),
//           // Column 3: Meeting
//           new TableCell({
//             children: [new Paragraph(userChoice === "Meeting" ? "✓" : "")],
//           }),
//           // Column 4: Approaching
//           new TableCell({
//             children: [new Paragraph(userChoice === "Approaching" ? "✓" : "")],
//           }),
//           // Column 5: Below
//           new TableCell({
//             children: [new Paragraph(userChoice === "Below" ? "✓" : "")],
//           }),
//         ],
//       })
//     );
//   });

//   // 4. Construct the doc with your sections, paragraphs, table, etc.
//   const doc = new DocxDocument({
//     sections: [
//       {
//         properties: {},
//         children: [
//           logoParagraph,
//           new Paragraph({
//             children: [
//               new TextRun({
//                 text: "MUSIC INSTRUMENT TUITION REPORT",
//                 bold: true,
//                 size: 28,
//               }),
//             ],
//             alignment: AlignmentType.CENTER,
//           }),
//           new Paragraph({ text: "" }), // Blank line for spacing
//           new Paragraph({
//             children: [
//               new TextRun({ text: "Name: ", bold: true }),
//               new TextRun(reportData.studentName || "N/A"),
//             ],
//           }),
//           new Paragraph({
//             children: [
//               new TextRun({ text: "Class: ", bold: true }),
//               new TextRun(reportData.tutorGroup || "N/A"),
//             ],
//           }),
//           new Paragraph({
//             children: [
//               new TextRun({ text: "Year: ", bold: true }),
//               new TextRun("2023/2024"),
//             ],
//           }),
//           new Paragraph({
//             children: [
//               new TextRun({ text: "Instrument: ", bold: true }),
//               new TextRun(reportData.instrument || "N/A"),
//             ],
//           }),
//           new Paragraph({
//             children: [
//               new TextRun({ text: "Term: ", bold: true }),
//               new TextRun("1"),
//             ],
//           }),
//           new Paragraph({ text: "" }), // Blank line for spacing
//           new Table({
//             width: { size: 100, type: WidthType.PERCENTAGE },
//             rows: ratingTableRows,
//           }),
//           new Paragraph({ text: "" }), // Blank line for spacing
//           new Paragraph({
//             children: [new TextRun({ text: "Tutor's Comment: ", bold: true })],
//           }),

//           new Paragraph({
//             border: {
//               top: {
//                 color: "000000",
//                 space: 100,
//                 style: BorderStyle.SINGLE,
//               },
//               bottom: {
//                 color: "000000",
//                 space: 100,
//                 style: BorderStyle.SINGLE,
//               },
//               left: {
//                 color: "000000",
//                 space: 100,
//                 style: BorderStyle.SINGLE,
//               },
//               right: {
//                 color: "000000",
//                 space: 100,
//                 style: BorderStyle.SINGLE,
//               },
//             },
//             spacing: { before: 100, after: 100 },
//             children: [new TextRun(reportData.tutorComment || "N/A")],
//           }),
//           new Paragraph({ text: "" }), // Blank line for spacing
//           new Paragraph({
//             children: [
//               new TextRun({
//                 text: `Tutor: ${reportData.tutorName || "N/A"}`,
//                 bold: true,
//               }),
//             ],
//             alignment: AlignmentType.RIGHT,
//           }),
//         ],
//       },
//     ],
//   });

//   // 5. Convert the doc to a Blob
//   const docxBlob = await Packer.toBlob(doc);
//   return docxBlob;
// }

function FormProgress({ currentStep, steps }) {
  return (
    <div className="">
      <div className="flex justify-between items-center mb-4">
        {steps.map((step, index) => (
          <React.Fragment key={step}>
            <div className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  index < currentStep
                    ? "bg-green text-white"
                    : index === currentStep
                    ? "bg-lightgreen text-grey-900"
                    : "bg-grey-100 text-grey-900"
                }`}
              >
                {index + 1}
              </div>
              <span className="text-sm mt-2 text-gray-600">{step}</span>
            </div>
            {index < steps.length - 1 && (
              <div
                className={`flex-1 h-1 mx-4 ${
                  index < currentStep ? "bg-green-500" : "bg-gray-200"
                }`}
              />
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

// === Main Multi-Step ReportForm ===
export default function ReportForm({ preferredName }) {
  const { user } = useAuth();
  const db = getFirestore(getApp());

  // Steps
  const steps = ["Select School", "Student Info", "Assessment", "Download"];
  const [currentStep, setCurrentStep] = useState(0);

  // Schools
  const [schools, setSchools] = useState([]);
  const [selectSchool, setSelectSchool] = useState(null);

  // Form data
  const initialFormData = {
    studentName: "",
    tutorGroup: "",
    instrument: "",
    totalSessions: "",
    attendedSessions: "",
    punctuality: "",
    careOfInstrument: "",
    practiceFrequency: "",
    pitchAccuracy: "",
    rhythm: "",
    performance: "",
    creativePotential: "",
    tutorComment: "",
  };
  const [formData, setFormData] = useState(initialFormData);

  // For PDF preview & multiple reports
  const [preview, setPreview] = useState(null);
  const [bulkReports, setBulkReports] = useState([]);

  // Extra state for errors, loading, etc.
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  //Fetch tutorGroups
  const [tutorGroups, setTutorGroups] = useState([]);

  useEffect(() => {
    const fetchTutorGroups = async () => {
      try {
        const yearGroupsCollection = collection(db, "tutorGroups");
        const snapshot = await getDocs(yearGroupsCollection);
        const groups = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        console.log("Unsorted", groups);
        // groups.sort((a, b) => a.label.localeCompare(b.label));
        groups.sort((a, b) => {
          // If label is "Year 1", "Year 2", "Year 10", etc.
          // Extract the number by splitting on space or using a regex
          const numA = parseInt(a.label.replace(/\D/g, ""), 10);
          const numB = parseInt(b.label.replace(/\D/g, ""), 10);

          // If either is NaN (like "Early Years"), decide how you want to handle it
          // e.g. put "Early Years" first or last
          if (isNaN(numA) && isNaN(numB)) {
            // fallback to string compare if both lack numbers
            return a.label.localeCompare(b.label);
          } else if (isNaN(numA)) {
            // e.g. move "Early Years" to the front
            return -1;
          } else if (isNaN(numB)) {
            return 1;
          }

          return numA - numB;
        });

        console.log("Sorted", groups);
        setTutorGroups(groups);
      } catch (err) {
        console.error("Failed to fetch tutor groups", err);
      }
    };
    fetchTutorGroups();
  }, [db]);

  useEffect(() => {
    const fetchSchools = async () => {
      setLoading(true);
      try {
        const schoolsCollection = collection(db, "schools");
        const schoolsSnapshot = await getDocs(schoolsCollection);
        const schoolsList = schoolsSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setSchools(schoolsList);
      } catch (err) {
        console.error("Failed to fetch schools", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSchools();
  }, [db]);

  // Common input change handler
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Quick form validation
  const validateForm = () => {
    // We'll make tutorComment optional.
    // If you want *all* fields required, remove the "tutorComment" filter.
    const requiredKeys = Object.keys(formData).filter(
      (key) => key !== "tutorComment"
    );
    for (let key of requiredKeys) {
      if (!formData[key]) return false;
    }
    return true;
  };

  // Move steps
  const nextStep = () => setCurrentStep((prev) => prev + 1);
  const prevStep = () => setCurrentStep((prev) => Math.max(0, prev - 1));

  // Final step: Generate preview & store in bulk
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      setError("Please fill in all required fields.");
      return;
    }

    if (!selectSchool) {
      setError("Please select a school.");
      return;
    }

    const school = schools.find((s) => s.id === selectSchool);
    if (!school) {
      setError("School not found.");
      return;
    }

    // Merge data
    const reportData = {
      ...formData,
      logo: school.logo || null,
      schoolName: school.name || "N/A",
      tutorName: preferredName || user?.displayName || "N/A",
    };

    if (user?.uid) {
      try {
        await addDoc(collection(db, "users", user.uid, "reports"), {
          ...reportData,
          createdAt: serverTimestamp(),
        });
        console.log("Report added to Firestore");
      } catch (err) {
        console.error("Error adding report to Firestore:", err);
      }
    }

    // Prepare for preview
    setPreview(reportData);
    setBulkReports((prev) => [...prev, reportData]);

    // Reset form if you'd like
    setFormData(initialFormData);
    setError("");

    // Move to final step (Download)
    setCurrentStep(3);
  };

  //Bulk download (all generated DOCX reports)
  const handleBulkDocxDownload = async () => {
    if (bulkReports.length === 0) return;

    setLoading(true);
    try {
      const zip = new JSZip();
      for (const report of bulkReports) {
        const docxBlob = await generateDocxBlob(report);
        zip.file(`${report.studentName}_report.docx`, docxBlob);
      }
      const zipBlob = await zip.generateAsync({ type: "blob" });
      saveAs(zipBlob, "reports.zip");
    } catch (err) {
      console.error("Error in bulk DOCX download:", err);
    } finally {
      setLoading(false);
    }
  };

  // Bulk download (all generated PDF reports)
  const handleBulkDownload = async () => {
    if (bulkReports.length === 0) return;
    setLoading(true);

    try {
      const zip = new JSZip();
      for (const report of bulkReports) {
        const pdfBlob = await pdf(
          <MyPdfDocument data={report} tutorName={report.tutorName} />
        ).toBlob();

        zip.file(`${report.studentName}_report.pdf`, pdfBlob);
      }
      const zipBlob = await zip.generateAsync({ type: "blob" });
      saveAs(zipBlob, "reports.zip");
    } catch (err) {
      console.error("Error in bulk download:", err);
    } finally {
      setLoading(false);
    }
  };

  // Achievement areas
  const achievementAreas = [
    "punctuality",
    "careOfInstrument",
    "practiceFrequency",
    "pitchAccuracy",
    "rhythm",
    "performance",
    "creativePotential",
  ];

  return (
    <div className="bg-white p-8 rounded-lg shadow-lg xl: w-[750px] lg: w-[700px] mx-auto my-10">
      <h1 className="font-bold sm:text-xl text-center mb-8 text-4xl text-nowrap">
        Create Student Report
      </h1>

      {/* Step Progress (optional UI) */}
      <FormProgress
        currentStep={currentStep}
        steps={steps}
        className="text-nowrap"
      />

      {/* Error message */}
      {error && <div className="text-red mb-2 font-bold">{error}</div>}

      {loading && (
        <div className="text-center">
          <p className="animate-pulse text-gray-600">Loading...</p>
        </div>
      )}
      {!loading && (
        <div className="space-y-6">
          {currentStep === 0 && (
            /* === STEP 0: SELECT SCHOOL === */
            <div>
              <h3 className="text-grey-500 font-bold mb-2 text-2xl">
                Select School:
              </h3>
              <select
                onChange={(e) => setSelectSchool(e.target.value)}
                className="py-3 px-5 border border-grey-900 rounded-lg bg-white mb-2 w-full"
              >
                <option value="" className="text-base text-grey-500 mb-2">
                  Choose a School
                </option>
                {schools.map((school) => (
                  <option
                    key={school.id}
                    value={school.id}
                    className="text-grey-500"
                  >
                    {school.name}
                  </option>
                ))}
              </select>
              <button
                disabled={!selectSchool}
                onClick={nextStep}
                className={`p-4 rounded-lg text-white font-semibold mt-4
                ${
                  selectSchool
                    ? "bg-grey-900 w-[100px] p-4 hover:bg-grey-500"
                    : "bg-grey-900"
                }
              `}
              >
                Next
              </button>
            </div>
          )}

          {currentStep === 1 && (
            /* === STEP 1: STUDENT INFO === */
            <form
              onSubmit={(e) => {
                e.preventDefault();
                nextStep();
              }}
              className="space-y-4"
            >
              <h2 className="font-bold text-xl">Student Information</h2>
              <div className="mb-4">
                <label className="block mb-1 text-grey-500 font-bold">
                  Student Name
                </label>
                <input
                  name="studentName"
                  value={formData.studentName}
                  onChange={handleChange}
                  placeholder="Student Name"
                  className="w-full border border-beige-500 rounded-lg px-5 py-3 mb-4 hover:border-grey-900"
                />
              </div>

              <div>
                <label className="block mb-1 text-grey-500 font-bold">
                  Tutor Group
                </label>
                <select
                  name="tutorGroup"
                  value={formData.tutorGroup}
                  onChange={handleChange}
                  className="w-full border border-beige-500 rounded-lg px-5 py-3 mb-4 hover:border-grey-900 text-grey-900"
                >
                  <option value="" className="text-grey-500">
                    Select Tutor Group
                  </option>
                  {tutorGroups.map((group) => (
                    <option key={group.id} value={group.label}>
                      {group.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block mb-1 text-grey-500 font-bold">
                  Instrument
                </label>
                <input
                  name="instrument"
                  value={formData.instrument}
                  onChange={handleChange}
                  placeholder="Instrument"
                  className="w-full border border-beige-500 rounded-lg px-5 py-3 mb-4 hover:border-grey-900"
                />
              </div>

              <div>
                <label className="block mb-1 text-grey-500 font-bold">
                  Total Sessions
                </label>
                <input
                  name="totalSessions"
                  value={formData.totalSessions}
                  onChange={handleChange}
                  type="number"
                  placeholder="Total Sessions"
                  className="w-full border border-beige-500 rounded-lg px-5 py-3 mb-4 hover:border-grey-900"
                />
              </div>

              <div>
                <label className="block mb-1 text-grey-500 font-bold">
                  Attended Sessions
                </label>
                <input
                  name="attendedSessions"
                  value={formData.attendedSessions}
                  onChange={handleChange}
                  type="number"
                  placeholder="Attended Sessions"
                  className="w-full border border-beige-500 rounded-lg px-5 py-3 mb-4 hover:border-grey-900"
                />
              </div>

              {/* Buttons */}
              <div className="flex justify-between mt-4">
                <button
                  type="button"
                  onClick={prevStep}
                  className="p-4 bg-grey-900 text-white font-bold rounded-lg hover:bg-grey-500 w-[100px]"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="p-4 bg-grey-900 text-white font-bold rounded-lg hover:bg-grey-500 w-[100px]"
                >
                  Next
                </button>
              </div>
            </form>
          )}
          {currentStep === 2 && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="font-bold text-xl">Areas of Achievement</h2>

              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b">
                    <th className="p-2 border-r w-2/5 text-left text-nowrap text-sm">
                      Attitudes &amp; Approaches to Learning
                    </th>
                    <th className="p-2 border-r text-center text-sm">
                      Exceeding
                    </th>
                    <th className="p-2 border-r text-center text-sm">
                      Meeting
                    </th>
                    <th className="p-2 border-r text-center text-sm">
                      Approaching
                    </th>
                    <th className="p-2 text-center text-sm">Below</th>
                  </tr>
                </thead>
                <tbody>
                  {achievementAreas.map((area) => (
                    <tr key={area}>
                      {/* Category label */}
                      <td className="p-2 border-b border-r text-sm text-grey-500">
                        {area === "punctuality" &&
                          "Punctuality and attendance of lessons"}
                        {area === "careOfInstrument" &&
                          "Care and maintenance of instrument"}
                        {area === "practiceFrequency" &&
                          "Frequency of Practice"}
                        {area === "pitchAccuracy" && "Pitch Accuracy"}
                        {area === "rhythm" && "Sense of Rhythm"}
                        {area === "performance" && "Performance"}
                        {area === "creativePotential" && "Creative Potential"}
                      </td>

                      {/* Exceeding */}
                      <td className="p-2 border-b border-r text-center">
                        <div className="inline-block relative">
                          <input
                            id={`${area}-exceeding`}
                            type="radio"
                            name={area}
                            value="Exceeding"
                            checked={formData[area] === "Exceeding"}
                            onChange={() =>
                              setFormData((prev) => ({
                                ...prev,
                                [area]: "Exceeding",
                              }))
                            }
                            className="sr-only " // hide the native radio
                          />
                          <label
                            htmlFor={`${area}-exceeding`}
                            className={`flex items-center justify-center w-6 h-6 
                    border border-beige-500 hover:border-grey-900 rounded-md cursor-pointer 
                    ${
                      formData[area] === "Exceeding"
                        ? "bg-blue-600 border-blue-600"
                        : ""
                    }
                  `}
                          >
                            {/* Show the check icon only if selected */}
                            {formData[area] === "Exceeding" && (
                              <Check
                                size={16}
                                className="text-black font-bold"
                              />
                            )}
                          </label>
                        </div>
                      </td>

                      {/* Meeting */}
                      <td className="p-2 border-b border-r text-center">
                        <div className="inline-block relative">
                          <input
                            id={`${area}-meeting`}
                            type="radio"
                            name={area}
                            value="Meeting"
                            checked={formData[area] === "Meeting"}
                            onChange={() =>
                              setFormData((prev) => ({
                                ...prev,
                                [area]: "Meeting",
                              }))
                            }
                            className="sr-only"
                          />
                          <label
                            htmlFor={`${area}-meeting`}
                            className={`flex items-center justify-center w-6 h-6 
                     border border-beige-500 hover:border-grey-900 rounded-md cursor-pointer 
                    ${
                      formData[area] === "Meeting"
                        ? "bg-blue-600 border-blue-600"
                        : ""
                    }
                  `}
                          >
                            {formData[area] === "Meeting" && (
                              <Check
                                size={16}
                                className="text-grey-900 font-bold"
                              />
                            )}
                          </label>
                        </div>
                      </td>

                      {/* Approaching */}
                      <td className="p-2 border-b border-r text-center">
                        <div className="inline-block relative">
                          <input
                            id={`${area}-approaching`}
                            type="radio"
                            name={area}
                            value="Approaching"
                            checked={formData[area] === "Approaching"}
                            onChange={() =>
                              setFormData((prev) => ({
                                ...prev,
                                [area]: "Approaching",
                              }))
                            }
                            className="sr-only"
                          />
                          <label
                            htmlFor={`${area}-approaching`}
                            className={`flex items-center justify-center w-6 h-6 
                    border border-beige-500 hover:border-grey-900 rounded-md cursor-pointer 
                    ${
                      formData[area] === "Approaching"
                        ? "bg-blue-600 border-blue-600"
                        : ""
                    }
                  `}
                          >
                            {formData[area] === "Approaching" && (
                              <Check
                                size={16}
                                className="text-grey-900 font-bold"
                              />
                            )}
                          </label>
                        </div>
                      </td>

                      {/* Below */}
                      <td className="p-2 border-b text-center">
                        <div className="inline-block relative">
                          <input
                            id={`${area}-below`}
                            type="radio"
                            name={area}
                            value="Below"
                            checked={formData[area] === "Below"}
                            onChange={() =>
                              setFormData((prev) => ({
                                ...prev,
                                [area]: "Below",
                              }))
                            }
                            className="sr-only"
                          />
                          <label
                            htmlFor={`${area}-below`}
                            className={`flex items-center justify-center w-6 h-6 
                    border border-beige-500 hover:border-grey-900 rounded-md cursor-pointer 
                    ${
                      formData[area] === "Below"
                        ? "bg-blue-600 border-blue-600"
                        : ""
                    }
                  `}
                          >
                            {formData[area] === "Below" && (
                              <Check
                                size={16}
                                className="text-grey-900 font-bold"
                              />
                            )}
                          </label>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Tutor Comments */}
              <div className="mt-4">
                <h2 className="font-bold text-2xl mb-2">Tutor's Comment</h2>
                <textarea
                  name="tutorComment"
                  value={formData.tutorComment}
                  onChange={handleChange}
                  placeholder="Tutor's Comment"
                  className="w-full p-2 border border-beige-500 hover:border-grey-900 rounded-lg h-32"
                />
              </div>

              {/* Buttons */}
              <div className="flex justify-between mt-4">
                <button
                  type="button"
                  onClick={prevStep}
                  className="w-[100px] p-4 bg-grey-900 text-white font-bold rounded-lg hover:bg-gray-500"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-grey-900 text-white rounded-lg font-bold hover:bg-grey-500"
                >
                  Generate Report
                </button>
              </div>
            </form>
          )}
          {currentStep === 3 && preview && (
            /* === STEP 3: DOWNLOAD === */
            <div className="">
              <div className="text-center">
                <h2 className="font-bold text-xl mb-4">Preview & Download</h2>
              </div>
              <div className="mb-4">
                <button
                  onClick={() => {
                    // Go back to Step 0 if you want to create another report
                    setCurrentStep(0);
                    setPreview(null);
                    // setBulkReports([]); // If you want to clear all
                  }}
                  className="mt-4 px-4 py-2 bg-grey-900 rounded-lg hover:bg-grey-500 font-bold mb-6 w-full text-white"
                >
                  Create Another Report
                </button>
              </div>
              <div className="flex flex-col gap-4 justify-center">
                {/* Single PDF Download */}
                <PDFDownloadLink
                  document={
                    <MyPdfDocument
                      data={preview}
                      tutorName={preview.tutorName}
                    />
                  }
                  fileName={`${preview.studentName}_report.pdf`}
                  className="px-4 py-2 bg-red text-white rounded-lg hover:bg-grey-500 text-center font-bold"
                >
                  {({ loading }) =>
                    loading ? "Loading PDF..." : "Download Report as PDF"
                  }
                </PDFDownloadLink>
                <button
                  onClick={handleBulkDownload}
                  disabled={bulkReports.length === 0 || loading}
                  className={`px-4 py-2 rounded text-white font-semibold 
                    ${
                      bulkReports.length === 0
                        ? "bg-red"
                        : "bg-red hover:bg-grey-500"
                    }
                  `}
                >
                  {loading ? "Downloading..." : "Download All Reports As PDFs"}
                </button>

                {/* DOCX Download */}
                <button
                  onClick={async () => {
                    try {
                      const docxBlob = await generateDocxBlob(preview);
                      saveAs(docxBlob, `${preview.studentName}_report.docx`);
                    } catch (err) {
                      console.error("Error generating DOCX:", err);
                    }
                  }}
                  className="px-4 py-2 bg-blue text-white rounded hover:bg-grey-500 text-center font-bold"
                >
                  Download Report as DOCX
                </button>

                {/* Bulk DOCX Download */}
                <button
                  onClick={handleBulkDocxDownload}
                  disabled={bulkReports.length === 0 || loading}
                  className={`px-4 py-2 rounded text-white font-semibold 
                  ${
                    bulkReports.length === 0
                      ? "bg-grey-900"
                      : "bg-blue hover:bg-grey-500"
                  }
                `}
                >
                  {loading ? "Downloading..." : "Download All Reports As DOCXs"}
                </button>
                {/* Bulk PDF Download */}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
