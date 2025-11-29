/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useContext, useEffect, useState } from "react";
import { AuthContext } from "@/context/auth-provider";
import { useRouter } from "next/navigation";
import { getUserGroups } from "@/lib/groups";

export default function GroupsPage() {
  const user = useContext(AuthContext);
  const router = useRouter();
  const [groups, setGroups] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      router.push("/");
      return;
    }

    async function loadGroups() {
      const data = await getUserGroups(user?.uid as string);
      setGroups(data);
      setLoading(false);
    }

    loadGroups();
  }, [user, router]);

  if (!user) return null;

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800">Todos os grupos</h1>
      <p className="text-gray-600 mt-1">
        Aqui estão todos os grupos que você participa.
      </p>

      <div className="flex gap-4 mt-6">
        <button
          onClick={() => router.push("/dashboard/groups/new")}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow"
        >
          Criar grupo
        </button>

        <button
          onClick={() => router.push("/dashboard/join")}
          className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-lg"
        >
          Entrar em grupo
        </button>
      </div>

      {loading && <p className="text-gray-500 mt-10">Carregando grupos...</p>}

      {!loading && groups.length === 0 && (
        <p className="text-gray-500 mt-10">
          Você ainda não participa de nenhum grupo.
        </p>
      )}

      <div className="mt-8 space-y-4">
        {groups.map((group) => (
          <div
            key={group.id}
            onClick={() => router.push(`/dashboard/groups/${group.id}`)}
            className="bg-white p-5 rounded-lg shadow-sm border hover:shadow-md cursor-pointer transition"
          >
            <h2 className="text-lg font-semibold text-gray-800">
              {group.name}
            </h2>

            <p className="text-gray-500 mt-1">
              Evento: {group.eventDate || "—"}
            </p>

            <span
              className={`inline-block mt-2 px-2 py-1 rounded text-sm ${
                group.drawDone
                  ? "bg-green-100 text-green-700"
                  : "bg-yellow-100 text-yellow-700"
              }`}
            >
              {group.drawDone ? "Sorteio concluído" : "Aguardando sorteio"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
