"use client";
import React, { useEffect, useState } from "react";
import { getApp } from "firebase/app";
import { getFirestore, collection, getDocs } from "firebase/firestore";

import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
  PDFDownloadLink,
} from "@react-pdf/renderer";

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
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 5,
  },
  label: {
    fontWeight: "bold",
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

const MyDocument = ({ data }) => (
  <Document>
    <Page size="A4" style={styles.page}>
      {/* Header Section */}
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
            <Text style={styles.label}>Name:</Text> {data.studentName}
          </Text>
          <Text>
            <Text style={styles.label}>Class:</Text> {data.tutorGroup}
          </Text>
          <Text>
            <Text style={styles.label}>Year:</Text> 2023/2024
          </Text>
          <Text>
            <Text style={styles.label}>Instrument:</Text> {data.instrument}
          </Text>
          <Text>
            <Text style={styles.label}>Term:</Text> 1
          </Text>
        </View>
      </View>

      {/* Learning Attitudes Table */}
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

      {/* Tutor's Comment */}
      <View style={styles.commentSection}>
        <Text style={styles.label}>Tutor's Comment:</Text>
        <Text>{data.tutorComment}</Text>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text>Tutor: Yvonne Mutemi</Text>
      </View>
    </Page>
  </Document>
);

// export default MyDocument;

export default function ReportForm() {
  //firebase
  const db = getFirestore(getApp());

  useEffect(() => {
    const fetchSchools = async () => {
      const schoolsCollection = collection(db, "schools");
      const schoolsSnapshot = await getDocs(schoolsCollection);
      const schoolsList = schoolsSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setSchools(schoolsList); // Set the fetched schools to state
      console.log("Fetched schools:", schoolsList);
    };
    fetchSchools();
  }, []);

  const [schools, setSchools] = useState([]);
  const [selectSchool, setSelectSchool] = useState(null);

  const [formData, setFormData] = useState({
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
  });
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  // const handleSubmit = (e) => {
  //   e.preventDefault();
  //   setError(null);

  //   try {
  //     const school = schools.find((s) => s.id === selectSchool);
  //     const sanitizedData = {
  //       ...formData,
  //       logoUrl: school?.logoUrl || null,
  //       schoolName: school?.name || "N/A",
  //       studentName: formData.studentName || "N/A",
  //       tutorGroup: formData.tutorGroup || "N/A",
  //       instrument: formData.instrument || "N/A",
  //       totalSessions: formData.totalSessions || 0,
  //       attendedSessions: formData.attendedSessions || 0,
  //       punctuality: formData.punctuality || "N/A",
  //       careOfInstrument: formData.careOfInstrument || "N/A",
  //       practiceFrequency: formData.practiceFrequency || "N/A",
  //       pitchAccuracy: formData.pitchAccuracy || "N/A",
  //       rhythm: formData.rhythm || "N/A",
  //       performance: formData.performance || "N/A",
  //       creativePotential: formData.creativePotential || "N/A",
  //       tutorComment: formData.tutorComment || "N/A",
  //     };

  //     setPreview(sanitizedData);
  //   } catch (err) {
  //     console.error("Error processing form data:", err);
  //     setError("An error occurred while processing the form data.");
  //   }
  // };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Form submitted!"); // Debug log
    setError(null);

    try {
      const school = schools.find((s) => s.id === selectSchool);
      if (!school) {
        throw new Error("No school selected");
      }

      const sanitizedData = {
        ...formData,
        logo: school?.logo || null,
        schoolName: school?.name || "N/A",
        studentName: formData.studentName || "N/A",
        tutorGroup: formData.tutorGroup || "N/A",
        instrument: formData.instrument || "N/A",
        totalSessions: formData.totalSessions || 0,
        attendedSessions: formData.attendedSessions || 0,
        punctuality: formData.punctuality || "N/A",
        careOfInstrument: formData.careOfInstrument || "N/A",
        practiceFrequency: formData.practiceFrequency || "N/A",
        pitchAccuracy: formData.pitchAccuracy || "N/A",
        rhythm: formData.rhythm || "N/A",
        performance: formData.performance || "N/A",
        creativePotential: formData.creativePotential || "N/A",
        tutorComment: formData.tutorComment || "N/A",
      };

      console.log("Sanitized data:", sanitizedData); // Debug log
      setPreview(sanitizedData);
    } catch (err) {
      console.error("Error processing form data:", err);
      setError("An error occurred while processing the form data.");
    }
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

  const isClient = typeof window !== "undefined";

  useEffect(() => {
    console.log("Form data updated:", formData);
  }, [formData]);
  return (
    // <div className="max-w-2xl mx-auto p-4">
    //   {error && <div className="text-red-500 mb-4">{error}</div>}
    //   <form onSubmit={handleSubmit} className="space-y-4">
    //     <input
    //       name="studentName"
    //       value={formData.studentName}
    //       onChange={handleChange}
    //       placeholder="Student Name"
    //       className="w-full p-2 border rounded"
    //     />
    //     <input
    //       name="tutorGroup"
    //       value={formData.tutorGroup}
    //       onChange={handleChange}
    //       placeholder="Tutor Group"
    //       className="w-full p-2 border rounded"
    //     />
    //     <input
    //       name="instrument"
    //       value={formData.instrument}
    //       onChange={handleChange}
    //       placeholder="Instrument"
    //       className="w-full p-2 border rounded"
    //     />
    //     <input
    //       name="totalSessions"
    //       value={formData.totalSessions}
    //       onChange={handleChange}
    //       type="number"
    //       placeholder="Total Sessions"
    //       className="w-full p-2 border rounded"
    //     />
    //     <input
    //       name="attendedSessions"
    //       value={formData.attendedSessions}
    //       onChange={handleChange}
    //       type="number"
    //       placeholder="Attended Sessions"
    //       className="w-full p-2 border rounded"
    //     />

    //     <div>
    //       <h3 className="font-bold">Areas of Achievement</h3>
    //       {achievementAreas.map((area) => (
    //         <div key={area} className="mt-2">
    //           <label className="block">
    //             {area
    //               .replace(/([A-Z])/g, " $1")
    //               .replace(/^./, (str) => str.toUpperCase())}
    //           </label>
    //           <select
    //             name={area}
    //             value={formData[area]}
    //             onChange={handleChange}
    //             className="w-full p-2 border rounded"
    //           >
    //             <option value="">Select...</option>
    //             <option value="Exceeding">Exceeding Expectation</option>
    //             <option value="Meeting">Meeting Expectation</option>
    //             <option value="Approaching">Approaching Expectation</option>
    //             <option value="Below">Below Expectation</option>
    //           </select>
    //         </div>
    //       ))}
    //     </div>

    //     <textarea
    //       name="tutorComment"
    //       value={formData.tutorComment}
    //       onChange={handleChange}
    //       placeholder="Tutor's Comment"
    //       className="w-full p-2 border rounded h-32"
    //     />
    //     <button
    //       type="submit"
    //       className="w-full p-2 bg-blue-500 text-white rounded hover:bg-blue-600"
    //     >
    //       Generate Report
    //     </button>
    //   </form>
    //   <div className="mt-4">
    //     {isClient && preview && (
    //       <PDFDownloadLink
    //         document={<MyDocument data={preview} />}
    //         fileName="music_lesson_report.pdf"
    //         className="text-blue-500 font-bold hover:underline"
    //       >
    //         {({ loading, error }) => {
    //           if (loading) return "Generating document...";
    //           if (error) {
    //             console.error("PDF generation error:", error);
    //             return "Error generating PDF";
    //           }
    //           return "Download PDF";
    //         }}
    //       </PDFDownloadLink>
    //     )}
    //   </div>
    // </div>

    <div className="max-w-2xl mx-auto p-4">
      {!selectSchool ? (
        // School selection dropdown
        <div className="space-y-4">
          <div>
            <label htmlFor="school" className="block font-bold">
              Select School:
            </label>
            <select
              id="school"
              onChange={(e) => setSelectSchool(e.target.value)}
              className="w-full p-2 border rounded"
            >
              <option value="">Choose a School...</option>
              {schools.map((school) => (
                <option key={school.id} value={school.id}>
                  {school.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      ) : (
        <>
          {/* Report Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <h3 className="font-bold text-center">
              School:{" "}
              {schools.find((school) => school.id === selectSchool)?.name}
            </h3>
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
          </form>
          {/* PDF Download Link */}
          {/* {isClient && preview && (
            <div className="mt-4">
              <PDFDownloadLink
                document={<MyDocument data={preview} />}
                fileName="music_lesson_report.pdf"
                className="text-blue-500 font-bold hover:underline"
              >
                {({ loading, error }) =>
                  loading
                    ? "Generating document..."
                    : error
                    ? "Error generating PDF"
                    : "Download PDF"
                }
              </PDFDownloadLink>
            </div>
          )} */}
          {isClient && preview && Object.keys(preview).length > 0 && (
            <div className="mt-4">
              <PDFDownloadLink
                document={<MyDocument data={preview} />}
                fileName="music_lesson_report.pdf"
                className="text-blue-500 font-bold hover:underline"
              >
                {({ loading, error }) =>
                  loading
                    ? "Generating document..."
                    : error
                    ? "Error generating PDF"
                    : "Download PDF"
                }
              </PDFDownloadLink>
            </div>
          )}
        </>
      )}
    </div>
  );
}
