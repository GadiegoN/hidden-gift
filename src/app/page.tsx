"use client";

import { useContext, useEffect } from "react";
import { AuthContext } from "@/context/auth-provider";
import { loginWithGoogle } from "@/lib/auth-actions";
import { useRouter } from "next/navigation";

export default function Home() {
  const user = useContext(AuthContext);
  const router = useRouter();

  useEffect(() => {
    if (user) router.push("/dashboard");
  }, [user, router]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-6">
      <h1 className="text-4xl font-bold text-gray-800">Hidden Gift 🎁</h1>
      <p className="text-gray-600 mt-2 text-center">
        Organize seu Amigo Secreto de um jeito simples e rápido.
      </p>

      <button
        onClick={loginWithGoogle}
        className="mt-8 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium shadow cursor-pointer"
      >
        Entrar com Google
      </button>
    </div>
  );
}
