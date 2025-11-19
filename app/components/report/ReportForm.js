"use client";
import React, { useEffect, useState } from "react";
import { auth, db, storage } from "../../../firebase";
// Firebase
import { getApp } from "firebase/app";
import {
  getFirestore,
  collection,
  getDocs,
  getDoc,
  updateDoc,
  addDoc,
  serverTimestamp,
  query,
  where,
  doc,
  orderBy,
} from "firebase/firestore";

import { Check, DownloadSimple, FilePlus, Plus } from "@phosphor-icons/react";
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
import { useSearchParams } from "next/navigation";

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
import { fromJSON } from "postcss";
import AddSchoolModal from "./AddSchoolModal";
import { ref, uploadString, getDownloadURL } from "firebase/storage";

function FormProgress({ currentStep, steps }) {
  return (
    <div className="mb-4 w-full">
      {/* Desktop View */}
      <div className="hidden md:flex justify-between items-center ">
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
              <span className="text-sm mt-2 text-grey-500">{step}</span>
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

      {/* Mobile View */}
      <div className="md:hidden flex items-center justify-between ">
        <div>
          <p className="text-sm  text-grey-500">
            Step {currentStep + 1} of {steps.length}
          </p>
          <div className="flex-1 h-2 rounded-full mt-2 w-full">
            <div
              className="h-2 bg-green rounded-full"
              style={{ width: `${((currentStep + 1) / steps.length) * 500}%` }}
            />
          </div>
        </div>
        <p className="text-sm text-grey-500">{steps[currentStep]}</p>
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
  const [showAddSchoolModal, setShowAddSchoolModal] = useState(false);
  const [savingSchool, setSavingSchool] = useState(false);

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

  const searchParams = useSearchParams();
  const studentId = searchParams.get("studentId");

  const fetchStudentData = async (id) => {
    if (!user) return;
    try {
      const studentDocRef = doc(db, "users", user.uid, "students", id);
      const snapshot = await getDoc(studentDocRef);
      if (snapshot.exists()) {
        const student = snapshot.data();
        console.log("Fetched student:", student);

        // Auto-fill the form with student data
        setFormData((prev) => ({
          ...prev,
          studentName: student.name || "",
          tutorGroup: student.grade || "",
          instrument: student.instrument || "",
        }));

        if (student.school) {
          const matchedSchool = schools.find(
            (sch) => sch.name === student.school
          );
          if (matchedSchool) {
            setSelectSchool(matchedSchool.id);

            setCurrentStep(1);
          }
        }
      } else {
        console.warn("No such student doc found!");
      }
    } catch (err) {
      console.error("Error fetching student data:", err);
    }
  };

  useEffect(() => {
    if (user && studentId && schools.length > 0) {
      fetchStudentData(studentId);
    }
  }, [user, studentId, schools]);

  useEffect(() => {
    const fetchTutorGroups = async () => {
      try {
        const yearGroupsCollection = collection(db, "tutorGroups");
        const snapshot = await getDocs(yearGroupsCollection);
        const groups = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        // console.log("Unsorted", groups);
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

        // console.log("Sorted", groups);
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
        const defaultSnapshot = await getDocs(collection(db, "schools"));
        const defaultList = defaultSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        let customSchools = [];
        if (user) {
          if (user.isAnonymous) {
            const guestRef = query(
              collection(db, "guest_schools"),
              where("uid", "==", user.uid)
            );
            const guestSnapshot = await getDocs(guestRef);
            customSchools = guestSnapshot.docs.map((doc) => ({
              id: doc.id,
              ...doc.data(),
            }));
          } else {
            const userSchoolsRef = collection(db, "users", user.uid, "schools");
            const userSnapshot = await getDocs(userSchoolsRef);
            customSchools = userSnapshot.docs.map((doc) => ({
              id: doc.id,
              ...doc.data(),
            }));
          }
        }

        setSchools([...defaultList, ...customSchools]);
      } catch (err) {
        console.error("Failed to fetch schools", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSchools();
  }, [db, user]);

  // Common input change handler
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Quick form validation
  const validateForm = () => {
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

  const handleAddSchool = async ({ name, logo }) => {
    if (!user) {
      throw new Error("You must be signed in to add a school.");
    }
    setSavingSchool(true);
    try {
      const isGuest = user.isAnonymous;
      const schoolCollection = isGuest
        ? collection(db, "guest_schools")
        : collection(db, "users", user.uid, "schools");

      const storagePath = `${
        isGuest ? `guest/${user.uid}` : `users/${user.uid}`
      }/school-logos/${Date.now()}-${Math.random().toString(36).slice(2)}`;
      const logoRef = ref(storage, storagePath);
      await uploadString(logoRef, logo, "data_url");
      const logoUrl = await getDownloadURL(logoRef);

      const docRef = await addDoc(
        schoolCollection,
        isGuest
          ? {
              name,
              logo: logoUrl,
              uid: user.uid,
              createdAt: serverTimestamp(),
            }
          : {
              name,
              logo: logoUrl,
              createdAt: serverTimestamp(),
            }
      );

      const newSchool = { id: docRef.id, name, logo: logoUrl };
      setSchools((prev) => [...prev, newSchool]);
      setSelectSchool(docRef.id);
      setShowAddSchoolModal(false);
    } catch (err) {
      console.error("Failed to add school:", err);
      throw err;
    } finally {
      setSavingSchool(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("handleSubmit triggered!");

    if (!user) {
      console.error(" No authenticated user found!");
      return;
    }

    console.log("User ID:", user.uid);

    const isGuest = user.isAnonymous;
    const school = schools.find((s) => s.id === selectSchool);
    if (!school) {
      console.error(" School not found!");
      return;
    }
    const reportData = {
      ...formData,
      logo: school.logo || "/assets/default-logo.png",
      schoolName: school.name || "N/A",
      tutorName: preferredName || user.displayName || "N/A",
    };
    try {
      if (isGuest) {
        console.log("Guest user detected. Cleaning up old reports...");
        const guestReportsRef = collection(db, "guest_reports");
        const q = query(guestReportsRef, where("uid", "==", user.uid));
        const querySnapshot = await getDocs(q);

        querySnapshot.forEach(async (doc) => {
          await deleteDoc(doc.ref);
          console.log(`Deleted old guest report: ${doc.id}`);
        });
      }

      const reportCollection = isGuest
        ? collection(db, "guest_reports") // Save guest reports separately
        : collection(db, "users", user.uid, "reports"); // Save normal user reports

      console.log(" Attempting to save report to Firestore...");

      const docRef = await addDoc(reportCollection, {
        ...reportData,
        createdAt: serverTimestamp(),
        uid: user.uid, // Store the user's UID for reference
        isGuest, // Track if this was created by a guest
      });

      console.log(" Report successfully saved! Report ID:", docRef.id);
    } catch (err) {
      console.error("Firebase Save Error:", err);
    }

    const studentData = {
      name: formData.studentName.trim(),
      grade: formData.tutorGroup.trim(),
      school: school.name.trim(),
      instrument: formData.instrument.trim(),
      lastReport: serverTimestamp(),
      reports: [],
    };

    let studentDocRef = null;

    try {
      console.log("Checking if student exists...");
      const studentsCollection = collection(db, "users", user.uid, "students");
      const querySnapshot = await getDocs(studentsCollection);

      let existingStudent = null;
      querySnapshot.forEach((doc) => {
        const student = doc.data();
        if (
          student.name === studentData.name &&
          student.school === studentData.school &&
          student.grade === studentData.grade &&
          student.instrument === studentData.instrument
        ) {
          existingStudent = doc;
        }
      });

      if (existingStudent) {
        console.log("Student already exists", existingStudent.id);
        studentDocRef = existingStudent.ref;
      } else {
        console.log("Adding new student to Firestore..");
        studentDocRef = await addDoc(studentsCollection, studentData);
        console.log("New student added:", studentDocRef.id);
      }

      console.log("Preparing to save report:", reportData);

      if (!user.uid) {
        console.error("ERROR: No user ID found. Cannot save to Firestore.");
        return;
      }

      console.log("Attempting to save report to Firestore...");

      const docRef = await addDoc(
        collection(db, "users", user.uid, "reports"),
        {
          ...reportData,
          createdAt: serverTimestamp(),
        }
      );

      console.log("Report successfully saved! Report ID:", docRef.id);

      if (studentId) {
        console.log(" Updating lastReport for student:", studentId);
        const studentRef = doc(db, "users", user.uid, "students", studentId);
        await updateDoc(studentRef, {
          lastReport: serverTimestamp(),
        });
        console.log(" Student lastReport updated.");
      } else {
        console.log(" No studentId found, skipping student lastReport update.");
      }

      // Prepare for preview
      setPreview(reportData);
      setBulkReports((prev) => [...prev, reportData]);

      // Reset form if you'd like
      setFormData(initialFormData);
      setError("");

      setCurrentStep(3);
      console.log("moving to step 3: Download report");
    } catch (err) {
      console.error("Firebase Save Error:", err);
    }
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
    <>
      <div className="w-full min-h-screen mx-auto py-6">
        <h1 className="font-bold mb-8 text-3xl text-nowrap">
          Create Student Report
        </h1>
      <div className="bg-white p-6 rounded-lg border border-beige-500 w-full mx-auto">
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
          <div className="space-y-6 ">
            {currentStep === 0 && (
              /* === STEP 0: SELECT SCHOOL === */
              <div>
                <h3 className="text-grey-500 font-bold mb-2 text-2xl">
                  Select School:
                </h3>
                <div className="hidden md:block">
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
                </div>
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 mt-2">
                  <p className="text-sm text-grey-500">
                    Need a different school?
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowAddSchoolModal(true)}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-beige-500 hover:border-grey-900 text-sm font-semibold"
                  >
                    <Plus size={16} />
                    Add Custom School
                  </button>
                </div>
                {/* Mobile View: Buttons instead of dropdown */}
                <div className="block md:hidden space-y-3">
                  <label className="text-grey-500 font-bold text-lg">
                    Select School:
                  </label>
                  {schools.map((school) => (
                    <label
                      key={school.id}
                      className={`flex items-center gap-3 px-4 py-3 border rounded-lg cursor-pointer 
                ${
                  selectSchool === school.id
                    ? "border-grey-900 bg-gray-100"
                    : "border-beige-500 hover:border-grey-900"
                }`}
                    >
                      <input
                        type="radio"
                        name="school"
                        value={school.id}
                        checked={selectSchool === school.id}
                        onChange={(e) => setSelectSchool(e.target.value)}
                        className="hidden"
                      />
                      <div className="w-5 h-5 border border-gray-400 rounded-full flex items-center justify-center">
                        {selectSchool === school.id && (
                          <div className="w-3 h-3 bg-grey-900 rounded-full"></div>
                        )}
                      </div>
                      {school.name}
                    </label>
                  ))}
                </div>
                <button
                  disabled={!selectSchool}
                  onClick={nextStep}
                  className={`p-4 rounded-lg text-white font-semibold mt-4 w-full
    ${
      selectSchool
        ? "bg-grey-900 hover:bg-grey-500"
        : "bg-grey-900 cursor-not-allowed"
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
                <div className="hidden md:block">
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
                            {area === "creativePotential" &&
                              "Creative Potential"}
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
                </div>
                {/* Mobile View  */}
                <div className="md:hidden space-y-4">
                  {achievementAreas.map((area) => (
                    <div
                      key={area}
                      className="bg-white p-4 rounded-lg shadow-md border border-gray-200"
                    >
                      <h3 className="font-bold text-gray-900 mb-2 text-sm">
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
                      </h3>

                      {/* Radio button choices */}
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-1">
                        {["Exceeding", "Meeting", "Approaching", "Below"].map(
                          (level) => (
                            <label
                              key={level}
                              htmlFor={`${area}-${level}-mobile`}
                              className={`flex items-center justify-center px-3 py-2 border rounded-lg text-sm text-center cursor-pointer 
                ${
                  formData[area] === level
                    ? " text-green font-bold border-grey-900"
                    : "border-beige-500 hover:border-grey-900"
                }`}
                            >
                              <input
                                type="radio"
                                name={area}
                                value={level}
                                id={`${area}-${level}-mobile`}
                                checked={formData[area] === level}
                                onChange={() =>
                                  setFormData((prev) => ({
                                    ...prev,
                                    [area]: level,
                                  }))
                                }
                                className="hidden"
                              />
                              {level}
                            </label>
                          )
                        )}
                      </div>
                    </div>
                  ))}
                </div>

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
                    className="mt-4 px-4 py-2 bg-grey-900 rounded-lg hover:bg-grey-500 font-bold mb-6 w-full text-white flex  items-center justify-center gap-2"
                  >
                    <FilePlus size={32} />
                    <span> Create Another Report</span>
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
                      loading ? (
                        "Loading PDF..."
                      ) : (
                        <div className="flex items-center gap-2 justify-center">
                          <DownloadSimple size={32} />
                          <span>Download Report as PDFs</span>
                        </div>
                      )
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
                    {loading ? (
                      "Downloading..."
                    ) : (
                      <div className="flex items-center gap-2 justify-center">
                        <DownloadSimple size={32} />
                        <span>Download All Reports As PDFs</span>
                      </div>
                    )}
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
                    className="px-4 py-2 bg-blue text-white rounded hover:bg-grey-500 text-center font-bold flex items-center gap-2 justify-center"
                  >
                    <DownloadSimple size={32} />
                    <span>Download Report as DOCX</span>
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
                    {loading ? (
                      "Downloading..."
                    ) : (
                      <div className="flex items-center gap-2 justify-center">
                        <DownloadSimple size={32} />
                        <span>Download All Reports As DOCX</span>
                      </div>
                    )}
                  </button>
                  {/* Bulk PDF Download */}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      </div>
      {showAddSchoolModal && (
        <AddSchoolModal
          onSave={handleAddSchool}
          onClose={() => setShowAddSchoolModal(false)}
          loading={savingSchool}
        />
      )}
    </>
  );
}
