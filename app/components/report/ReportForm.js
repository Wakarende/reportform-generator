"use client";
import React, { useEffect, useState } from "react";
import { getApp } from "firebase/app";
import { getFirestore, collection, getDocs } from "firebase/firestore";
import JSZip from "jszip";
import { saveAs } from "file-saver";
import { useAuth } from "../../context/AuthContext";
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
import { set } from "zod";

const isClient = typeof window !== "undefined";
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

const MyDocument = ({ data, tutorName }) => (
  <Document>
    <Page size="A4" style={styles.page}>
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
            <Text style={{ fontWeight: "bold" }}>Name:</Text> {data.studentName}
          </Text>
          <Text>
            <Text style={{ fontWeight: "bold" }}>Class:</Text> {data.tutorGroup}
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
      <View style={styles.table}>
        <View style={[styles.tableRow, { backgroundColor: "#f0f0f0" }]}>
          <Text style={[styles.tableCell, styles.tableHeaderCell]}>
            Attitudes and Approaches to Learning
          </Text>
          <Text style={[styles.tableCell, styles.tableHeaderCell]}>Rating</Text>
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
      <View style={styles.commentSection}>
        <Text style={{ fontWeight: "bold" }}>Tutor's Comment:</Text>
        <Text>{data.tutorComment}</Text>
      </View>
      <View style={styles.footer}>
        <Text>Tutor: {tutorName || "N/A"}</Text>
      </View>
    </Page>
  </Document>
);

export default function ReportForm() {
  const { user } = useAuth();
  const db = getFirestore(getApp());
  const [schools, setSchools] = useState([]);
  const [selectSchool, setSelectSchool] = useState(null);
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
  const [preview, setPreview] = useState(null);
  const [bulkReports, setBulkReports] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSchools = async () => {
      const schoolsCollection = collection(db, "schools");
      const schoolsSnapshot = await getDocs(schoolsCollection);
      const schoolsList = schoolsSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setSchools(schoolsList);
    };
    fetchSchools();
  }, [db]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({ ...prevData, [name]: value }));
  };

  const validateForm = () => {
    return Object.values(formData).every((value) => value !== "");
  };
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) {
      setError("Please fill in all fields");
      return;
    }
    const school = schools.find((s) => s.id === selectSchool);
    if (!school) {
      alert("Please select a school!");
      return;
    }

    const reportData = {
      ...formData,
      logo: school.logo || null,
      schoolName: school.name || "N/A",
      tutorName: user?.displayName || "N/A",
    };
    setPreview(reportData);
    setBulkReports((prevReports) => [...prevReports, reportData]);
    setFormData(initialFormData); //reset form data
  };

  const handleBulkDownload = async () => {
    const zip = new JSZip();
    for (const report of bulkReports) {
      const pdfBlob = await pdf(
        <MyDocument data={report} tutorName={user?.displayName || "N/A"} />
      ).toBlob();
      zip.file(`${report.studentName}_report.pdf`, pdfBlob);
    }
    const zipBlob = await zip.generateAsync({ type: "blob" });
    saveAs(zipBlob, "reports.zip");
  };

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
    <div className="max-w-2xl mx-auto p-4">
      {!selectSchool ? (
        <div>
          <h3>Select School:</h3>
          <select
            onChange={(e) => setSelectSchool(e.target.value)}
            className="p-2 border rounded"
          >
            <option value="">Choose a School</option>
            {schools.map((school) => (
              <option key={school.id} value={school.id}>
                {school.name}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <h3>School: {schools.find((s) => s.id === selectSchool)?.name}</h3>
          <input
            name="studentName"
            value={formData.studentName}
            onChange={handleChange}
            placeholder="Student Name"
            className="w-full p-2 border rounded"
          />
          <input
            name="tutorGroup"
            value={formData.tutorGroup}
            onChange={handleChange}
            placeholder="Tutor Group"
            className="w-full p-2 border rounded"
          />
          <input
            name="instrument"
            value={formData.instrument}
            onChange={handleChange}
            placeholder="Instrument"
            className="w-full p-2 border rounded"
          />
          <input
            name="totalSessions"
            value={formData.totalSessions}
            onChange={handleChange}
            type="number"
            placeholder="Total Sessions"
            className="w-full p-2 border rounded"
          />
          <input
            name="attendedSessions"
            value={formData.attendedSessions}
            onChange={handleChange}
            type="number"
            placeholder="Attended Sessions"
            className="w-full p-2 border rounded"
          />

          <div>
            <h3 className="font-bold">Areas of Achievement</h3>
            {achievementAreas.map((area) => (
              <div key={area} className="mt-2">
                <label className="block">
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
                  <option value="Approaching">Approaching Expectation</option>
                  <option value="Below">Below Expectation</option>
                </select>
              </div>
            ))}
          </div>

          <textarea
            name="tutorComment"
            value={formData.tutorComment}
            onChange={handleChange}
            placeholder="Tutor's Comment"
            className="w-full p-2 border rounded h-32"
          />
          <button
            type="submit"
            className="w-full p-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Generate Report
          </button>
          {/* <button
            type="submit"
            className="bg-blue-500 text-white rounded p-2 hover:bg-blue-600 mt-4"
          >
            Generate Another Report
          </button> */}
        </form>
      )}
      {isClient && preview && (
        <div className="mt-4">
          <PDFDownloadLink
            document={
              <MyDocument data={preview} tutorName={user?.displayName} />
            }
            fileName={`${preview.studentName}_report.pdf`}
            className="text-white bg-blue-500 hover:bg-blue-600 rounded p-2 mr-4 font-bold hover:underline"
          >
            {({ loading }) =>
              loading ? "Loading..." : "Download Single Report"
            }
          </PDFDownloadLink>
          <button
            onClick={handleBulkDownload}
            className="bg-blue-500 text-white rounded p-2 hover:bg-blue-600"
          >
            Download All Generated Reports
          </button>
        </div>
      )}
    </div>
  );
}
