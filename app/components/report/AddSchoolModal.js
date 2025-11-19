"use client";
import { useState } from "react";
import Image from "next/image";

export default function AddSchoolModal({ onSave, onClose, loading }) {
  const [name, setName] = useState("");
  const [logoData, setLogoData] = useState("");
  const [error, setError] = useState("");

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setLogoData("");
      return;
    }
    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setLogoData(reader.result.toString());
      setError("");
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("School name is required.");
      return;
    }
    if (!logoData) {
      setError("Please upload a school logo.");
      return;
    }
    try {
      await onSave({ name: name.trim(), logo: logoData });
    } catch (err) {
      setError(err.message || "Failed to save school.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6">
        <h2 className="text-xl font-bold mb-4 text-grey-900">
          Add Custom School
        </h2>
        {error && (
          <p className="mb-3 text-sm text-red-600" role="alert">
            {error}
          </p>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-grey-700 mb-1">
              School Name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-beige-500 hover:border-grey-900 rounded-lg px-3 py-2"
              placeholder="e.g. Demo Music Academy"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-grey-700 mb-2">
              School Logo
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="w-full"
            />
            {logoData && (
              <div className="mt-3 flex items-center gap-3">
                <div className="relative w-16 h-16 rounded-md border border-beige-500 overflow-hidden">
                  <Image
                    src={logoData}
                    alt="School logo preview"
                    fill
                    className="object-contain"
                  />
                </div>
                <p className="text-xs text-grey-500">
                  This preview will be used in your reports.
                </p>
              </div>
            )}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-beige-500 hover:border-grey-900"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-grey-900 text-white font-semibold hover:bg-grey-500 disabled:opacity-60"
              disabled={loading}
            >
              {loading ? "Saving..." : "Save School"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
