
"use client";
import React, { useEffect, useState } from "react";
import Papa from "papaparse";
import { getApp } from "firebase/app";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  serverTimestamp,
  deleteDoc,
} from "firebase/firestore";
import {
  Plus,
  FilePlus,
  MagnifyingGlass,
  UploadSimple,
  PencilSimple,
  Trash,
} from "@phosphor-icons/react";
import { useAuth } from "../context/AuthContext";
import AddStudentModal from "../components/students/AddStudentModal";

export default function StudentsPage() {
  const { user } = useAuth();
  const db = getFirestore(getApp());

  const [students, setStudents] = useState([]);
  const [file, setFile] = useState(null);
  const [editRowId, setEditRowId] = useState(null);
  const [editFields, setEditFields] = useState({
    name: "",
    grade: "",
    school: "",
    instrument: "",
  });
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  //pagination
  const [currentPage, setCurrentPage] = useState(1);
  const studentsPerPage = 4;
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

  const handleEdit = (student) => {
    setEditRowId(student.id);

    setEditFields({
      name: student.name || "",
      grade: student.grade || "",
      school: student.school || "",
      instrument: student.instrument || "",
    });
  };

  const handleCancelEdit = () => {
    setEditRowId(null);
    setEditFields({ name: "", grade: "", school: "", instrument: "" });
  };

  const handleSaveEdit = async (studentId) => {
    try {
      const docRef = doc(db, "users", user.uid, "students", studentId);
      await updateDoc(docRef, {
        name: editFields.name.trim() || "Unknown",
        grade: editFields.grade.trim() || "Unknown",
        school: editFields.school.trim() || "Unknown",
        instrument: editFields.instrument.trim() || "Unknown",
      });
      console.log("Student updated in Firestore");

      // Refresh the list
      await fetchStudents();

      // Reset editing
      setEditRowId(null);
      setEditFields({ name: "", grade: "", school: "", instrument: "" });
    } catch (err) {
      console.error("Error updating student:", err);
    }
  };

  const handleAddStudent = async (newStudentData) => {
    try {
      await addDoc(collection(db, "users", user.uid, "students"), {
        ...newStudentData,
        name: newStudentData.name.trim() || "Unknown",
        grade: newStudentData.grade.trim() || "Unknown",
        school: newStudentData.school.trim() || "Unknown",
        instrument: newStudentData.instrument.trim() || "Unknown",
        lastReport: null,
        reports: [],
      });
      console.log("New student created!");
      setShowAddModal(false);
      fetchStudents();
    } catch (err) {
      console.error("Error creating new student:", err);
    }
  };

  const handleDeleteStudent = async (studentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (!confirmed) return;
    try {
      const docRef = doc(db, "users", user.uid, "students", studentId);
      await deleteDoc(docRef);

      fetchStudents();
    } catch (err) {
      console.error("Error deleting student:", err);
    }
  };

  //Search students
  const searchLower = searchTerm.toLowerCase().trim();

  const filteredStudents = students.filter((student) => {
    const nameMatch = student.name.toLowerCase().includes(searchLower) || false;

    return nameMatch;
  });

  //Pagination Logic
  const indexOfLastStudent = currentPage * studentsPerPage;
  const indexOfFirstStudent = indexOfLastStudent - studentsPerPage;
  const paginatedStudents = filteredStudents.slice(
    indexOfFirstStudent,
    indexOfLastStudent
  );

  const totalPages = Math.ceil(filteredStudents.length / studentsPerPage);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  const nextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const prevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  return (
    <div className="min-h-screen px-10 py-6 w-full mx-auto pb-24">
      {/* Upload Section */}
      <h1 className="font-bold text-3xl text-grey-900 mb-6">Students</h1>
      
      {/* Upload Section - Responsive Grid Layout */}
      <div className="bg-white p-6 w-full rounded-lg shadow-sm border border-beige-500 mb-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div>
            <h2 className="text-xl font-bold text-grey-900 mb-2">
              Upload Students
            </h2>
            <p className="text-grey-500 mb-4">Import students from a CSV file</p>
            <div className="border border-dashed border-beige-500 rounded-lg p-6 text-center cursor-pointer hover:border-grey-900">
              <label htmlFor="file-upload" className="block cursor-pointer">
                <UploadSimple size={36} className="text-grey-900 mx-auto mb-2" />
                <p className="text-grey-900 font-bold">Upload CSV file</p>
                <p className="text-grey-500 text-xs">Accepts CSV files only</p>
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

          <div className="flex items-center">
            <div className="text-gray-500 text-sm space-y-2">
              <p>✅ CSV format with headers</p>
              <p>✅ Required columns: Name, Grade, School and Instrument</p>
              <p>⚠️ Max file size: 5MB</p>
            </div>
          </div>
        </div>
      </div>

      {/* Students List */}
      <div className="bg-white w-full p-6 rounded-lg shadow-sm border border-beige-500">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Students List</h2>
            <p className="text-gray-500">{students.length} students</p>
          </div>
          
          {/* Search and Add Section */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full md:w-auto">
            <div className="relative w-full sm:w-auto">
              <MagnifyingGlass
                size={18}
                className="absolute left-3 top-3 text-gray-500"
              />
              <input
                type="text"
                placeholder="Search students..."
                className="border border-gray-300 rounded-lg pl-10 py-2 text-gray-900 text-sm focus:outline-none w-full sm:w-64"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-grey-900 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-grey-500 w-full sm:w-auto justify-center"
            >
              <Plus size={20} /> Add Student
            </button>
          </div>
        </div>

        {students.length === 0 ? (
          <p className="text-center text-grey-500 py-8">No students imported yet.</p>
        ) : (
          <>
            {/* DESKTOP/TABLET TABLE VIEW */}
            <div className="hidden md:block">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-gray-300 table-fixed">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="border p-3 text-left w-1/5">Name</th>
                      <th className="border p-3 text-left w-1/6">Grade</th>
                      <th className="border p-3 text-left w-1/4">School</th>
                      <th className="border p-3 text-left w-1/6">Instrument</th>
                      <th className="border p-3 text-left w-1/4">Actions</th>
                      <th className="border p-3 w-16"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedStudents.map((student) => {
                      const isEditing = editRowId === student.id;
                      if (isEditing) {
                        return (
                          <tr key={student.id} className="border-t">
                            <td className="border p-3">
                              <input
                                className="border rounded w-full px-2 py-1"
                                value={editFields.name}
                                onChange={(e) =>
                                  setEditFields({
                                    ...editFields,
                                    name: e.target.value,
                                  })
                                }
                              />
                            </td>
                            <td className="border p-3">
                              <input
                                className="border rounded w-full px-2 py-1"
                                value={editFields.grade}
                                onChange={(e) =>
                                  setEditFields({
                                    ...editFields,
                                    grade: e.target.value,
                                  })
                                }
                              />
                            </td>
                            <td className="border p-3">
                              <input
                                className="border rounded w-full px-2 py-1"
                                value={editFields.school}
                                onChange={(e) =>
                                  setEditFields({
                                    ...editFields,
                                    school: e.target.value,
                                  })
                                }
                              />
                            </td>
                            <td className="border p-3">
                              <input
                                className="border rounded w-full px-2 py-1"
                                value={editFields.instrument}
                                onChange={(e) =>
                                  setEditFields({
                                    ...editFields,
                                    instrument: e.target.value,
                                  })
                                }
                              />
                            </td>
                            <td className="border p-3">
                              <div className="flex gap-2">
                                <button
                                  onClick={() => handleSaveEdit(student.id)}
                                  className="bg-grey-900 text-white px-3 py-1 rounded"
                                >
                                  Save
                                </button>
                                <button
                                  onClick={handleCancelEdit}
                                  className="border border-beige-500 hover:border-grey-900 px-3 py-1 rounded"
                                >
                                  Cancel
                                </button>
                              </div>
                            </td>
                            <td className="border p-3" />
                          </tr>
                        );
                      } else {
                        return (
                          <tr
                            key={student.id}
                            className="border-t text-grey-500 text-sm"
                          >
                            <td className="border p-3 font-medium text-gray-900">
                              {student.name}
                            </td>
                            <td className="border p-3">{student.grade}</td>
                            <td className="border p-3">{student.school}</td>
                            <td className="border p-3">{student.instrument}</td>
                            <td className="border p-3">
                              <button
                                onClick={() => {
                                  window.location.href = `/report?studentId=${student.id}`;
                                }}
                                className="bg-grey-900 hover:bg-grey-500 text-white px-4 py-2 rounded-lg text-sm w-full"
                              >
                                Create Report
                              </button>
                            </td>
                            <td className="border p-3">
                              <div className="flex gap-2">
                                <button onClick={() => handleEdit(student)}>
                                  <PencilSimple
                                    size={20}
                                    className="text-green hover:text-green"
                                  />
                                </button>
                                <button
                                  onClick={() => handleDeleteStudent(student.id)}
                                  className="text-red hover:text-red"
                                >
                                  <Trash size={20} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      }
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* MOBILE CARD VIEW */}
            <div className="block md:hidden space-y-4">
              {paginatedStudents.map((student) => {
                const isEditing = editRowId === student.id;
                if (!isEditing) {
                  return (
                    <div
                      key={student.id}
                      className="border border-gray-200 rounded-lg p-4 flex flex-col gap-3"
                    >
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-bold text-gray-900">
                          {student.name}
                        </h3>
                        <div className="flex gap-2">
                          <button onClick={() => handleEdit(student)}>
                            <PencilSimple
                              size={20}
                              className="text-green font-bold"
                            />
                          </button>
                          <button
                            onClick={() => handleDeleteStudent(student.id)}
                          >
                            <Trash size={20} className="text-red font-bold" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-sm text-gray-700">
                        <div>
                          <span className="font-semibold">Grade:</span>
                          <p>{student.grade}</p>
                        </div>
                        <div>
                          <span className="font-semibold">Instrument:</span>
                          <p>{student.instrument}</p>
                        </div>
                      </div>
                      
                      <div>
                        <span className="font-semibold text-sm">School:</span>
                        <p className="text-sm text-gray-700">{student.school}</p>
                      </div>

                      <button
                        onClick={() =>
                          (window.location.href = `/report?studentId=${student.id}`)
                        }
                        className="bg-gray-900 hover:bg-gray-800 text-white px-3 py-3 rounded-md text-sm font-bold w-full mt-2"
                      >
                        Create Report
                      </button>
                    </div>
                  );
                } else {
                  return (
                    <div
                      key={student.id}
                      className="border border-gray-200 rounded-lg p-4 flex flex-col gap-3"
                    >
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-bold text-gray-900">
                          Editing {student.name}
                        </h3>
                      </div>
                      <div className="flex flex-col gap-3">
                        <input
                          className="border rounded px-3 py-2"
                          placeholder="Name"
                          value={editFields.name}
                          onChange={(e) =>
                            setEditFields({
                              ...editFields,
                              name: e.target.value,
                            })
                          }
                        />
                        <input
                          className="border rounded px-3 py-2"
                          placeholder="Grade"
                          value={editFields.grade}
                          onChange={(e) =>
                            setEditFields({
                              ...editFields,
                              grade: e.target.value,
                            })
                          }
                        />
                        <input
                          className="border rounded px-3 py-2"
                          placeholder="School"
                          value={editFields.school}
                          onChange={(e) =>
                            setEditFields({
                              ...editFields,
                              school: e.target.value,
                            })
                          }
                        />
                        <input
                          className="border rounded px-3 py-2"
                          placeholder="Instrument"
                          value={editFields.instrument}
                          onChange={(e) =>
                            setEditFields({
                              ...editFields,
                              instrument: e.target.value,
                            })
                          }
                        />
                      </div>
                      <div className="flex gap-2 mt-2">
                        <button
                          onClick={() => handleSaveEdit(student.id)}
                          className="bg-grey-900 text-white px-3 py-2 rounded flex-1"
                        >
                          Save
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="border border-beige-500 hover:border-grey-900 px-3 py-2 rounded flex-1"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  );
                }
              })}
            </div>

            {/* Pagination Controls */}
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

              <span className="px-4 py-2 border border-grey-900 rounded">
                {currentPage}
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
          </>
        )}
      </div>

      {/* Render the AddStudentModal if showModal is true  */}
      {showAddModal && (
        <AddStudentModal
          onSave={handleAddStudent}
          onClose={() => setShowAddModal(false)}
        />
      )}
    </div>
  );
}
