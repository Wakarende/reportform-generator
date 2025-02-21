"use client";
import React, { useEffect, useState } from "react";

// Firebase
import { getApp } from "firebase/app";
import { getFirestore, collection, getDocs } from "firebase/firestore";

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
} from "docx";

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
function MyPdfDocument({ data, tutorName }) {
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

async function fetchImageAsBase64(url) {
  const response = await fetch(url);
  const arrayBuffer = await response.arrayBuffer();
  // Convert bytes to base64
  const base64 = btoa(
    new Uint8Array(arrayBuffer).reduce(
      (data, byte) => data + String.fromCharCode(byte),
      ""
    )
  );
  return base64;
}
// === DOCX Helper Function ===
export async function generateDocxBlob(reportData) {
  // 1. If there's a logo URL, fetch & convert to base64
  let base64Logo = null;
  if (reportData.logo) {
    try {
      base64Logo = await fetchImageAsBase64(reportData.logo);
    } catch (err) {
      console.warn("Failed to fetch logo:", err);
      base64Logo = null;
    }
  }

  // 2. Build an ImageRun paragraph if we have a base64 logo
  let logoParagraph = new Paragraph({});
  if (base64Logo) {
    logoParagraph = new Paragraph({
      children: [
        new ImageRun({
          data: Buffer.from(base64Logo, "base64"),
          transformation: {
            width: 80, // Adjust size as you like
            height: 80,
          },
        }),
      ],
      alignment: AlignmentType.LEFT,
    });
  }

  // 3. Build the table rows for your rating categories
  const tableRows = [
    // Header row
    new TableRow({
      children: [
        new TableCell({
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: "Attitudes and Approaches to Learning",
                  bold: true,
                }),
              ],
            }),
          ],
        }),
        new TableCell({
          children: [
            new Paragraph({
              children: [
                new TextRun({
                  text: "Rating",
                  bold: true,
                }),
              ],
            }),
          ],
        }),
      ],
    }),

    // Punctuality
    new TableRow({
      children: [
        new TableCell({
          children: [new Paragraph("Punctuality and Attendance")],
        }),
        new TableCell({
          children: [new Paragraph(reportData.punctuality || "")],
        }),
      ],
    }),

    // Care and Maintenance
    new TableRow({
      children: [
        new TableCell({
          children: [new Paragraph("Care and Maintenance of Instrument")],
        }),
        new TableCell({
          children: [new Paragraph(reportData.careOfInstrument || "")],
        }),
      ],
    }),

    // Frequency of Practice
    new TableRow({
      children: [
        new TableCell({
          children: [new Paragraph("Frequency of Practice")],
        }),
        new TableCell({
          children: [new Paragraph(reportData.practiceFrequency || "")],
        }),
      ],
    }),

    // Accuracy
    new TableRow({
      children: [
        new TableCell({
          children: [new Paragraph("Accuracy")],
        }),
        new TableCell({
          children: [new Paragraph(reportData.pitchAccuracy || "")],
        }),
      ],
    }),

    // Sense of Rhythm
    new TableRow({
      children: [
        new TableCell({
          children: [new Paragraph("Sense of Rhythm")],
        }),
        new TableCell({
          children: [new Paragraph(reportData.rhythm || "")],
        }),
      ],
    }),

    // Performance
    new TableRow({
      children: [
        new TableCell({
          children: [new Paragraph("Performance")],
        }),
        new TableCell({
          children: [new Paragraph(reportData.performance || "")],
        }),
      ],
    }),

    // Creative Potential
    new TableRow({
      children: [
        new TableCell({
          children: [new Paragraph("Creative Potential")],
        }),
        new TableCell({
          children: [new Paragraph(reportData.creativePotential || "")],
        }),
      ],
    }),
  ];

  // 4. Construct the doc with your sections, paragraphs, table, etc.
  const doc = new DocxDocument({
    sections: [
      {
        properties: {},
        children: [
          logoParagraph,
          new Paragraph({
            children: [
              new TextRun({
                text: "MUSIC INSTRUMENT TUITION REPORT",
                bold: true,
                size: 28,
              }),
            ],
            alignment: AlignmentType.CENTER,
          }),
          new Paragraph({ text: "" }), // Blank line for spacing
          new Paragraph({
            children: [
              new TextRun({ text: "Name: ", bold: true }),
              new TextRun(reportData.studentName || "N/A"),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Class: ", bold: true }),
              new TextRun(reportData.tutorGroup || "N/A"),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Year: ", bold: true }),
              new TextRun("2023/2024"),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Instrument: ", bold: true }),
              new TextRun(reportData.instrument || "N/A"),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Term: ", bold: true }),
              new TextRun("1"),
            ],
          }),
          new Paragraph({ text: "" }), // Blank line for spacing
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: tableRows,
          }),
          new Paragraph({ text: "" }), // Blank line for spacing
          new Paragraph({
            children: [new TextRun({ text: "Tutor's Comment: ", bold: true })],
          }),
          new Paragraph({
            children: [new TextRun(reportData.tutorComment || "N/A")],
          }),
          new Paragraph({ text: "" }), // Blank line for spacing
          new Paragraph({
            children: [
              new TextRun({
                text: `Tutor: ${reportData.tutorName || "N/A"}`,
                bold: true,
              }),
            ],
            alignment: AlignmentType.RIGHT,
          }),
        ],
      },
    ],
  });

  // 5. Convert the doc to a Blob
  const docxBlob = await Packer.toBlob(doc);
  return docxBlob;
}

// === Simple Step Progress (optional) ===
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
          <MyPdfDocument data={report} tutorName={user?.displayName} />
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
    <div className="bg-white p-8 w-[600px] rounded-lg shadow-lg">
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
                className={`px-4 py-2 rounded-lg text-white font-semibold mt-4
                ${
                  selectSchool
                    ? "bg-grey-900 w-[100px] p-4 hover:bg-grey-500"
                    : "bg-grey-500"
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
              <h2 className="font-bold text-2xl">Student Information</h2>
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
                <input
                  name="tutorGroup"
                  value={formData.tutorGroup}
                  onChange={handleChange}
                  placeholder="Tutor Group"
                  className="w-full border border-beige-500 rounded-lg px-5 py-3 mb-4 hover:border-grey-900"
                />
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
            /* === STEP 2: ASSESSMENT === */
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="font-bold text-2xl">Areas of Achievement</h2>
              {achievementAreas.map((area) => (
                <div key={area}>
                  <label className="block mb-1 text-grey-500 font-bold">
                    {area
                      .replace(/([A-Z])/g, " $1")
                      .replace(/^./, (str) => str.toUpperCase())}
                  </label>
                  <select
                    name={area}
                    value={formData[area]}
                    onChange={handleChange}
                    className="w-full border border-beige-500 rounded-lg px-5 py-3 mb-4 hover:border-grey-900"
                  >
                    <option value="" className="text-grey-500">
                      Select...
                    </option>
                    <option value="Exceeding" className="text-grey-500">
                      Exceeding Expectation
                    </option>
                    <option value="Meeting" className="text-grey-500">
                      Meeting Expectation
                    </option>
                    <option value="Approaching" className="text-grey-500">
                      Approaching Expectation
                    </option>
                    <option value="Below" className="text-grey-500">
                      Below Expectation
                    </option>
                  </select>
                </div>
              ))}

              <div className="mt-4">
                <h2 className="font-bold text-2xl mb-2">Tutor's Comment</h2>
                <textarea
                  name="tutorComment"
                  value={formData.tutorComment}
                  onChange={handleChange}
                  placeholder="Tutor's Comment"
                  className="w-full p-2 border border-beige-500 hover:border-grey-900 rounded-lg  h-32"
                />
              </div>

              {/* Buttons */}
              <div className="flex justify-between mt-4">
                <button
                  type="button"
                  onClick={prevStep}
                  className=" w-[100px] p-4 bg-grey-900  text-white font-bold rounded-lg hover:bg-gray-500"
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
                <h2 className="font-bold text-2xl mb-4">Preview & Download</h2>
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
                      tutorName={user?.displayName}
                    />
                  }
                  fileName={`${preview.studentName}_report.pdf`}
                  className="px-4 py-2 bg-red text-white rounded-lg hover:bg-grey-500 text-center"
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
                  className="px-4 py-2 bg-blue text-white rounded hover:bg-grey-500 text-center"
                >
                  Download Report as Word DOC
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
                  {loading
                    ? "Downloading..."
                    : "Download All Reports As Word Docs"}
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
