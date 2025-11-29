/* eslint-disable @next/next/no-img-element */
"use client";

import { useContext, useEffect } from "react";
import { AuthContext } from "@/context/auth-provider";
import { useRouter } from "next/navigation";
import { logout } from "@/lib/auth-actions";

export default function ProfilePage() {
  const user = useContext(AuthContext);
  const router = useRouter();

  useEffect(() => {
    if (!user) router.push("/");
  }, [user, router]);

  if (!user) return null;

  return (
    <div className="p-6 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-gray-800">Meu Perfil</h1>

      <div className="flex flex-col items-center mt-8">
        <img
          src={user.photoURL ?? ""}
          className="w-24 h-24 rounded-full border shadow"
          alt="Foto de perfil"
        />
        <p className="text-xl font-semibold mt-4">{user.displayName}</p>
        <p className="text-gray-500 text-sm">{user.email}</p>
      </div>

      <button
        onClick={logout}
        className="w-full mt-10 bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg shadow text-center"
      >
        Sair da conta
      </button>

      <button
        onClick={() => router.push("/dashboard")}
        className="w-full mt-4 bg-gray-200 hover:bg-gray-300 text-gray-700 py-3 rounded-lg shadow text-center"
      >
        Voltar
      </button>
    </div>
  );
}
