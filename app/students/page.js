"use client";
import React, { useState } from "react";
import {
  CloudArrowUp,
  FilePlus,
  MagnifyingGlass,
  UploadSimple,
} from "@phosphor-icons/react";

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [file, setFile] = useState(null);

  const handleFileUpload = (event) => {
    const uploadedFile = event.target.files[0];
    if (uploadedFile) {
      setFile(uploadedFile);
      // Further processing logic for parsing CSV will be added later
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
        {students.length === 0 ? (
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
                  <th className="border p-3 text-left text-gray-700">Name</th>
                  <th className="border p-3 text-left text-gray-700">Grade</th>
                  <th className="border p-3 text-left text-gray-700">School</th>
                  <th className="border p-3 text-left text-gray-700">
                    Actions
                  </th>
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
        )}
      </div>
    </div>
  );
}
