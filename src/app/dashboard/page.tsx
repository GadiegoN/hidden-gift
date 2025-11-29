"use client";

import { useContext, useEffect } from "react";
import { AuthContext } from "@/context/auth-provider";
import { useRouter } from "next/navigation";
import { logout } from "@/lib/auth-actions";
import { ArrowRightStartOnRectangleIcon } from "@heroicons/react/24/outline";

export default function DashboardPage() {
  const user = useContext(AuthContext);
  const router = useRouter();

  useEffect(() => {
    if (!user) router.push("/");
  }, [user, router]);

  if (!user) return null;

  return (
    <div className="relative">
      <button
        onClick={logout}
        className="absolute top-0 right-0 p-2 text-gray-600 hover:text-red-600 cursor-pointer"
      >
        <ArrowRightStartOnRectangleIcon className="w-7 h-7" />
      </button>

      <h1 className="text-3xl font-bold text-gray-800">
        Olá, {user.displayName?.split(" ")[0]} 👋
      </h1>

      <p className="text-gray-600 mt-2">
        Bem-vindo de volta! O que deseja fazer hoje?
      </p>

      <div className="mt-8 flex flex-col gap-4">
        <button
          onClick={() => router.push("/dashboard/groups")}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg shadow text-center cursor-pointer"
        >
          Ver meus grupos
        </button>

        <button
          onClick={() => router.push("/dashboard/groups/new")}
          className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg shadow text-center cursor-pointer"
        >
          Criar novo grupo
        </button>

        <button
          onClick={() => router.push("/dashboard/join")}
          className="w-full bg-gray-200 hover:bg-gray-300 text-gray-700 py-3 rounded-lg shadow text-center cursor-pointer"
        >
          Entrar em um grupo com código
        </button>
      </div>
    </div>
  );
}
