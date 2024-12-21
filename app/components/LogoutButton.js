// components/LogoutButton.js
"use client";

import { signOut } from "firebase/auth";
import { auth } from "../../firebase";

export default function LogoutButton() {
  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error during sign-out:", error.message);
    }
  };

  return <button onClick={handleSignOut}>Sign Out</button>;
}
