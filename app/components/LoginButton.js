// components/LoginButton.js
"use client";

import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { auth } from "../../firebase";

export default function LoginButton() {
  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();

    try {
      const result = await signInWithPopup(auth, provider);

      // This gives you a Google Access Token. You can use it to access the Google API.
      const credential = GoogleAuthProvider.credentialFromResult(result);
      const token = credential.accessToken;

      // The signed-in user info.
      const user = result.user;

      console.log("User Info:", user);
      console.log("Access Token:", token);
    } catch (error) {
      console.error("Error during Google Sign-In:", error.message);
    }
  };

  return <button onClick={handleGoogleSignIn}>Sign in with Google</button>;
}
