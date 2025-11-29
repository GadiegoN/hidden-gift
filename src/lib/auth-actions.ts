"use client";

import { auth } from "./firebase";
import {
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  User,
} from "firebase/auth";
import { saveUser } from "./save-user";

export async function loginWithGoogle(): Promise<User | null> {
  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);

  await saveUser(result.user);

  return result.user;
}

export async function logout() {
  await signOut(auth);
}
