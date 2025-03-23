"use client";
import React, { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { useAuth } from "../../context/AuthContext";
import { getFirestore } from "firebase/firestore";
import { getApp } from "firebase/app";
import SetPreferredName from "./TutorNameModal";

export default function TutorNameProvider({ children }) {
  const { user } = useAuth();
  const db = getFirestore(getApp());
  const [loading, setLoading] = useState(true);
  const [preferredName, setPreferredName] = useState("");
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    // const fetchUserDoc = async () => {
    //   if (!user) {
    //     // Not logged in
    //     setLoading(false);
    //     return;
    //   }
    //   const ref = doc(db, "users", user.uid);
    //   const snapshot = await getDoc(ref);
    //   if (snapshot.exists()) {
    //     const data = snapshot.data();
    //     // If there's a preferredName, use it; otherwise show the modal
    //     if (data.tutorName) {
    //       setPreferredName(data.tutorName);
    //     } else {
    //       setShowModal(true);
    //     }
    //   } else {
    //     // No doc => user is new => show the modal
    //     setShowModal(true);
    //   }
    //   setLoading(false);
    // };

    const fetchUserDoc = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      const isGuest = user.isAnonymous;

      if (isGuest) {
        console.log("Guest user detected. Skipping Firestore query.");
        setPreferredName("Guest Tutor");
        setLoading(false);
        return;
      }

      const ref = doc(db, "users", user.uid);
      const snapshot = await getDoc(ref);

      if (snapshot.exists()) {
        const data = snapshot.data();
        if (data.tutorName) {
          setPreferredName(data.tutorName);
        } else {
          setShowModal(true);
        }
      } else {
        setShowModal(true);
      }

      setLoading(false);
    };

    fetchUserDoc();
  }, [user, db]);

  // callback for when user sets or updates name
  const handleNameSaved = (newName) => {
    setPreferredName(newName);
    setShowModal(false);
  };

  if (loading) {
    return <p className="text-center mt-4">Loading user info...</p>;
  }

  // If user not logged in, just render children or some "Login" prompt
  if (!user) {
    return <div>Please log in to continue.</div>;
  }

  return (
    <div>
      {/* If we need the modal to appear */}
      {showModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-30">
          <SetPreferredName user={user} onClose={handleNameSaved} />
        </div>
      )}

      {/* Render the child components, passing the preferredName as context or prop */}
      {React.cloneElement(children, { preferredName })}
    </div>
  );
}
