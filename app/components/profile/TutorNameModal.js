"use client";
import React, { useState } from "react";
import { doc, setDoc } from "firebase/firestore";
import { getFirestore } from "firebase/firestore";
import { getApp } from "firebase/app";

export default function SetPreferredName({ user, onClose }) {
  const [preferredName, setPreferredName] = useState("");
  const db = getFirestore(getApp());

  const handleSave = async () => {
    if (!preferredName.trim()) return;

    try {
      // Create or merge user doc
      await setDoc(
        doc(db, "users", user.uid),
        { tutorName: preferredName },
        { merge: true }
      );
      // Then call onClose or some callback to re-check
      onClose(preferredName);
    } catch (err) {
      console.error("Error saving preferred name:", err);
    }
  };

  return (
    <div className="bg-white p-4 rounded shadow">
      <h2 className="mb-2 font-bold text-xl">Preferred Name</h2>
      <p className="text-grey-300 mb-2 ">
        *This is the name that will appear in your reports
      </p>
      <input
        className="border p-2 rounded w-full"
        placeholder="Enter your preferred name"
        value={preferredName}
        onChange={(e) => setPreferredName(e.target.value)}
      />
      <button
        onClick={handleSave}
        className="mt-2 bg-grey-900 hover:bg-grey-500 text-white justify-center py-2 px-4 rounded"
      >
        Save
      </button>
    </div>
  );
}
