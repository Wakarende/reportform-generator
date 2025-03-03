"use client";
import React, { useEffect, useState } from "react";
import Papa from "papaparse";
import { getApp } from "firebase/app";
import { getFirestore, collection, addDoc, getDocs } from "firebase/firestore";
import {
  CloudArrowUp,
  FilePlus,
  MagnifyingGlass,
  UploadSimple,
  Trash,
} from "@phosphor-icons/react";
import { useAuth } from "../context/AuthContext";

export default function StudentsPage() {
  const { user } = useAuth();
  const db = getFirestore(getApp());

  const [students, setStudents] = useState([]);
  const [file, setFile] = useState(null);

  useEffect(() => {
    if (user) {
      fetchStudents();
    }
  }, [user]);

  const fetchStudents = async () => {
    const studentsCollection = collection(db, "users", user.uid, "students");
    const snapshot = await getDocs(studentsCollection);
    const studentList = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
    setStudents(studentList);
  };

  const HEADER_MAP = {
    name: ["name", "Name", "full name", "student name", "Student Name"],
    school: ["School", "school", "institution", "academy"],
    grade: [
      "Grade",
      "grade",
      "Year",
      "year",
      "year/grade",
      "Year/Grade",
      "class",
      "Class",
    ],
    instrument: [
      "Instrument",
      "instrument",
      "music instrument",
      "played instrument",
    ],
  };

  // const parseCSV = (file) => {
  //   Papa.parse(file, {
  //     header: true, // Ensure first row is treated as headers
  //     skipEmptyLines: true, // Remove empty rows
  //     dynamicTyping: true, // Convert numbers automatically
  //     delimiter: ",", // Ensure proper parsing
  //     complete: async (result) => {
  //       console.log("Raw CSV Output:", result.data);

  //       if (result.data.length === 0) {
  //         console.error("CSV file appears empty or invalid.");
  //         return;
  //       }

  //       // **Normalize headers and map them**
  //       const rawHeaders = Object.keys(result.data[0]).map((h) =>
  //         h.toLowerCase().trim()
  //       );

  //       console.log("Normalized Headers:", rawHeaders);

  //       // **Header mapping logic**
  //       const columnIndex = {};
  //       Object.keys(HEADER_MAP).forEach((key) => {
  //         for (let possibleName of HEADER_MAP[key]) {
  //           const foundHeader = rawHeaders.find(
  //             (h) =>
  //               h.replace(/[^a-z0-9]/g, "") ===
  //               possibleName.toLowerCase().replace(/[^a-z0-9]/g, "")
  //           );
  //           if (foundHeader) {
  //             columnIndex[key] = foundHeader; // Store the matched header
  //             break;
  //           }
  //         }
  //       });

  //       console.log("Detected Header Mapping:", columnIndex);

  //       // **Check if all required fields exist**
  //       const missingFields = Object.keys(HEADER_MAP).filter(
  //         (key) => !columnIndex[key]
  //       );
  //       if (missingFields.length > 0) {
  //         console.error("Missing required fields in CSV:", missingFields);
  //         return;
  //       }

  //       // **Normalize row keys dynamically**
  //       const mappedData = result.data
  //         .map((row, index) => {
  //           console.log(`Row ${index}:`, row);

  //           // Create a new object with properly mapped fields
  //           const normalizedRow = {
  //             name: row[columnIndex.name]?.toString().trim() || "Unknown",
  //             school: row[columnIndex.school]?.toString().trim() || "Unknown",
  //             grade: row[columnIndex.grade]?.toString().trim() || "Unknown",
  //             instrument:
  //               row[columnIndex.instrument]?.toString().trim() || "Unknown",
  //             lastReport: null,
  //             reports: [],
  //           };

  //           console.log(`Mapped Student ${index}:`, normalizedRow);
  //           return normalizedRow;
  //         })
  //         .filter((student) => student.name !== "Unknown"); // Remove empty records

  //       if (mappedData.length === 0) {
  //         console.error("No valid students found in CSV.");
  //         return;
  //       }

  //       // **Log data before adding to Firestore**
  //       console.log("Final Data to Upload to Firestore:", mappedData);

  //       try {
  //         for (let student of mappedData) {
  //           await addDoc(
  //             collection(db, "users", user.uid, "students"),
  //             student
  //           );
  //         }

  //         console.log("CSV Data successfully added to Firestore!");
  //         fetchStudents(); // Refresh UI
  //       } catch (error) {
  //         console.error("Error uploading to Firestore:", error);
  //       }
  //     },
  //   });
  // };

  // const parseCSV = (file) => {
  //   Papa.parse(file, {
  //     header: true, // Ensure first row is treated as headers
  //     skipEmptyLines: true, // Remove empty rows
  //     dynamicTyping: true, // Convert numbers automatically
  //     delimiter: ",", // Ensure proper parsing
  //     complete: async (result) => {
  //       console.log("Raw CSV Output:", result.data);

  //       if (result.data.length === 0) {
  //         console.error("CSV file appears empty or invalid.");
  //         return;
  //       }

  //       // **Normalize headers and map them**
  //       const rawHeaders = Object.keys(result.data[0]).map((h) =>
  //         h.toLowerCase().trim()
  //       );

  //       console.log("Normalized Headers:", rawHeaders);

  //       // **Header mapping logic**
  //       const columnIndex = {};
  //       Object.keys(HEADER_MAP).forEach((key) => {
  //         for (let possibleName of HEADER_MAP[key]) {
  //           const foundHeader = rawHeaders.find(
  //             (h) =>
  //               h.replace(/[^a-z0-9]/g, "") ===
  //               possibleName.toLowerCase().replace(/[^a-z0-9]/g, "")
  //           );
  //           if (foundHeader) {
  //             columnIndex[key] = foundHeader; // Store the matched header
  //             break;
  //           }
  //         }
  //       });

  //       console.log("Detected Header Mapping:", columnIndex);

  //       // **Check if all required fields exist**
  //       const missingFields = Object.keys(HEADER_MAP).filter(
  //         (key) => !columnIndex[key]
  //       );
  //       if (missingFields.length > 0) {
  //         console.error("Missing required fields in CSV:", missingFields);
  //         return;
  //       }

  //       // **Normalize row keys dynamically**
  //       const mappedData = result.data
  //         .map((row, index) => {
  //           console.log(`Row ${index}:`, row);

  //           // Extracting values using the correct column names
  //           const normalizedRow = {
  //             name: row[columnIndex.name]
  //               ? row[columnIndex.name].toString().trim()
  //               : "Unknown",
  //             school: row[columnIndex.school]
  //               ? row[columnIndex.school].toString().trim()
  //               : "Unknown",
  //             grade: row[columnIndex.grade]
  //               ? row[columnIndex.grade].toString().trim()
  //               : "Unknown",
  //             instrument: row[columnIndex.instrument]
  //               ? row[columnIndex.instrument].toString().trim()
  //               : "Unknown",
  //             lastReport: null,
  //             reports: [],
  //           };

  //           console.log(`Mapped Student ${index}:`, normalizedRow);
  //           return normalizedRow;
  //         })
  //         .filter((student) => student.name !== "Unknown"); // Remove empty records

  //       if (mappedData.length === 0) {
  //         console.error("No valid students found in CSV.");
  //         return;
  //       }

  //       // **Log data before adding to Firestore**
  //       console.log("Final Data to Upload to Firestore:", mappedData);

  //       try {
  //         for (let student of mappedData) {
  //           await addDoc(
  //             collection(db, "users", user.uid, "students"),
  //             student
  //           );
  //         }

  //         console.log("CSV Data successfully added to Firestore!");
  //         fetchStudents(); // Refresh UI
  //       } catch (error) {
  //         console.error("Error uploading to Firestore:", error);
  //       }
  //     },
  //   });
  // };

  const parseCSV = (file) => {
    Papa.parse(file, {
      header: true, // Ensure first row is treated as headers
      skipEmptyLines: true, // Remove empty rows
      dynamicTyping: true, // Convert numbers automatically
      delimiter: ",", // Ensure proper parsing
      complete: async (result) => {
        console.log("Raw CSV Output:", result.data);

        if (result.data.length === 0) {
          console.error("CSV file appears empty or invalid.");
          return;
        }

        // **Get headers from first row**
        const rawHeaders = Object.keys(result.data[0]);
        console.log("Normalized Headers:", rawHeaders);

        // **Header mapping logic**
        const columnIndex = {};
        Object.keys(HEADER_MAP).forEach((key) => {
          for (let possibleName of HEADER_MAP[key]) {
            const foundHeader = rawHeaders.find(
              (h) =>
                h.replace(/[^a-zA-Z0-9]/g, "").toLowerCase() ===
                possibleName.replace(/[^a-zA-Z0-9]/g, "").toLowerCase()
            );
            if (foundHeader) {
              columnIndex[key] = foundHeader; // Store the **exact** matched header
              break;
            }
          }
        });

        console.log("Detected Header Mapping:", columnIndex);

        // **Check if all required fields exist**
        const missingFields = Object.keys(HEADER_MAP).filter(
          (key) => !columnIndex[key]
        );
        if (missingFields.length > 0) {
          console.error("Missing required fields in CSV:", missingFields);
          return;
        }

        // **Extract student data correctly**
        const mappedData = result.data
          .map((row, index) => {
            console.log(`Row ${index}:`, row);

            const normalizedRow = {
              name: row[columnIndex.name]
                ? row[columnIndex.name].toString().trim()
                : "Unknown",
              school: row[columnIndex.school]
                ? row[columnIndex.school].toString().trim()
                : "Unknown",
              grade: row[columnIndex.grade]
                ? row[columnIndex.grade].toString().trim()
                : "Unknown",
              instrument: row[columnIndex.instrument]
                ? row[columnIndex.instrument].toString().trim()
                : "Unknown",
              lastReport: null,
              reports: [],
            };

            console.log(`Mapped Student ${index}:`, normalizedRow);
            return normalizedRow;
          })
          .filter((student) => student.name !== "Unknown"); // Remove empty records

        if (mappedData.length === 0) {
          console.error("No valid students found in CSV.");
          return;
        }

        console.log("Final Data to Upload to Firestore:", mappedData);

        try {
          for (let student of mappedData) {
            await addDoc(
              collection(db, "users", user.uid, "students"),
              student
            );
          }

          console.log("CSV Data successfully added to Firestore!");
          fetchStudents(); // Refresh UI
        } catch (error) {
          console.error("Error uploading to Firestore:", error);
        }
      },
    });
  };

  const handleFileUpload = (event) => {
    const uploadedFile = event.target.files[0];
    if (uploadedFile) {
      setFile(uploadedFile);
      parseCSV(uploadedFile);
    }
  };

  return (
    <div className="w-full min-h-screen mx-auto py-6 px-10 overflow-auto">
      {/* Upload Section */}
      <h1 className="font-bold text-3xl text-grey-900 mb-4">Students</h1>
      <div className="bg-white w-full max-w-[1400px] p-6 rounded-lg shadow-sm border border-beige-500 flex item-center gap-8">
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">
            Upload Students
          </h2>
          <p className="text-gray-500">Import students from a CSV file</p>

          <div className="border border-dashed border-gray-300 rounded-lg p-6 text-center mt-4 cursor-pointer hover:border-gray-900">
            <label htmlFor="file-upload" className="block cursor-pointer">
              <CloudArrowUp size={36} className="text-gray-400 mx-auto" />
              <p className="text-gray-600 font-semibold">
                Drag and drop your file here
              </p>
              <p className="text-gray-400 text-sm">or click to browse files</p>
              <p className="text-gray-500 text-xs">Accepts CSV files only</p>
              <input
                type="file"
                id="file-upload"
                accept=".csv"
                className="hidden"
                onChange={handleFileUpload}
              />
            </label>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-4">
          <div className="text-gray-500 text-sm space-y-1">
            <p>✅ CSV format with headers</p>
            <p>✅ Required columns: name, grade, school</p>
            <p>⚠️ Max file size: 5MB</p>
            <button className="bg-gray-900 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-700">
              <UploadSimple size={20} /> Select CSV File
            </button>
          </div>
        </div>
      </div>

      {/* Students List */}
      <div className="bg-white p-6 mt-6 rounded-lg shadow border border-gray-300">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Students List</h2>
            <p className="text-gray-500">{students.length} students imported</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <MagnifyingGlass
                size={18}
                className="absolute left-3 top-3 text-gray-500"
              />
              <input
                type="text"
                placeholder="Search students..."
                className="border border-gray-300 rounded-lg pl-10 py-2 text-gray-900 text-sm focus:outline-none"
              />
            </div>
            <button className="bg-gray-900 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-700">
              <FilePlus size={20} /> Add Student
            </button>
          </div>
        </div>

        {/* Placeholder when no students are imported */}
        {/* {students.length === 0 ? (
          <div className="text-center text-gray-500 p-10">
            <UploadSimple size={40} className="mx-auto text-gray-400 mb-2" />
            <p className="font-semibold">No students imported yet</p>
            <p className="text-sm">Upload a CSV file to get started</p>
            <button className="bg-gray-900 text-white px-4 py-2 mt-4 rounded-lg flex items-center gap-2 hover:bg-gray-700 mx-auto">
              <UploadSimple size={20} /> Upload CSV
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-gray-300">
              <thead className="bg-gray-50">
                <tr>
                  <th className="border p-3 text-left">Name</th>
                  <th className="border p-3 text-left">Grade</th>
                  <th className="border p-3 text-left">School</th>
                  <th className="border p-3 text-left">Last Report</th>
                  <th className="border p-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student, index) => (
                  <tr key={index} className="border-t">
                    <td className="border p-3 text-gray-900">{student.name}</td>
                    <td className="border p-3 text-gray-900">
                      {student.grade}
                    </td>
                    <td className="border p-3 text-gray-900">
                      {student.school}
                    </td>
                    <td className="border p-3">
                      <button className="text-blue-600 hover:underline">
                        Create Report
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )} */}
        {students.length === 0 ? (
          <p className="text-center text-gray-500">No students imported yet.</p>
        ) : (
          <table className="w-full border-collapse border border-gray-300">
            <thead className="bg-gray-50">
              <tr>
                <th className="border p-3 text-left">Name</th>
                <th className="border p-3 text-left">Grade</th>
                <th className="border p-3 text-left">School</th>
                <th className="border p-3 text-left">Instrument</th>
                <th className="border p-3 text-left">Last Report</th>
                <th className="border p-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student.id} className="border-t">
                  <td className="border p-3">{student.name}</td>
                  <td className="border p-3">{student.grade}</td>
                  <td className="border p-3">{student.school}</td>
                  <td className="border p-3">{student.instrument}</td>
                  <td className="border p-3">
                    {student.lastReport || "No report"}
                  </td>
                  {/* <td className="border p-3 flex gap-3">
                    <button
                      onClick={() =>
                        (window.location.href = `/report?studentId=${student.id}`)
                      }
                      className="bg-gray-900 text-white px-3 py-1 rounded-lg"
                    >
                      Create Report
                    </button>
                    <button className="text-red-600">
                      <Trash size={20} />
                    </button>
                  </td> */}
                  <td className="border p-3 flex gap-3">
                    <button
                      onClick={() => {
                        window.location.href = `/report?studentId=${
                          student.id
                        }&name=${encodeURIComponent(
                          student.name
                        )}&school=${encodeURIComponent(
                          student.school
                        )}&instrument=${encodeURIComponent(
                          student.instrument
                        )}&grade=${encodeURIComponent(student.grade)}`;
                      }}
                      className="bg-gray-900 text-white px-3 py-1 rounded-lg"
                    >
                      Create Report
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
