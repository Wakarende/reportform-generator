// "use client";
// import React, { useEffect, useState } from "react";
// import { getApp } from "firebase/app";
// import { getFirestore, collection, getDocs } from "firebase/firestore";
// import JSZip from "jszip";
// import { saveAs } from "file-saver";
// import { useAuth } from "../../context/AuthContext";
// import {
//   Document,
//   Page,
//   Text,
//   View,
//   StyleSheet,
//   Image,
//   PDFDownloadLink,
//   pdf,
// } from "@react-pdf/renderer";
// import { Divider } from "@nextui-org/divider";

// const isClient = typeof window !== "undefined";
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
//   footer: {
//     marginTop: 30,
//     textAlign: "right",
//     fontWeight: "bold",
//   },
// });

// const MyDocument = ({ data, tutorName }) => (
//   <Document>
//     <Page size="A4" style={styles.page}>
//       <View style={styles.header}>
//         {data.logo && (
//           <Image
//             src={data.logo}
//             style={{ height: 50, width: 50, marginBottom: 10 }}
//             alt="School Logo"
//           />
//         )}
//         <Text style={styles.title}>MUSIC INSTRUMENT TUITION REPORT</Text>
//         <View style={styles.section}>
//           <Text>
//             <Text style={{ fontWeight: "bold" }}>Name:</Text> {data.studentName}
//           </Text>
//           <Text>
//             <Text style={{ fontWeight: "bold" }}>Class:</Text> {data.tutorGroup}
//           </Text>
//           <Text>
//             <Text style={{ fontWeight: "bold" }}>Year:</Text> 2023/2024
//           </Text>
//           <Text>
//             <Text style={{ fontWeight: "bold" }}>Instrument:</Text>{" "}
//             {data.instrument}
//           </Text>
//           <Text>
//             <Text style={{ fontWeight: "bold" }}>Term:</Text> 1
//           </Text>
//         </View>
//       </View>
//       <View style={styles.table}>
//         <View style={[styles.tableRow, { backgroundColor: "#f0f0f0" }]}>
//           <Text style={[styles.tableCell, styles.tableHeaderCell]}>
//             Attitudes and Approaches to Learning
//           </Text>
//           <Text style={[styles.tableCell, styles.tableHeaderCell]}>Rating</Text>
//         </View>
//         <View style={styles.tableRow}>
//           <Text style={styles.tableCell} className="text-[#6b7280] ">
//             Punctuality and Attendance
//           </Text>
//           <Text style={styles.tableCell}>{data.punctuality}</Text>
//         </View>
//         <View style={styles.tableRow}>
//           <Text style={styles.tableCell}>
//             Care and Maintenance of Instrument
//           </Text>
//           <Text style={styles.tableCell}>{data.careOfInstrument}</Text>
//         </View>
//         <View style={styles.tableRow}>
//           <Text style={styles.tableCell}>Frequency of Practice</Text>
//           <Text style={styles.tableCell}>{data.practiceFrequency}</Text>
//         </View>
//         <View style={styles.tableRow}>
//           <Text style={styles.tableCell}>Accuracy</Text>
//           <Text style={styles.tableCell}>{data.pitchAccuracy}</Text>
//         </View>
//         <View style={styles.tableRow}>
//           <Text style={styles.tableCell}>Sense of Rhythm</Text>
//           <Text style={styles.tableCell}>{data.rhythm}</Text>
//         </View>
//         <View style={styles.tableRow}>
//           <Text style={styles.tableCell}>Performance</Text>
//           <Text style={styles.tableCell}>{data.performance}</Text>
//         </View>
//         <View style={styles.tableRow}>
//           <Text style={styles.tableCell}>Creative Potential</Text>
//           <Text style={styles.tableCell}>{data.creativePotential}</Text>
//         </View>
//       </View>
//       <View style={styles.commentSection}>
//         <Text style={{ fontWeight: "bold" }}>Tutor's Comment:</Text>
//         <Text>{data.tutorComment}</Text>
//       </View>
//       <View style={styles.footer}>
//         <Text>Tutor: {tutorName || "N/A"}</Text>
//       </View>
//     </Page>
//   </Document>
// );

// export default function ReportForm() {
//   const { user } = useAuth();
//   const db = getFirestore(getApp());
//   const [schools, setSchools] = useState([]);
//   const [selectSchool, setSelectSchool] = useState(null);
//   const initialFormData = {
//     studentName: "",
//     tutorGroup: "",
//     instrument: "",
//     totalSessions: "",
//     attendedSessions: "",
//     punctuality: "",
//     careOfInstrument: "",
//     practiceFrequency: "",
//     pitchAccuracy: "",
//     rhythm: "",
//     performance: "",
//     creativePotential: "",
//     tutorComment: "",
//   };
//   const [formData, setFormData] = useState(initialFormData);
//   const [preview, setPreview] = useState(null);
//   const [bulkReports, setBulkReports] = useState([]);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     const fetchSchools = async () => {
//       const schoolsCollection = collection(db, "schools");
//       const schoolsSnapshot = await getDocs(schoolsCollection);
//       const schoolsList = schoolsSnapshot.docs.map((doc) => ({
//         id: doc.id,
//         ...doc.data(),
//       }));
//       setSchools(schoolsList);
//     };

//     console.log("fetching schools", fetchSchools());
//     fetchSchools();
//   }, [db]);

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData((prevData) => ({ ...prevData, [name]: value }));
//   };

//   const validateForm = () => {
//     return Object.values(formData).every((value) => value !== "");
//   };
//   const handleSubmit = (e) => {
//     e.preventDefault();

//     if (!validateForm()) {
//       setError("Please fill in all fields");
//       return;
//     }
//     const school = schools.find((s) => s.id === selectSchool);
//     if (!school) {
//       alert("Please select a school!");
//       return;
//     }

//     const reportData = {
//       ...formData,
//       logo: school.logo || null,
//       schoolName: school.name || "N/A",
//       tutorName: user?.displayName || "N/A",
//     };
//     setPreview(reportData);
//     setBulkReports((prevReports) => [...prevReports, reportData]);
//     setFormData(initialFormData); //reset form data
//   };

//   const handleBulkDownload = async () => {
//     const zip = new JSZip();
//     for (const report of bulkReports) {
//       const pdfBlob = await pdf(
//         <MyDocument data={report} tutorName={user?.displayName || "N/A"} />
//       ).toBlob();
//       zip.file(`${report.studentName}_report.pdf`, pdfBlob);
//     }
//     const zipBlob = await zip.generateAsync({ type: "blob" });
//     saveAs(zipBlob, "reports.zip");
//   };

//   const achievementAreas = [
//     "punctuality",
//     "careOfInstrument",
//     "practiceFrequency",
//     "pitchAccuracy",
//     "rhythm",
//     "performance",
//     "creativePotential",
//   ];
//   return (
//     <div className="max-w-2xl mx-auto p-4">
//       {!selectSchool ? (
//         <div>
//           <h3 className="text-[#6b7280] font-bold">Select School:</h3>
//           <select
//             onChange={(e) => setSelectSchool(e.target.value)}
//             className="p-2 border rounded bg-white mb-2"
//           >
//             <option value="" className="text-xl">
//               Choose a School
//             </option>
//             {schools.map((school) => (
//               <option key={school.id} value={school.id}>
//                 {school.name}
//               </option>
//             ))}
//           </select>
//         </div>
//       ) : (
//         <form onSubmit={handleSubmit}>
//           <div className="flex gap-10 justify-start">
//             <div>
//               <h3>
//                 School: {schools.find((s) => s.id === selectSchool)?.name}
//               </h3>
//               <input
//                 name="studentName"
//                 value={formData.studentName}
//                 onChange={handleChange}
//                 placeholder="Student Name"
//                 className="w-full p-2 border rounded mb-2"
//               />
//               <input
//                 name="tutorGroup"
//                 value={formData.tutorGroup}
//                 onChange={handleChange}
//                 placeholder="Tutor Group"
//                 className="w-full p-2 border rounded mb-2"
//               />
//               <input
//                 name="instrument"
//                 value={formData.instrument}
//                 onChange={handleChange}
//                 placeholder="Instrument"
//                 className="w-full p-2 border rounded mb-2"
//               />
//               <input
//                 name="totalSessions"
//                 value={formData.totalSessions}
//                 onChange={handleChange}
//                 type="number"
//                 placeholder="Total Sessions"
//                 className="w-full p-2 border rounded mb-2"
//               />
//               <input
//                 name="attendedSessions"
//                 value={formData.attendedSessions}
//                 onChange={handleChange}
//                 type="number"
//                 placeholder="Attended Sessions"
//                 className="w-full p-2 border rounded mb-2"
//               />
//               <div className="mt-2">
//                 <h3 className="font-bold text-xl">Areas of Achievement</h3>
//                 {achievementAreas.map((area) => (
//                   <div key={area} className="mt-2">
//                     <label className="block">
//                       {area
//                         .replace(/([A-Z])/g, " $1")
//                         .replace(/^./, (str) => str.toUpperCase())}
//                     </label>
//                     <select
//                       name={area}
//                       value={formData[area]}
//                       onChange={handleChange}
//                       className="w-full p-2 border rounded "
//                     >
//                       <option value="">Select...</option>
//                       <option value="Exceeding">Exceeding Expectation</option>
//                       <option value="Meeting">Meeting Expectation</option>
//                       <option value="Approaching">
//                         Approaching Expectation
//                       </option>
//                       <option value="Below">Below Expectation</option>
//                     </select>
//                   </div>
//                 ))}
//               </div>
//             </div>
//             <div className="w-full">
//               <textarea
//                 name="tutorComment"
//                 value={formData.tutorComment}
//                 onChange={handleChange}
//                 placeholder="Tutor's Comment"
//                 className="w-full p-2 border rounded h-32"
//               />
//               <button
//                 type="submit"
//                 className="w-full p-2 bg-[#2E6E59] text-white rounded hover:underline font-bold"
//               >
//                 Generate Report
//               </button>
//             </div>
//           </div>
//         </form>
//       )}
//       <Divider className="my-4 text-black font-bold" />
//       {isClient && preview && (
//         <div className="mt-4">
//           <PDFDownloadLink
//             document={
//               <MyDocument data={preview} tutorName={user?.displayName} />
//             }
//             fileName={`${preview.studentName}_report.pdf`}
//             className="text-white  bg-[#2E6E59]  hover:underline rounded p-2 mr-4 font-bold hover:underline"
//           >
//             {({ loading }) =>
//               loading ? "Loading..." : "Download Single Report"
//             }
//           </PDFDownloadLink>
//           <button
//             onClick={handleBulkDownload}
//             className=" bg-[#2E6E59]  text-white rounded p-2 hover:underline font-bold"
//           >
//             Download All Generated Reports
//           </button>
//         </div>
//       )}
//     </div>
//   );
// }
"use client";
import React, { useEffect, useState } from "react";

// Firebase
import { getApp } from "firebase/app";
import { getFirestore, collection, getDocs } from "firebase/firestore";

// PDF & file utilities
import JSZip from "jszip";
import { saveAs } from "file-saver";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
  PDFDownloadLink,
  pdf,
} from "@react-pdf/renderer";

// Your auth context (adjust path if needed)
import { useAuth } from "../../context/AuthContext";

// === PDF Styling (Old Table Style) ===
const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontSize: 12,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 10,
  },
  section: {
    marginBottom: 10,
  },
  table: {
    display: "flex",
    width: "100%",
    border: "1px solid #000",
    marginTop: 10,
  },
  tableRow: {
    flexDirection: "row",
    borderBottom: "1px solid #000",
  },
  tableCell: {
    flex: 1,
    padding: 5,
    borderRight: "1px solid #000",
    textAlign: "center",
  },
  tableHeaderCell: {
    fontWeight: "bold",
  },
  commentSection: {
    marginTop: 20,
  },
  footer: {
    marginTop: 30,
    textAlign: "right",
    fontWeight: "bold",
  },
});

// === PDF Document Component ===
function MyDocument({ data, tutorName }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* === Header === */}
        <View style={styles.header}>
          {data.logo && (
            <Image
              src={data.logo}
              style={{ height: 50, width: 50, marginBottom: 10 }}
              alt="School Logo"
            />
          )}
          <Text style={styles.title}>MUSIC INSTRUMENT TUITION REPORT</Text>
          <View style={styles.section}>
            <Text>
              <Text style={{ fontWeight: "bold" }}>Name:</Text>{" "}
              {data.studentName}
            </Text>
            <Text>
              <Text style={{ fontWeight: "bold" }}>Class:</Text>{" "}
              {data.tutorGroup}
            </Text>
            <Text>
              <Text style={{ fontWeight: "bold" }}>Year:</Text> 2023/2024
            </Text>
            <Text>
              <Text style={{ fontWeight: "bold" }}>Instrument:</Text>{" "}
              {data.instrument}
            </Text>
            <Text>
              <Text style={{ fontWeight: "bold" }}>Term:</Text> 1
            </Text>
          </View>
        </View>

        {/* === Table of Ratings === */}
        <View style={styles.table}>
          <View style={[styles.tableRow, { backgroundColor: "#f0f0f0" }]}>
            <Text style={[styles.tableCell, styles.tableHeaderCell]}>
              Attitudes and Approaches to Learning
            </Text>
            <Text style={[styles.tableCell, styles.tableHeaderCell]}>
              Rating
            </Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={styles.tableCell}>Punctuality and Attendance</Text>
            <Text style={styles.tableCell}>{data.punctuality}</Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={styles.tableCell}>
              Care and Maintenance of Instrument
            </Text>
            <Text style={styles.tableCell}>{data.careOfInstrument}</Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={styles.tableCell}>Frequency of Practice</Text>
            <Text style={styles.tableCell}>{data.practiceFrequency}</Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={styles.tableCell}>Accuracy</Text>
            <Text style={styles.tableCell}>{data.pitchAccuracy}</Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={styles.tableCell}>Sense of Rhythm</Text>
            <Text style={styles.tableCell}>{data.rhythm}</Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={styles.tableCell}>Performance</Text>
            <Text style={styles.tableCell}>{data.performance}</Text>
          </View>
          <View style={styles.tableRow}>
            <Text style={styles.tableCell}>Creative Potential</Text>
            <Text style={styles.tableCell}>{data.creativePotential}</Text>
          </View>
        </View>

        {/* === Tutor's Comments === */}
        <View style={styles.commentSection}>
          <Text style={{ fontWeight: "bold" }}>Tutor's Comment:</Text>
          <Text>{data.tutorComment}</Text>
        </View>

        {/* === Footer === */}
        <View style={styles.footer}>
          <Text>Tutor: {tutorName || "N/A"}</Text>
        </View>
      </Page>
    </Document>
  );
}

// === Simple Step Progress (optional) ===
function FormProgress({ currentStep, steps }) {
  return (
    <div className="w-full py-4">
      <div className="flex justify-between items-center mb-4">
        {steps.map((step, index) => (
          <React.Fragment key={step}>
            <div className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  index < currentStep
                    ? "bg-green-500 text-white"
                    : index === currentStep
                    ? "bg-green-200 text-green-700"
                    : "bg-gray-200 text-gray-500"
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
export default function ReportForm() {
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

  // Fetch schools on mount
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
    // If you want *all* fields required, remove the "tutorComment" check.
    const requiredKeys = Object.keys(formData).filter(
      (key) => key !== "tutorComment"
    );
    for (let key of requiredKeys) {
      if (!formData[key]) return false;
    }
    return true;
  };

  // Move to next step
  const nextStep = () => setCurrentStep((prev) => prev + 1);
  // Move to previous step
  const prevStep = () => setCurrentStep((prev) => Math.max(0, prev - 1));

  // Final step: Generate preview & store in bulk
  const handleSubmit = (e) => {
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
      tutorName: user?.displayName || "N/A",
    };

    // Prepare for preview
    setPreview(reportData);
    setBulkReports((prev) => [...prev, reportData]);

    // Reset form if you'd like
    setFormData(initialFormData);
    setError("");

    // Move to final step (Preview)
    setCurrentStep(3);
  };

  // Bulk download (all generated reports)
  const handleBulkDownload = async () => {
    if (bulkReports.length === 0) return;

    setLoading(true);
    try {
      const zip = new JSZip();
      for (const report of bulkReports) {
        const pdfBlob = await pdf(
          <MyDocument data={report} tutorName={user?.displayName} />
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

  // Achievement areas for the "Assessment" step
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
    <div>
      <h1 className="font-bold text-xl text-center">Create Student Report</h1>
      <div className="p-4 space-y-6">
        {/* Step Progress (optional UI) */}
        <FormProgress currentStep={currentStep} steps={steps} />

        {/* Error message */}
        {error && (
          <div className="text-red-500 mb-2 font-semibold">{error}</div>
        )}

        {loading && (
          <div className="text-center">
            <p className="animate-pulse text-gray-600">Loading...</p>
          </div>
        )}

        {!loading && (
          <>
            {currentStep === 0 && (
              /* === STEP 0: SELECT SCHOOL === */
              <div>
                <h3 className="text-gray-700 font-bold mb-2">Select School:</h3>
                <select
                  onChange={(e) => setSelectSchool(e.target.value)}
                  className="p-2 border rounded bg-white mb-2 w-full"
                >
                  <option value="" className="text-xl">
                    Choose a School
                  </option>
                  {schools.map((school) => (
                    <option key={school.id} value={school.id}>
                      {school.name}
                    </option>
                  ))}
                </select>
                <button
                  disabled={!selectSchool}
                  onClick={nextStep}
                  className={`px-4 py-2 rounded text-white font-semibold 
                  ${
                    selectSchool
                      ? "bg-green-600 hover:bg-green-700"
                      : "bg-gray-400"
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
                <div>
                  <label className="block mb-1">Student Name</label>
                  <input
                    name="studentName"
                    value={formData.studentName}
                    onChange={handleChange}
                    placeholder="Student Name"
                    className="w-full p-2 border rounded"
                  />
                </div>
                <div>
                  <label className="block mb-1">Tutor Group</label>
                  <input
                    name="tutorGroup"
                    value={formData.tutorGroup}
                    onChange={handleChange}
                    placeholder="Tutor Group"
                    className="w-full p-2 border rounded"
                  />
                </div>
                <div>
                  <label className="block mb-1">Instrument</label>
                  <input
                    name="instrument"
                    value={formData.instrument}
                    onChange={handleChange}
                    placeholder="Instrument"
                    className="w-full p-2 border rounded"
                  />
                </div>
                <div>
                  <label className="block mb-1">Total Sessions</label>
                  <input
                    name="totalSessions"
                    value={formData.totalSessions}
                    onChange={handleChange}
                    type="number"
                    placeholder="Total Sessions"
                    className="w-full p-2 border rounded"
                  />
                </div>
                <div>
                  <label className="block mb-1">Attended Sessions</label>
                  <input
                    name="attendedSessions"
                    value={formData.attendedSessions}
                    onChange={handleChange}
                    type="number"
                    placeholder="Attended Sessions"
                    className="w-full p-2 border rounded"
                  />
                </div>

                {/* Buttons */}
                <div className="flex justify-between mt-4">
                  <button
                    type="button"
                    onClick={prevStep}
                    className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                  >
                    Next
                  </button>
                </div>
              </form>
            )}

            {currentStep === 2 && (
              /* === STEP 2: ASSESSMENT === */
              <form onSubmit={handleSubmit} className="space-y-4">
                <h2 className="font-bold text-xl">Areas of Achievement</h2>
                {achievementAreas.map((area) => (
                  <div key={area}>
                    <label className="block mb-1">
                      {area
                        .replace(/([A-Z])/g, " $1")
                        .replace(/^./, (str) => str.toUpperCase())}
                    </label>
                    <select
                      name={area}
                      value={formData[area]}
                      onChange={handleChange}
                      className="w-full p-2 border rounded"
                    >
                      <option value="">Select...</option>
                      <option value="Exceeding">Exceeding Expectation</option>
                      <option value="Meeting">Meeting Expectation</option>
                      <option value="Approaching">
                        Approaching Expectation
                      </option>
                      <option value="Below">Below Expectation</option>
                    </select>
                  </div>
                ))}
                <div className="mt-4">
                  <h2 className="font-bold text-xl">Tutor's Comment</h2>
                  <textarea
                    name="tutorComment"
                    value={formData.tutorComment}
                    onChange={handleChange}
                    placeholder="Tutor's Comment"
                    className="w-full p-2 border rounded h-32"
                  />
                </div>

                {/* Buttons */}
                <div className="flex justify-between mt-4">
                  <button
                    type="button"
                    onClick={prevStep}
                    className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                  >
                    Generate Report
                  </button>
                </div>
              </form>
            )}

            {currentStep === 3 && preview && (
              /* === STEP 3: PREVIEW & DOWNLOAD === */
              <div className="space-y-4">
                <div className="text-center">
                  <h2 className="font-bold text-2xl mb-4">
                    Preview & Download
                  </h2>
                </div>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  {/* Single PDF Download */}
                  <PDFDownloadLink
                    document={
                      <MyDocument
                        data={preview}
                        tutorName={user?.displayName}
                      />
                    }
                    fileName={`${preview.studentName}_report.pdf`}
                    className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-center"
                  >
                    {({ loading }) =>
                      loading ? "Loading PDF..." : "Download Single Report"
                    }
                  </PDFDownloadLink>

                  {/* Bulk Download Button */}
                  <button
                    onClick={handleBulkDownload}
                    disabled={bulkReports.length === 0 || loading}
                    className={`px-4 py-2 rounded text-white font-semibold 
                    ${
                      bulkReports.length === 0
                        ? "bg-gray-400"
                        : "bg-green-600 hover:bg-green-700"
                    }
                  `}
                  >
                    {loading
                      ? "Downloading..."
                      : "Download All Generated Reports"}
                  </button>
                </div>

                <div>
                  <button
                    onClick={() => {
                      // Optionally, reset everything to create new report
                      setCurrentStep(0);
                      setPreview(null);
                      // setBulkReports([]); // If you want to clear all
                    }}
                    className="mt-4 px-4 py-2 bg-gray-300 rounded hover:bg-gray-400 font-semibold"
                  >
                    Create Another Report
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
