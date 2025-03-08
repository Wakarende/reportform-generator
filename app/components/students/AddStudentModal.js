"use client";

import React, { useState } from "react";

export default function AddStudentModal({ onSave, onClose }) {
  const [formData, setFormData] = useState({
    name: "",
    grade: "",
    school: "",
    instrument: "",
  });

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      {/* Modal Container */}
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
        <h2 className="text-xl font-bold mb-4 text-grey-900">Add Student</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block mb-1 text-sm text-gray-700 font-semibold">
              Name
            </label>
            <input
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Student Name"
              className="border border-beige-500 hover:border-grey-900 rounded w-full px-3 py-2"
              required
            />
          </div>

          <div>
            <label className="block mb-1 text-sm text-gray-700 font-semibold">
              Grade
            </label>
            <input
              name="grade"
              value={formData.grade}
              onChange={handleChange}
              placeholder="Grade"
              className="border border-beige-500 hover:border-grey-900 rounded w-full px-3 py-2"
            />
          </div>

          <div>
            <label className="block mb-1 text-sm text-gray-700 font-semibold">
              School
            </label>
            <input
              name="school"
              value={formData.school}
              onChange={handleChange}
              className="border border-beige-500 hover:border-grey-900  rounded w-full px-3 py-2"
            />
          </div>

          <div>
            <label className="block mb-1 text-sm text-gray-700 font-semibold">
              Instrument
            </label>
            <input
              name="instrument"
              value={formData.instrument}
              onChange={handleChange}
              className="border border-beige-500 hover:border-grey-900  rounded w-full px-3 py-2"
            />
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-4 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-beige-500 hover:border-grey-900 text-gray-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-grey-900 text-white hover:bg-grey-500 font-bold"
            >
              Add Student
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
